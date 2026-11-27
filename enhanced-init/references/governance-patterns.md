# 治理层隐式知识（Governance Patterns）

错误处理、并发控制、安全合规、依赖管理、遗留迁移、测试约定。

---

## 错误处理与监控（Error Handling & Observability）

AI 倾向于 `console.log(error)` 或空 catch 吞掉异常，但生产级项目通常禁止这样做。

### 异常上报策略

**检测信号**：`@sentry/browser`, `datadog-rum`, `logrocket`, `raven`, `logger.error`, `window.onerror`, `ErrorBoundary`

**探查清单**：

| 模式 | 搜索关键词 | 写入 CLAUDE.md 的内容 |
|------|-----------|---------------------|
| 全局错误捕获 | `ErrorBoundary`, `window.onerror`, `Vue.config.errorHandler`, `unhandledrejection` | 是否有全局兜底。若有，业务代码中不应吞掉异常——必须 re-throw 让全局监控捕获 |
| 上报 SDK | `Sentry.captureException`, `datadog`, `trackError` | 手动上报的调用方式。新代码中的 catch 块必须调用上报函数而非 `console.error` |
| 自定义错误类 | `extends Error`, `AppError`, `BusinessException`, `UserVisibleError` | 项目定义的错误类层级。NEVER 抛出裸 `new Error()`，必须使用对应的自定义错误类 |
| 错误展示约定 | `Toast.fail`, `message.error`, `notification`, `Dialog.alert` | 业务错误向用户展示的统一方式 |

---

## 并发与数据一致性（Concurrency & Consistency）

AI 写的代码通常假设"单线程、单用户"环境，容易忽略竞态条件。

### 后端侧

**检测信号**：数据库字段含 `version`, `lock_version`, `updated_at`；支付/库存相关接口

**探查清单**：

| 模式 | 搜索关键词 | 写入 CLAUDE.md 的内容 |
|------|-----------|---------------------|
| 乐观锁 | `version`, `lock_version`, `WHERE version = ?`, `@Version` | NEVER 直接覆盖更新。Update 必须包含版本号检查 |
| 幂等性 | `idempotency_key`, `idempotent`, `requestId` | 支付/扣库存等接口 NEVER 在无幂等键的情况下重试 POST |
| 状态机约束 | `StatusEnum`, `xstate`, `markAs`, `transition` | NEVER 直接赋值 `status = 'X'`，必须调用封装的状态变更方法以触发副作用 |

### 前端侧

**检测信号**：`debounce`, `throttle`, `AbortController`, `cancelToken`, loading flag

**探查清单**：

| 模式 | 搜索关键词 | 写入 CLAUDE.md 的内容 |
|------|-----------|---------------------|
| 防重复提交 | `loading`, `submitting`, `disabled.*loading`, `debounce` | 按钮提交是否有 loading 锁。新增提交类操作必须跟随同样模式 |
| 请求竞态取消 | `AbortController`, `cancelToken`, `abort()`, `race` | 搜索/筛选场景是否有旧请求取消机制。若有，新增列表请求必须使用同样策略 |
| 乐观更新 | `optimistic`, `rollback`, `previousData` | 是否有乐观 UI 更新模式（先改 UI 后发请求），以及失败时的回滚策略 |

---

## 安全与合规（Security & Compliance）

红线区域。AI 默认不会考虑 PII（个人敏感信息）泄露和注入攻击。

### 数据脱敏与日志安全

**检测信号**：`mask`, `sanitize`, `hide`, `****`, `redact`, logger 黑名单配置

**探查清单**：

| 模式 | 搜索关键词 | 写入 CLAUDE.md 的内容 |
|------|-----------|---------------------|
| 日志清洗 | `mask`, `redact`, `blacklist`, `sensitiveFields` | NEVER 在日志中打印包含 password/token/phone/email 的完整对象。必须使用脱敏日志工具或只打印安全字段 |
| SQL/NoSQL 注入 | `queryRaw`, `$where`, 字符串拼接 SQL | NEVER 拼接用户输入到查询语句。即使 ORM 环境下的 raw query 也必须参数化 |
| XSS 防御 | `v-html`, `dangerouslySetInnerHTML`, `innerHTML` | NEVER 将未经清洗的用户输入渲染为 HTML。必须使用 DOMPurify 或框架内置的 sanitizer |

