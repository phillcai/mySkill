# 技术栈隐式知识（Stack Patterns）

按语言/框架分类的"Claude 不知道但项目需要"的典型隐式知识。

---

## Node.js / TypeScript

### 包管理器冲突信号

| Lock 文件 | 对应管理器 |
|-----------|-----------|
| package-lock.json | npm |
| yarn.lock | yarn |
| pnpm-lock.yaml | pnpm |
| bun.lockb | bun |

多个 lock 文件共存 = 冲突，必须询问用户确认实际使用哪一个。
检查 `package.json` 的 `packageManager` 字段作为权威来源。

### 常见隐式知识

- 单测命令是跑单个文件还是全部（性能差异巨大）
- `npm run` 的 script 名称不一定叫 test/build/lint
- monorepo 下 `npx` 和 `pnpm exec` 行为不同
- `.nvmrc` 指定的 Node 版本是否和当前一致
- TypeScript strict mode 是否开启影响类型写法

---

## Python

### 虚拟环境信号

| 信号 | 含义 |
|------|------|
| `.venv/` 或 `venv/` | 标准 venv |
| `Pipfile` + `Pipfile.lock` | pipenv |
| `poetry.lock` | poetry |
| `pyproject.toml` 含 `[tool.poetry]` | poetry 管理 |
| `pyproject.toml` 含 `[tool.hatch]` | hatch 管理 |
| `conda` in env | conda 环境 |

### 常见隐式知识

- `python` vs `python3` 哪个是正确入口
- 是否需要激活虚拟环境才能运行命令
- pytest 的 conftest.py fixtures 位置
- Django 的 `DJANGO_SETTINGS_MODULE` 设置
- 数据库迁移命令的正确顺序

---

## Go

### 常见隐式知识

- `make` targets 才是权威构建入口，不是直接 `go build`
- `golangci-lint` 配置可能禁止某些 linter
- 接口优先设计：重大功能必须先定义 interface
- `context.Context` 必须作为第一个参数传递
- 测试中用 `filepath.Join` 不用 `/` 拼路径（跨平台）
- `go generate` 生成的文件不应手动修改

---

## Ruby / Rails

### 常见隐式知识

- `bundle exec` 前缀不能省
- Rails 的 `bin/rails` vs 系统 `rails` 的区别
- 数据库迁移：`rails db:migrate` 顺序和回滚
- 测试是 `rails test` 还是 `rspec`
- Spring 预加载器可能导致代码修改不生效
- Service Objects 的约定位置

---

## Rust

### 常见隐式知识

- `cargo clippy` 的 lint 级别配置
- `unsafe` 代码的审查要求
- feature flags 的组合测试需求
- `#[cfg(test)]` 模块的组织方式

---

## 前端框架（Vue / React / Angular）

### Vue 常见隐式知识

- Options API vs Composition API vs `<script setup>` — 项目可能混用，需选定新代码方向
- auto-import 插件（`unplugin-vue-components`、`unplugin-auto-import`）— 配置后 NEVER 手动 import UI 组件
- vue-i18n 在 `<script setup>` 中的访问方式：`useI18n()` vs `getCurrentInstance().proxy.$t` — 项目内必须统一
- hash 路由 vs history 路由 — WebView/Electron 环境通常必须用 hash
- Tailwind config 中 `extend` vs 全量替换 — 后者会导致标准间距值不可用
- Vant/Element Plus/Ant Design Vue 的主题定制方式各不相同
- 环境模式名可能是自定义的（如 `develop` 而非 `development`），影响条件编译

### React 常见隐式知识

- Class Components vs Hooks — 老项目可能混用
- 状态管理选型（Redux/Zustand/Jotai/Context）直接影响代码组织
- Next.js 的 App Router vs Pages Router — 两套完全不同的模式
- CSS 方案（CSS Modules / styled-components / Tailwind / Emotion）需统一
- `'use client'` / `'use server'` 指令在 RSC 中的使用规则

### 通用前端隐式知识

- 移动端项目的尺寸单位（rem / vw / px）选择和换算基准
- `.env*` 文件的多环境矩阵 — 文件名即部署环境映射
- build 命令可能绑定 deploy（构建 + 上传 OSS/CDN 一步完成）
- pre-commit hook 框架（husky/yorkie/lefthook）可能安装了但未配置，实际是空壳
