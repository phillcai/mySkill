---
name: requesting-code-review
description: 在完成任务、实现主要功能或合并前使用，以验证工作是否符合要求
---

# 请求代码评审

派发 code-reviewer 子代理，在问题扩散前发现它们。

**核心原则：** 早评审、常评审。

## 评审范围选择

启动评审前，先使用 AskUserQuestion 工具让用户选择评审范围：

```
问题：请选择代码评审范围
选项：
1. 对比基准分支 (PR Style) - 审查当前分支相对于基准分支的所有改动
2. 审查未提交改动 - 只审查工作区中未提交的改动
3. 审查特定 commit - 审查某个特定 commit 的改动
```

### 1. 对比基准分支 (PR Style)
审查当前分支相对于基准分支的所有改动，适用于：
- PR 合并前的完整审查
- 功能分支开发完成后

```bash
# 获取改动范围
BASE_BRANCH="origin/master"  # 或 origin/main, develop 等
git diff --stat ${BASE_BRANCH}...HEAD
git log --oneline ${BASE_BRANCH}..HEAD
```

### 2. 审查未提交改动
只审查工作区中未提交的改动，适用于：
- 提交前的快速检查
- 开发过程中的阶段性审查

```bash
# 查看未提交的改动
git diff                    # 未暂存的改动
git diff --cached           # 已暂存的改动
git diff HEAD               # 所有未提交的改动
```

### 3. 审查特定 commit
审查某个特定 commit 的改动，适用于：
- 审查他人的提交
- 回顾历史提交

```bash
# 获取 commit 信息
git show <commit-sha> --stat
git diff <commit-sha>^..<commit-sha>
```

## 何时请求评审

**必须：**
- 在子代理驱动的开发中，每完成一项任务后
- 完成主要功能后
- 合并到 main / master 之前

**可选但很有价值：**
- 卡住时（换个视角）
- 重构前（基线检查）
- 修复复杂 bug 后

## 如何请求

**1. 让用户选择评审范围（使用 AskUserQuestion）**

**2. 根据范围获取 diff 信息：**

```bash
# PR Style - 对比基准分支
DIFF_CMD="git diff origin/master...HEAD"

# 未提交改动
DIFF_CMD="git diff HEAD"

# 特定 commit
DIFF_CMD="git show <commit-sha>"
```

**3. 派发 code-reviewer 子代理：**

使用 Task 工具，类型为 code-reviewer，按 `code-reviewer.md` 中的模板填写

**占位符：**
- `{REVIEW_SCOPE}` - 评审范围类型
- `{WHAT_WAS_IMPLEMENTED}` - 你刚实现了什么
- `{PLAN_OR_REQUIREMENTS}` - 它应该做什么
- `{DIFF_COMMAND}` - 获取 diff 的命令
- `{DESCRIPTION}` - 简要说明

**4. 处理反馈：**
- 立即修复严重问题
- 在继续前修复重要问题
- 次要问题可记下稍后处理
- 若评审有误，可有理有据地反驳

## 示例

### 示例 1: PR Style 评审

```
[功能分支开发完成，准备合并]

你：让我在合并前请求代码评审。
[AskUserQuestion: 选择评审范围]
用户选择：对比基准分支 (PR Style)

# 查看相对于 master 的所有改动
git diff --stat origin/master...HEAD
git log --oneline origin/master..HEAD

[派发 code-reviewer 子代理]
  REVIEW_SCOPE: PR Style - 对比 origin/master
  WHAT_WAS_IMPLEMENTED: 用户认证模块
  PLAN_OR_REQUIREMENTS: docs/specs/auth-spec.md
  DIFF_COMMAND: git diff origin/master...HEAD
  DESCRIPTION: 实现了 JWT 认证、登录/注册 API、密码重置功能
```

### 示例 2: 评审未提交改动

```
[完成了一些代码修改，提交前想检查]

你：让我在提交前快速评审一下改动。
[AskUserQuestion: 选择评审范围]
用户选择：审查未提交改动

git diff HEAD --stat

[派发 code-reviewer 子代理]
  REVIEW_SCOPE: 未提交改动
  WHAT_WAS_IMPLEMENTED: 修复登录页面的表单验证
  PLAN_OR_REQUIREMENTS: Issue #123
  DIFF_COMMAND: git diff HEAD
  DESCRIPTION: 添加了邮箱格式验证和错误提示
```

### 示例 3: 评审特定 commit

```
[需要评审同事的某个提交]

你：让我评审这个 commit。
[AskUserQuestion: 选择评审范围]
用户选择：审查特定 commit
[AskUserQuestion: 请输入 commit SHA]
用户输入：a7981ec

git show a7981ec --stat

[派发 code-reviewer 子代理]
  REVIEW_SCOPE: 特定 commit a7981ec
  WHAT_WAS_IMPLEMENTED: 数据库索引优化
  PLAN_OR_REQUIREMENTS: 性能优化任务
  DIFF_COMMAND: git show a7981ec
  DESCRIPTION: 为用户表添加复合索引
```

## 与工作流集成

**子代理驱动开发：**
- 每完成一项任务就评审
- 在问题叠加前发现并修复
- 修好后再进入下一项任务

**执行计划：**
- 每批（约 3 项任务）后评审
- 获取反馈、应用、再继续

**临时开发：**
- 合并前评审
- 卡住时评审

## 红线

**绝不要：**
- 以「很简单」为由跳过评审
- 忽略严重问题
- 带着未修复的重要问题继续
- 与有理有据的技术反馈争执

**若评审有误：**
- 用技术理由反驳
- 出示代码/测试证明可行
- 请求澄清

模板见：requesting-code-review/code-reviewer.md