---

## 依赖管理与打包体积（Dependencies & Bundle Size）

前端项目特有的"性能潜规则"。

### 按需导入

**检测信号**：`lodash`, `date-fns`, `echarts`, `antd`, `@mui`, `moment`（大体积库）

**探查清单**：

| 模式 | 搜索关键词 | 写入 CLAUDE.md 的内容 |
|------|-----------|---------------------|
| Lodash 引用风格 | `import _ from 'lodash'` vs `import isEmpty from 'lodash/isEmpty'` | 项目使用的引入风格。全量引入可能导致打包体积超标被 CI 拒绝 |
| UI 库按需导入 | auto-import 插件 vs 手动具名导入 | 跟随项目已有模式。NEVER `import * as Icons` |
| 重型库替代 | `moment` → `dayjs`，`lodash` → 原生方法 | 项目是否在迁移中，新代码应该用哪个 |

### 版本锁定策略

**检测信号**：`package.json` 中依赖版本前缀（`^`, `~`, 固定版本）

**探查清单**：

| 模式 | 搜索关键词 | 写入 CLAUDE.md 的内容 |
|------|-----------|---------------------|
| 严格锁定 | 版本号前无 `^` 或 `~` | 安装新包时 NEVER 使用默认行为（npm 默认带 `^`），必须 `--save-exact` |
| 宽松锁定 | 版本号带 `^` | 跟随项目已有策略 |

---

## 遗留系统与迁移（Legacy & Migration）

检测到新旧模式共存时，这是最高优先级的前瞻性规范——告诉 Claude "新代码必须走新路"。

### 绞杀者模式（Strangler Fig Pattern）

**检测信号**：同时存在 `src/api/v1` + `src/api/v2`，`redux` + `react-query` 共存，Options API + `<script setup>` 共存

**探查清单**：

| 模式 | 搜索关键词 | 写入 CLAUDE.md 的内容 |
|------|-----------|---------------------|
| 状态管理迁移 | Redux + Zustand/React Query 共存，Vuex + Pinia 共存 | **新文件**必须使用新方案，NEVER 在新模块中引入旧库 |
| API 版本迁移 | `v1/` + `v2/` 共存 | 新接口必须用新版本。注明迁移计划文档位置 |
| CSS 方案迁移 | CSS Modules + Tailwind 共存，SCSS + CSS-in-JS 共存 | 新组件必须使用目标 CSS 方案 |
| 数据库双写 | 同时写入新旧表 | NEVER 删除看似冗余的写入操作，直到迁移标志位关闭 |

**发现方法**：对同目录下的文件按首次提交时间排序，对比最旧 3 个和最新 3 个文件的写法差异（约定演进分析）。

---

## 测试约定（Testing Conventions）

即使项目有测试，Claude 也常犯：用错 mock 策略、测试文件放错位置、断言风格不一致。

### 测试框架与组织

**检测信号**：`jest.config`, `vitest.config`, `pytest.ini`, `conftest.py`, `_test.go`, `.rspec`

**探查清单**：

| 模式 | 搜索关键词 | 写入 CLAUDE.md 的内容 |
|------|-----------|---------------------|
| 测试文件位置 | `__tests__/` vs co-located (`*.test.ts` 在源码旁) | 新测试文件应该放在哪里 |
| 命名约定 | `.test.ts` vs `.spec.ts` vs `_test.go` | 测试文件的后缀名约定 |
| Mock 策略 | `jest.mock`, `vi.mock`, `unittest.mock`, `gomock`, `testify/mock` | mock 整个模块 vs mock 单个函数 vs 依赖注入。项目使用哪种 |
| 断言风格 | `expect().toBe()` vs `assert` vs `should` | 使用的断言库和风格 |
| 测试数据 | `fixtures/`, `factories/`, `faker`, `testdata/` | 测试数据是 fixture 文件、factory 函数还是 inline |
| 单测 vs 全量 | 跑单文件命令 vs 跑全部命令 | 日常开发跑单文件的精确命令（性能差异巨大） |
