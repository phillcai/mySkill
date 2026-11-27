---
name: commit
description: "创建高质量的 git 提交：检查/暂存预期更改，拆分为逻辑提交，并编写清晰的提交消息（Conventional Commits）。当用户请求提交、编写提交消息、暂存更改或将工作拆分为多个提交时使用。"
category: 版本控制
tags:
  - Git
  - 提交规范
  - Conventional Commits
---

# 提交工作

## 目标
创建易于审查且安全发布的原子化提交：
- 仅包含预期的更改
- 一个 commit 只做一件事，可安全 revert 或 cherry-pick
- 提交消息描述更改内容和原因

## 需要询问的输入（如果缺失）
- 单个提交还是多个提交？（存在不相关更改时，默认拆分为多个小提交）
- Scope 确认：检查项目 `rules/git-commit.md` 是否定义了 scope 列表
  - **有定义**：按项目规范使用对应 scope
  - **没有定义**：提示用户"当前项目没有定义 commit scope，是否需要生成项目特定的 scope 列表？"

## 工作流程（检查清单）

### 1) 暂存前检查工作树
- `git status` 查看文件状态
- `git diff` 查看未暂存的更改
- `git log --oneline -5` 查看最近的 commit 风格（如果符合规范则保持一致，不符合则忽略）
- 如果更改很多：`git diff --stat` 快速概览

### 2) 决定提交边界（需要时拆分）
拆分依据：
- 功能 vs 重构 vs Bug 修复
- 后端 vs 前端
- 格式化 vs 逻辑
- 测试 vs 生产代码
- 依赖升级 vs 行为更改

如果一个文件中有混合更改，计划使用 `git add -p` 补丁暂存。

### 3) 仅暂存属于下一个提交的内容
- 优先按文件名精确添加：`git add src/feature.js`
- 混合更改使用补丁暂存：`git add -p`
- 取消暂存：`git restore --staged <path>` 或 `git restore --staged -p`
- **禁止**盲目使用 `git add .` 或 `git add -A`

### 4) 检查实际将被提交的内容
- `git diff --cached` 查看已暂存的更改
- 合理性检查：
  - 没有机密信息（API 密钥、数据库密码、.env 文件）
  - 没有调试代码（console.log、注释掉的代码、临时测试代码）
  - 没有无关的格式化更改
  - 没有不该提交的文件（*.log、node_modules、.DS_Store）

### 5) 用 1-2 句话描述已暂存的更改
- "更改了什么？" + "为什么？"
- 如果无法清晰描述，提交可能太大或太混杂；返回步骤 2

### 6) 编写提交消息
严格遵循 Conventional Commits 格式，详见 `references/commit-message-template.md`。

关键规则：
- 格式：`<type>(<scope>): <subject>`
- Subject：祈使句、首字母小写、不加句号、不超过 50 字符
- 中文项目使用中文 subject
- **必须**添加 `Co-Authored-By: Claude` 标记
- 对于多行消息使用 HEREDOC 传递：
  ```bash
  git commit -m "$(cat <<'EOF'
  feat(auth): 添加用户登录功能

  实现基于 JWT 的认证机制，支持 token 刷新。
  EOF
  )"
  ```

### 7) 运行最小的相关验证
继续之前运行仓库中最快的有意义检查（单元测试、lint 或构建）。

### 8) 重复下一个提交，直到工作树干净

## 交付物
提供：
- 永远使用中文
- 当前分支名
- 最终的提交消息
- 每个提交的简短摘要（what/why）
- 用于暂存/检查的命令（至少：`git diff --cached`，以及运行的任何测试）
