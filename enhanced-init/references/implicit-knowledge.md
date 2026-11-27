# 隐式知识库索引

按维度拆分的"Claude 不知道但项目需要"的典型隐式知识。
Phase 1 agent 根据检测到的信号，按需读取对应文件的探查清单。

**核心原则：只写 Claude 无法通过读代码推断的内容。**

## 文件索引

| 文件 | 维度 | 内容概要 | 适用 Agent |
|------|------|---------|-----------|
| [stack-patterns.md](stack-patterns.md) | 技术栈 | Node/Python/Go/Ruby/Rust/前端框架的语言级隐式知识 | Agent 1 + 3 |
| [architecture-patterns.md](architecture-patterns.md) | 架构 | 部署上下文（WebView/多区域/SPA）、API 契约、生成代码、DB 持久层、共变耦合 | Agent 1 |
| [governance-patterns.md](governance-patterns.md) | 治理 | 错误处理、并发控制、安全合规、依赖管理、遗留迁移、测试约定 | Agent 2 |
| [environment-patterns.md](environment-patterns.md) | 环境 | 本地开发环境、移动端视觉适配、代码卫生、功能开关、资源管理 | Agent 3 |

## 使用方式

1. Phase 0 scan 脚本输出 SIGNALS，标识项目特征（WebView、多区域、无测试等）
2. Phase 1 每个 agent 根据信号，**只读取**与自身职责相关的文件
3. 在对应文件中找到匹配的"检测信号"→"探查清单"，执行深入搜索
4. 将发现写入 Phase 3.5 检查清单，最终流入 CLAUDE.md

**不要全部读完再开始探查。** 信号驱动，按需深入。

---

## 平台与 Git 约定

| Remote URL 信号 | 平台 | 影响 |
|-----------------|------|------|
| `github.com` | GitHub | 可用 `gh` CLI，PR 术语，默认分支常为 `main` |
| `gitlab.com` 或 URL 含 `gitlab` | GitLab | 不可用 `gh`，MR 术语，默认分支常为 `main` 或 `master` |
| `bitbucket.org` | Bitbucket | 不可用 `gh`，PR 术语 |
| 内网 IP / 自建域名 | 自托管 | 需确认平台类型，通常无公共 CLI 可用 |

`git symbolic-ref refs/remotes/origin/HEAD` 可检测默认分支。若为 `master`（非 `main`），必须写入 CLAUDE.md — Claude 默认假设 `main`。

## 项目阶段判断启发式

| 信号 | 推断 |
|------|------|
| < 50 commits, 1 contributor | 早期个人项目 → 轻量 CLAUDE.md (~50行) |
| CI + pre-commit + 多 contributor | 成熟团队项目 → 完整 CLAUDE.md (~120行) |
| 有 CHANGELOG / semver tags | 发布导向 → 需要版本管理规范 |
| 大量 merge commits | PR 工作流 → 需要分支/提交规范 |
| monorepo 信号 | 需要子目录 CLAUDE.md + .claude/rules/ |
| 多个 `.env.*` 文件 + 区域性 build scripts | 多区域部署 → 需要构建命令矩阵 |
| 默认分支为 `master` 而非 `main` | 必须写入 Git Conventions |

## 提交消息风格判断

| 模式 | 识别方式 |
|------|---------|
| Conventional Commits | `feat:`, `fix:`, `chore:` 等前缀 |
| Gitmoji | 提交消息包含 emoji |
| 中文提交 | 中文字符占多数 |
| 简短描述 | 平均长度 < 50 字符 |
| 详细描述 | 多行提交消息 |

检测到明确风格后写入 CLAUDE.md，未检测到则不强制。
