# 环境与卫生层隐式知识（Environment Patterns）

本地开发环境、移动端视觉适配、代码卫生、功能开关、资源管理。

---

## 本地开发环境特殊配置（Local Environment Quirks）

AI 默认假设标准环境（localhost + 开放网络），但企业项目往往有很多本地环境前置条件。

### 域名与证书

**检测信号**：README 提及 `/etc/hosts`，webpack devServer 配置 `allowedHosts`，存在 `mkcert`、`local-cert.pem` 等本地证书

**探查清单**：

| 模式 | 搜索关键词 | 写入 CLAUDE.md 的内容 |
|------|-----------|---------------------|
| Hosts 映射 | `allowedHosts`, `/etc/hosts`, `local.`, `proxy` in devServer config | 开发启动指南：禁止直接访问 `localhost`，必须使用映射域名（如 `http://local.my-app.com:3000`），否则 SSO/OAuth 回调失败 |
| HTTPS 强制 | `mkcert`, `local-cert`, `https: true`, `ssl` in devServer | 开发启动指南：必须使用 HTTPS 模式启动（如 `npm run dev:https`），并安装本地根证书 |

### 种子数据与测试账号

**检测信号**：`prisma/seed.ts`, `db/seeds.rb`, `fixtures/`, `mock/`, 代码中硬编码的特殊 ID

**探查清单**：

| 模式 | 搜索关键词 | 写入 CLAUDE.md 的内容 |
|------|-----------|---------------------|
| 初始化种子数据 | `seed`, `fixture`, `db:seed`, `loadFixtures` | 初始化流程：首次运行前必须执行种子数据命令（如 `npm run db:seed`）|
| 特殊测试账号 | 硬编码的 `user.id ===`, `isAdmin`, `superUser`, 特定 email/phone | 测试凭证：列出用于调试的"后门账号"及其特殊权限 |

---

## 移动端 H5/WebView 视觉适配（Mobile Visual Specifics）

AI 最容易写出"PC 网页感"的代码。

### 安全区域（Safe Area）

**检测信号**：`viewport-fit=cover`, `env(safe-area-inset-bottom)`, `constant(safe-area-inset-*)`

**探查清单**：

| 模式 | 搜索关键词 | 写入 CLAUDE.md 的内容 |
|------|-----------|---------------------|
| 底部安全区 | `safe-area-inset-bottom`, `bottom: 0`, fixed 底部元素 | 布局约束：固定底部元素禁止直接 `bottom: 0`，必须加 `padding-bottom: env(safe-area-inset-bottom)` 适配刘海屏 |
| 全屏背景适配 | `viewport-fit`, `cover`, body 背景设置 | 样式约束：背景色需通过 `viewport-fit=cover` 扩展至安全区外 |

### 触控交互

**检测信号**：`fastclick`, `@touchstart`, `user-select: none`, `-webkit-touch-callout`

**探查清单**：

| 模式 | 搜索关键词 | 写入 CLAUDE.md 的内容 |
|------|-----------|---------------------|
| 300ms 延迟 | `FastClick`, `touch-action: manipulation`, viewport `width=device-width` | 事件绑定：是否已处理点击延迟。FastClick 存在时 `@click` 安全；否则需确认 viewport 设置 |
| 长按菜单抑制 | `-webkit-touch-callout`, `user-select`, `contextmenu` | 样式约束：交互元素必须添加 `-webkit-touch-callout: none; user-select: none;` 禁止系统菜单 |

---

## 代码卫生与 Lint 潜规则（Code Hygiene）

AI 生成的代码最容易在 Code Review 时被挑出的风格问题。

### 导入排序

**检测信号**：`eslint-plugin-simple-import-sort`, `prettier-plugin-sort-imports`, `@trivago/prettier-plugin-sort-imports`

**探查清单**：

| 模式 | 搜索关键词 | 写入 CLAUDE.md 的内容 |
|------|-----------|---------------------|
| 强制排序 | `import-sort`, `sort-imports`, lint 配置中的 import 规则 | 代码风格：import 必须分层排序（内置模块 → 第三方 → 别名路径 → 相对路径），否则 Lint 报错 |

### 魔法字符串与常量

**检测信号**：存在 `constants/`, `enums/`, `types/` 目录且内容丰富

**探查清单**：

| 模式 | 搜索关键词 | 写入 CLAUDE.md 的内容 |
|------|-----------|---------------------|
| 常量集中定义 | `constants/`, `enums/`, `StatusEnum`, `OrderType` | 重构约束：禁止在业务逻辑中使用字符串字面量，必须引用常量定义（如 `OrderStatus.PENDING`）|
| 工具函数复用 | `@/utils/validators`, `@/helpers/`, 正则表达式集中定义 | 工具复用：验证逻辑必须调用已有工具函数，禁止重复手写正则 |

---

## 功能开关与幽灵代码（Feature Flags & Ghost Code）

AI 看到未引用的代码可能建议删除，但它可能只是被开关关掉了。

### 功能标志

**检测信号**：`LaunchDarkly`, `Unleash`, `useFeatureFlag`, `process.env.ENABLE_*`, `featureToggle`

**探查清单**：

| 模式 | 搜索关键词 | 写入 CLAUDE.md 的内容 |
|------|-----------|---------------------|
| Feature Flag 控制 | `featureFlag`, `useFeatureFlag`, `isEnabled`, `ENABLE_`, `toggle` | 修改约束：NEVER 删除"看起来没用"的代码分支，先确认是否受 Feature Flag 控制 |
| A/B 测试分支 | `variant`, `experiment`, `abTest`, 同组件存在 A/B 版本 | 修改约束：Bug 修复必须同时覆盖 A/B 两个版本（除非仅存在于某版本）|

---

## 资源文件管理（Asset Management）

### Git LFS 与大文件

**检测信号**：`.gitattributes` 包含 `filter=lfs`，存在大二进制文件

**探查清单**：

| 模式 | 搜索关键词 | 写入 CLAUDE.md 的内容 |
|------|-----------|---------------------|
| LFS 配置 | `.gitattributes`, `filter=lfs`, `git lfs` | 提交规范：超大文件（>100MB）禁止直接 commit，必须通过 LFS 或上传 OSS 后仅保留 URL |
| 静态资源路径 | 图片/字体引用方式（相对路径 vs CDN URL vs import） | 资源引用：新增图片/字体应跟随项目已有模式（本地 assets vs CDN URL）|
