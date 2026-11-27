---
name: using-git-worktrees
description: 当开始需要隔离当前工作区的新功能开发，或在执行实现计划前需要创建独立工作空间时使用。该技能会通过智能目录选择和安全校验创建隔离的 git worktree。
---

# 使用 Git Worktrees

## 概览

Git worktree 可以为同一个仓库创建多个相互隔离的工作空间，让你无需反复切换分支，也能同时处理多个分支上的工作。

**核心原则：** 系统化选择目录 + 安全校验 = 可靠隔离。

**开始时说明：** “我会使用 using-git-worktrees skill 来创建隔离工作区。”

## 目录选择流程

按以下优先级选择目录：

### 1. 检查已有目录

```bash
# 按优先级检查
ls -d .worktrees 2>/dev/null     # 首选：隐藏目录
ls -d worktrees 2>/dev/null      # 备选
```

**如果找到目录：** 使用已存在的目录。如果两个目录都存在，优先使用 `.worktrees`。

### 2. 检查 CLAUDE.md

```bash
grep -i "worktree.*director" CLAUDE.md 2>/dev/null
```

**如果文件中指定了偏好：** 直接使用该配置，不再询问用户。

### 3. 询问用户

如果没有已存在目录，也没有在 CLAUDE.md 中找到偏好配置：

```
没有找到 worktree 目录。你希望我在哪里创建 worktree？

1. .worktrees/（项目内隐藏目录）
2. ~/.config/superpowers/worktrees/<project-name>/（全局目录）

你更倾向哪一种？
```

## 安全校验

### 项目内目录（.worktrees 或 worktrees）

**创建 worktree 前必须确认目录已被忽略：**

```bash
# 检查目录是否被忽略；会同时尊重本地、全局和系统级 gitignore
git check-ignore -q .worktrees 2>/dev/null || git check-ignore -q worktrees 2>/dev/null
```

**如果目录没有被忽略：**

按 Jesse 的规则“发现问题立即修复”处理：

1. 在 `.gitignore` 中加入对应目录。
2. 提交这次 `.gitignore` 修改。
3. 继续创建 worktree。

**为什么这很关键：** 防止 worktree 内容被误加入仓库，污染版本控制状态。

### 全局目录（~/.config/superpowers/worktrees）

不需要 `.gitignore` 校验，因为目录位于项目外部。

## 创建步骤

### 1. 检测项目名

```bash
project=$(basename "$(git rev-parse --show-toplevel)")
```

### 2. 创建 worktree

```bash
# 确定完整路径
case $LOCATION in
  .worktrees|worktrees)
    path="$LOCATION/$BRANCH_NAME"
    ;;
  ~/.config/superpowers/worktrees/*)
    path="~/.config/superpowers/worktrees/$project/$BRANCH_NAME"
    ;;
esac

# 基于新分支创建 worktree
git worktree add "$path" -b "$BRANCH_NAME"
cd "$path"
```

### 3. 运行项目初始化

自动识别项目类型并执行合适的初始化命令：

```bash
# Node.js
if [ -f package.json ]; then npm install; fi

# Rust
if [ -f Cargo.toml ]; then cargo build; fi

# Python
if [ -f requirements.txt ]; then pip install -r requirements.txt; fi
if [ -f pyproject.toml ]; then poetry install; fi

# Go
if [ -f go.mod ]; then go mod download; fi
```


### 4. 报告位置

```
Worktree 已准备好：<full-path>
可以开始实现 <feature-name>
```

## 快速参考

| 情况 | 操作 |
|------|------|
| `.worktrees/` 存在 | 使用它，并确认已被忽略 |
| `worktrees/` 存在 | 使用它，并确认已被忽略 |
| 两者都存在 | 使用 `.worktrees/` |
| 两者都不存在 | 检查 CLAUDE.md，然后询问用户 |
| 目录没有被忽略 | 添加到 `.gitignore` 并提交 |
| 没有 package.json/Cargo.toml | 跳过依赖安装 |

## 常见错误

### 跳过 ignore 校验

- **问题：** worktree 内容被 Git 跟踪，污染 `git status`。
- **修复：** 创建项目内 worktree 前始终使用 `git check-ignore`。

### 假设目录位置

- **问题：** 创建位置不一致，破坏项目约定。
- **修复：** 严格按优先级处理：已有目录 > CLAUDE.md > 询问用户。


### 硬编码初始化命令

- **问题：** 遇到使用不同工具链的项目时会失败。
- **修复：** 根据项目文件自动识别，例如 `package.json`、`Cargo.toml`、`go.mod` 等。

## 示例流程

```
You: 我会使用 using-git-worktrees skill 来创建隔离工作区。

[检查 .worktrees/：存在]
[校验 ignore：git check-ignore 确认 .worktrees/ 已被忽略]
[创建 worktree：git worktree add .worktrees/auth -b feature/auth]
[运行 npm install]

Worktree 已准备好：/Users/jesse/myproject/.worktrees/auth
可以开始实现 auth 功能
```

## 风险信号

**绝不要：**

- 在项目内创建 worktree 前跳过 ignore 校验。
- 在目录位置不明确时自行假设。
- 跳过 CLAUDE.md 检查。

**始终要：**

- 按目录优先级选择：已有目录 > CLAUDE.md > 询问用户。
- 对项目内目录确认已被 Git 忽略。
- 自动识别并运行项目初始化。

## 集成关系

**由以下场景调用：**

- **brainstorming**（第 4 阶段）：设计方案获批并准备进入实现时必须使用。
- 任何需要隔离工作空间的 skill。

**配合以下 skill 使用：**

- **finishing-a-development-branch**：工作完成后的清理必须使用。
- **executing-plans** 或 **subagent-driven-development**：实际实现工作在该 worktree 中进行。
