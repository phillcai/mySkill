#!/usr/bin/env bash
# Phase 0 快速扫描：采集环境和 Git 元数据
# 文件内容探索交给 Explore agent（Phase 1）
# 设计原则：只做 shell 擅长而 agent 做不好的事

set -euo pipefail

# 切换到目标项目目录
PROJECT_DIR="${1:-.}"
cd "$PROJECT_DIR"

echo "=== ENVIRONMENT ==="
echo "OS: $(uname -s) $(uname -m)"
echo "Shell: ${SHELL:-unknown}"
echo "CWD: $(pwd)"
echo "Date: $(date -u +%Y-%m-%dT%H:%M:%SZ)"

# 运行时版本（仅检测已安装的）
for cmd in node python3 python go ruby java rustc bun deno php; do
  if command -v "$cmd" &>/dev/null; then
    ver=$("$cmd" --version 2>/dev/null | head -1) || ver="installed"
    echo "Runtime: $cmd -> $ver"
  fi
done

# 包管理器
for pm in npm yarn pnpm bun pip pip3 pipenv poetry cargo gem bundler composer; do
  if command -v "$pm" &>/dev/null; then
    ver=$("$pm" --version 2>/dev/null | head -1) || ver="installed"
    echo "PkgMgr: $pm -> $ver"
  fi
done

echo ""
echo "=== GIT ==="
if git rev-parse --is-inside-work-tree &>/dev/null; then
  echo "IsGitRepo: true"
  echo "Branch: $(git branch --show-current 2>/dev/null || echo 'detached')"
  echo "DefaultBranch: $(git symbolic-ref refs/remotes/origin/HEAD 2>/dev/null | sed 's@^refs/remotes/origin/@@' || echo 'unknown')"

  remote_url=$(git remote get-url origin 2>/dev/null || echo 'none')
  echo "RemoteURL: $remote_url"

  # 平台检测（影响工具链：gh vs glab、PR vs MR 术语、默认分支名）
  # 优先级：URL 关键词 > CI 配置文件 > 默认 GitLab（自建 Git 服务器绝大多数是 GitLab）
  platform="unknown"
  case "$remote_url" in
    *github.com*)    platform="GitHub" ;;
    *gitlab.com*)    platform="GitLab" ;;
    *bitbucket.org*) platform="Bitbucket" ;;
    *gitlab*)        platform="GitLab (self-hosted)" ;;
  esac
  # 二级信号：URL 无法判断时，通过 CI 配置推断
  if [ "$platform" = "unknown" ]; then
    if [ -f .gitlab-ci.yml ]; then
      platform="GitLab (self-hosted)"
    elif [ -d .github/workflows ]; then
      platform="GitHub"
    elif [ -f .circleci/config.yml ]; then
      platform="unknown (CircleCI)"
    else
      # 自建 Git 服务器默认假设 GitLab
      platform="GitLab (self-hosted, inferred)"
    fi
  fi
  echo "Platform: $platform"

  # 提交统计
  total=$(git rev-list --count HEAD 2>/dev/null || echo 0)
  echo "TotalCommits: $total"

  # 贡献者
  echo "--- Contributors ---"
  git shortlog -sn --all 2>/dev/null | head -10

  # 最近 20 条提交消息（用于分析提交风格）
  echo "--- RecentCommits ---"
  git log --oneline -20 2>/dev/null || true

  # 分支列表
  echo "--- Branches ---"
  git branch -a 2>/dev/null | head -20

  # Tags
  echo "--- Tags ---"
  git tag --sort=-creatordate 2>/dev/null | head -10

  # 最近变更的文件热区
  echo "--- RecentChangedFiles ---"
  git log --name-only --pretty=format: -10 2>/dev/null | sort | uniq -c | sort -rn | head -20

  # Merge commits（判断 PR/MR 工作流）
  merge_count=$(git log --merges --oneline -10 2>/dev/null | wc -l | tr -d ' ')
  echo "MergeCommits(last10): $merge_count"

  # 从 merge commit 提取分支命名模式
  echo "--- MergedBranchNames ---"
  git log --merges --oneline -50 2>/dev/null \
    | sed -n "s/.*Merge branch '\([^']*\)'.*/\1/p" \
    | grep -v -e '^master$' -e '^main$' -e '^develop$' \
    | head -15 \
    || true

  # Git hooks（需要读 .git 内部，agent 通常不会主动做）
  echo "--- GitHooks ---"
  if [ -d .husky ]; then
    echo "Husky: true"
    ls .husky/ 2>/dev/null | grep -v _ || true
  fi
  if [ -f .pre-commit-config.yaml ]; then
    echo "PreCommitConfig: true"
  fi
  if [ -f .git/hooks/pre-commit ] && [ ! -L .git/hooks/pre-commit ]; then
    echo "CustomPreCommitHook: true"
  fi
