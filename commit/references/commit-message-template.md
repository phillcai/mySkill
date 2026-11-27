# Git Commit 信息规范

参考：https://www.conventionalcommits.org/en/v1.0.0/

---

## Commit Message 格式

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Type 类型

| Type | 使用场景 | 示例 |
|------|---------|------|
| feat | 新功能 | `feat(auth): 添加用户登录功能` |
| fix | 修复 bug | `fix(cart): 修复数量计算错误` |
| docs | 文档变更 | `docs(README): 更新安装指南` |
| style | 代码格式调整（不影响运行） | `style(button): 格式化代码` |
| refactor | 重构（非新功能、非修复） | `refactor(db): 重构连接池实现` |
| perf | 性能优化 | `perf(api): 优化查询性能` |
| test | 增加测试 | `test(auth): 添加认证测试` |
| chore | 构建过程或辅助工具变动 | `chore(deps): 更新依赖版本` |
| revert | 回滚 | `revert: 回滚登录功能` |
| build | 构建系统或外部依赖更改 | `build(docker): 更新基础镜像` |
| ci | CI 配置变更 | `ci(github): 添加自动化测试` |

### Scope 范围

scope 用于说明 commit 影响的范围，例如：
- 模块名称：user, order, payment
- 功能名称：login, logout, register
- 技术层：api, database, middleware

> **Scope 处理规则**：如果项目 `rules/git-commit.md` 定义了 scope，**优先使用项目定义**。如果没有，提交前询问用户是否需要生成项目特定的 scope 列表。

### Subject 主题

- 祈使句，现在时态："add" 而不是 "added" 或 "adds"
- 首字母小写
- 结尾不加句号
- 简洁明了，不超过 50 个字符
- 中文项目使用中文描述

### Body 正文（非必需）

- 详细描述改动的动机
- 对比改动前后的行为
- 每行不超过 72 个字符
- 可以分成多个段落

### Footer 页脚（非必需）

- 关联 issue：`Closes #123, #245`
- 不兼容变动：以 `BREAKING CHANGE:` 开头，或在 type 后加 `!`

### Co-Authored-By（必需）

每次提交**必须**在末尾添加 AI 协作标记：

```
Co-Authored-By: Claude
```

---

## 常见错误

### Subject 过于简单

```bash
# ❌
git commit -m "fix: 修复 bug"
# ✅
git commit -m "fix(cart): 修复购物车数量计算错误导致金额不正确"
```

### Type 使用不当

```bash
# ❌ 修复 bug 使用了 feat
git commit -m "feat(api): 修复接口返回错误"
# ✅
git commit -m "fix(api): 修复用户信息接口返回 500 错误"
```

### 混合多种改动

```bash
# ❌
git commit -m "feat: 添加登录功能，修复购物车 bug，重构配置文件"
# ✅ 拆分成多个 commit
git commit -m "feat(auth): 添加用户登录功能"
git commit -m "fix(cart): 修复购物车数量更新问题"
git commit -m "refactor(config): 重构配置文件结构"
```

### 错误的时态和大小写

```bash
# ❌
git commit -m "Fix(api): Fixed login error"
# ✅
git commit -m "fix(api): fix login error"
```