else
  echo "IsGitRepo: false"
fi

# 项目根目录文件列表（供 Claude 判断该探索什么，取代硬编码检测）
echo ""
echo "=== TOP-LEVEL FILES ==="
ls -1ap | grep -v -E '^(node_modules|\.git)/|^\.{1,2}/$'

# === 结构化信号 ===
# 将原始数据转化为明确的 action signals，防止 agent 遗漏关键信息
echo ""
echo "=== SIGNALS ==="

# Git 相关信号（仅在 git 仓库中执行）
if git rev-parse --is-inside-work-tree &>/dev/null; then
  # 默认分支（Claude 默认假设 main，master 必须显式写入）
  default_branch=$(git symbolic-ref refs/remotes/origin/HEAD 2>/dev/null | sed 's@^refs/remotes/origin/@@' || echo 'unknown')
  if [ "$default_branch" = "master" ]; then
    echo "SIGNAL: DEFAULT_BRANCH_IS_MASTER → 必须写入 Git Conventions"
  fi

  # 平台（非 GitHub 时 Claude 不应使用 gh CLI）
  if [ "${platform:-unknown}" != "GitHub" ] && [ "${platform:-unknown}" != "unknown" ]; then
    echo "SIGNAL: NOT_GITHUB (${platform}) → 写入 Constraints: NEVER use gh CLI"
  fi
fi

# Lock 文件冲突
lock_files=""
[ -f package-lock.json ] && lock_files="${lock_files}npm "
[ -f yarn.lock ] && lock_files="${lock_files}yarn "
[ -f pnpm-lock.yaml ] && lock_files="${lock_files}pnpm "
[ -f bun.lockb ] && lock_files="${lock_files}bun "
lock_count=$(echo $lock_files | wc -w | tr -d ' ')
if [ "$lock_count" -gt 1 ]; then
  # 检查 packageManager 字段
  pm_field=""
  if [ -f package.json ] && command -v node &>/dev/null; then
    pm_field=$(node -e "const p=require('./package.json'); p.packageManager && console.log(p.packageManager)" 2>/dev/null || true)
  fi
  if [ -n "$pm_field" ]; then
    echo "SIGNAL: LOCK_CONFLICT ($lock_files) packageManager=$pm_field → 以 packageManager 为准"
  else
    echo "SIGNAL: LOCK_CONFLICT ($lock_files) → 必须询问用户"
  fi
fi

# 测试文件检测
has_tests=false
if [ -d __tests__ ] || [ -d test ] || [ -d tests ] || [ -d spec ]; then
  has_tests=true
fi
if ! $has_tests; then
  # 快速查找测试文件（限深度和数量）
  test_file=$(find . -maxdepth 4 \( -name "*.test.*" -o -name "*.spec.*" -o -name "*_test.*" \) -not -path "*/node_modules/*" -not -path "*/.git/*" 2>/dev/null | head -1)
  [ -n "$test_file" ] && has_tests=true
fi
echo "SIGNAL: HAS_TESTS=$has_tests"

# 已有 AI 配置
ai_configs=""
[ -f CLAUDE.md ] && ai_configs="${ai_configs}CLAUDE.md "
[ -f .cursorrules ] && ai_configs="${ai_configs}.cursorrules "
[ -d .claude ] && ai_configs="${ai_configs}.claude/ "
[ -f AGENTS.md ] && ai_configs="${ai_configs}AGENTS.md "
[ -f .github/copilot-instructions.md ] && ai_configs="${ai_configs}copilot-instructions.md "
if [ -n "$ai_configs" ]; then
  echo "SIGNAL: EXISTING_AI_CONFIG ($ai_configs) → 必须询问用户如何处理"
fi

# Node 版本约束
[ -f .nvmrc ] && echo "SIGNAL: NVMRC=$(cat .nvmrc | tr -d '[:space:]')"
[ -f .node-version ] && echo "SIGNAL: NODE_VERSION=$(cat .node-version | tr -d '[:space:]')"

# 生成代码 / 只读文件（快速扫描前 3 层，找到 DO NOT EDIT / @generated 标记的文件）
generated_files=$(find . -maxdepth 3 \( -name "*.pb.go" -o -name "*.g.dart" -o -name "*.generated.*" -o -name "*_gen.go" -o -name "*.gen.ts" \) -not -path "*/node_modules/*" -not -path "*/.git/*" 2>/dev/null | head -5)
if [ -n "$generated_files" ]; then
  echo "SIGNAL: GENERATED_FILES_FOUND → 写入 Constraints: NEVER 手动修改，列出对应源文件和生成命令"
  echo "$generated_files" | while read f; do echo "  $f"; done
fi
# 检查 proto/graphql/prisma 等源文件
[ -d proto ] || [ -d protos ] && echo "SIGNAL: PROTO_DIR → 有 protobuf 源文件，需记录 protoc 生成命令"
[ -f prisma/schema.prisma ] && echo "SIGNAL: PRISMA_SCHEMA → 有 Prisma schema，需记录 prisma generate/migrate 命令"
[ -f schema.graphql ] || [ -d graphql ] && echo "SIGNAL: GRAPHQL_SCHEMA → 有 GraphQL schema，需记录 codegen 命令"

# 数据库迁移目录
for mdir in migrations db/migrate alembic prisma/migrations; do
  [ -d "$mdir" ] && echo "SIGNAL: MIGRATION_DIR=$mdir → 写入 Constraints: 模型变更必须通过迁移"
done

# package.json scripts（最高价值数据之一）
if [ -f package.json ] && command -v node &>/dev/null; then
  echo "--- PackageScripts ---"
  node -e "const p=require('./package.json'); Object.entries(p.scripts||{}).forEach(([k,v])=>console.log('  '+k+': '+v))" 2>/dev/null || true
fi

# 新增功能原始数据（供 Phase 1 agent 分析新增功能的标准流程）
# 设计原则：只输出原始事实，不做框架相关的分类判断
if git rev-parse --is-inside-work-tree &>/dev/null; then
  echo ""
  echo "=== NEW FEATURE PATTERNS ==="

  # 最近 50 个包含新增文件的提交中，哪些目录收到了最多新文件
  echo "--- NewFileHotDirs (新增文件热点目录) ---"
  git log --diff-filter=A --pretty=format: --name-only -50 2>/dev/null \
    | grep -v '^$' | sed 's|/[^/]*$||' | sort | uniq -c | sort -rn | head -15 \
    || true

  # 包含最多新增文件的 feat 提交（代表性"新增功能"提交，供 agent 深入分析）
  echo "--- RepresentativeFeatureCommits (agent 应 git show --stat <hash> 查看完整变更) ---"
  git log --diff-filter=A --format="%h %s" -50 2>/dev/null \
    | while read hash rest; do
        count=$(git diff-tree --no-commit-id --name-only --diff-filter=A -r "$hash" 2>/dev/null | wc -l | tr -d ' ')
        [ "$count" -gt 1 ] && echo "$count $hash $rest"
      done \
    | sort -rn | head -5 \
    || true
fi

# 共变耦合分析（Co-change Coupling）
# 找出频繁在同一 commit 中一起变更的文件对，揭示"改 A 必须改 B"的隐式依赖
# 仅在 python3 可用时执行（需要组合计算）
if git rev-parse --is-inside-work-tree &>/dev/null && command -v python3 &>/dev/null; then
  echo ""
  echo "=== CO-CHANGE COUPLING ==="
  git log --no-merges --pretty=format:"COMMIT" --name-only -100 2>/dev/null | python3 -c "
import sys
from collections import Counter

commits, current = [], []
for line in sys.stdin:
    line = line.strip()
    if line == 'COMMIT':
        if current:
            commits.append(current)
        current = []
    elif line:
        current.append(line)
if current:
    commits.append(current)

# 将文件路径缩短为 目录/文件名，减少噪音
def shorten(path):
    parts = path.rsplit('/', 1)
    return parts[-1] if len(parts) == 1 else parts[0].split('/')[-1] + '/' + parts[1]

# 统计文件对共现次数（只看 2-15 个文件的 commit，过大的是批量重构）
pairs = Counter()
for files in commits:
    if 2 <= len(files) <= 15:
        seen = sorted(set(files))
        for i in range(len(seen)):
            for j in range(i+1, len(seen)):
                pairs[(seen[i], seen[j])] += 1

# 输出共现 3 次以上的文件对
shown = 0
for (a, b), count in pairs.most_common(30):
    if count < 3:
        break
    # 跳过同目录下的文件对（同目录共变太常见，信息量低）
    dir_a = a.rsplit('/', 1)[0] if '/' in a else ''
    dir_b = b.rsplit('/', 1)[0] if '/' in b else ''
    if dir_a == dir_b and dir_a:
        continue
    print(f'  {count}x  {a} <-> {b}')
    shown += 1
    if shown >= 10:
        break

if shown == 0:
    print('  (no significant cross-directory co-change pairs found)')
" 2>/dev/null || true
fi
