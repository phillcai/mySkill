# 架构层隐式知识（Architecture Patterns）

部署上下文、API 契约、数据持久层、生成代码等"表层代码不易发现"的深层模式。

---

## 部署上下文模式（Deployment Context Patterns）

技术栈和项目阶段之外的**第三个维度**：运行环境决定了一组表层代码不易发现的隐式约束。
Phase 1 agent 检测到对应信号时，应按以下清单深入探查。

### WebView / Hybrid App

**检测信号**：代码中存在 `window.Android`, `window.webkit`, `JSBridge`, `WKWebView`, `uni.`, `wx.`

**探查清单**：

| 模式 | 搜索关键词 | 写入 CLAUDE.md 的内容 |
|------|-----------|---------------------|
| 物理返回键劫持 | `popstate`, `backbutton`, `closeWebView`, `exitApp` | 根页面返回键行为（退出 app vs router.back），新增页面需注意路由层级 |
| 键盘弹起视口坍塌 | `resize`, `visualViewport`, `keyboard`, `windowSoftInputMode` | 布局策略（min-height vs height），底部固定元素的处理方式 |
| Bridge 注入时序竞态 | `ensureBridge`, `WebViewJavascriptBridgeReady`, `setInterval.*Android` | Bridge 可用性检测机制，调用 Bridge 方法前的守卫逻辑 |
| Token 双源优先级 | `getToken`, `localStorage.*token`, `Authorization` | Native token vs localStorage token 的优先级、刷新和失效处理链路 |
| 页面生命周期不完整 | `pageshow`, `pagehide`, `visibilitychange` | WebView 切到后台/被系统回收时的状态保存策略 |

### 多区域 / 多时区部署

**检测信号**：多个 `.env.*` 带区域后缀（sg, usa, eu），build 脚本含区域参数，`moment.tz` 或 `Intl.DateTimeFormat`

**探查清单**：

| 模式 | 搜索关键词 | 写入 CLAUDE.md 的内容 |
|------|-----------|---------------------|
| 服务器时间 vs 本地时间 | `moment.tz`, `utc()`, `timezone`, `getTimezoneOffset` | 时间展示基准（UTC / 服务器时区 / 用户本地时区），是否有全局时区转换工具 |
| 货币与数字格式化 | `toFixed`, `Intl.NumberFormat`, `currency`, `formatMoney` | 是否有统一 formatter，还是各处散写 `toFixed(2)` |
| 区域特化逻辑 | `NODE_ENV === 'sg'`, `region`, `country` | 是否有按区域的 if/else 分支，还是统一逻辑 |
| CDN / OSS 分区 | `oss-cn`, `oss-ap-southeast`, `cloudfront` | 静态资源的区域路由策略 |

### SPA 状态管理陷阱

**检测信号**：`keepAlive`, `<keep-alive>`, 单页应用 + 登录机制

**探查清单**：

| 模式 | 搜索关键词 | 写入 CLAUDE.md 的内容 |
|------|-----------|---------------------|
| 滚动位置恢复 | `scrollTop`, `scrollTo`, `savedPosition`, `activated` | keep-alive 页面的滚动恢复机制（手动保存还是 router scrollBehavior） |
| Store 重置 / 用户切换 | `resetStore`, `resetState`, `location.reload`, `replaceState` | 登出 / token 失效时如何清空旧用户数据（优雅重置 vs 暴力刷新） |
| 缓存失效策略 | `exclude`, `include`, `max`, `deactivated` | keep-alive 缓存的上限和清除条件 |
| 内存泄漏防御 | `removeEventListener`, `clearInterval`, `unsubscribe` | 长时间使用后（理货员一个 shift 8 小时），定时器和事件监听器的清理机制 |

### 移动端拍照 / 文件操作

**检测信号**：`<input type="file">`, `compressorjs`, `camera`, `getUserMedia`, `FileReader`

**探查清单**：

| 模式 | 搜索关键词 | 写入 CLAUDE.md 的内容 |
|------|-----------|---------------------|
| Activity 回收后恢复 | `pageshow`, `sessionStorage`, `beforeunload`, 表单恢复逻辑 | 拍照返回后页面可能重载，表单数据是否有实时保存到 storage 的机制 |
| 图片压缩与上传 | `compressorjs`, `canvas`, `quality`, `maxWidth`, OSS upload | 压缩策略（最大尺寸/质量），上传到哪个存储，是否有统一的上传工具函数 |
| 离线操作队列 | `offline`, `navigator.onLine`, `queue`, `retry` | 网络不稳定时（如地下室），操作是否有离线队列 + 重连后自动重试 |

### 共变耦合发现（Co-change Coupling）

**不依赖检测信号，适用于所有项目。**

Phase 0 scan 脚本输出的 `CoChangePairs` 数据揭示了"改 A 必须改 B"的隐式耦合关系。

**常见共变模式**：

| 文件 A | 文件 B | 含义 |
|--------|--------|------|
| API 定义文件 | i18n 翻译文件 | 新增接口通常伴随新增 UI 文案 |
| 路由配置文件 | 页面组件文件 | 新增页面必须注册路由 |
| Store mutation types | Store module | 新增状态必须注册 type 常量 |
| Schema/Model 定义 | Migration 文件 | 模型变更必须伴随数据迁移 |
| API handler | API test | 接口变更必须更新测试 |

**发现方法**：分析 Phase 0 输出的 `CoChangePairs`，保留共现 3 次以上的文件对。在 CLAUDE.md 的 Constraints 或 Architecture 中写入"改 X 时必须同步改 Y"。

---

## API 交互与数据契约（Data Contract Patterns）

**最容易导致 AI 写的代码"看着对、跑不通"的领域。** 因为编译器 / lint 完全无法捕获这类错误，只有运行时才会暴露。

### 响应体包装（Response Envelope）

**检测信号**：HTTP 拦截器中存在 `response.data.code` 判断，后端框架为 Java Spring / PHP Laravel / Go Gin 等

**探查清单**：

| 模式 | 搜索关键词 | 写入 CLAUDE.md 的内容 |
|------|-----------|---------------------|
| HTTP 200 假象 | `response.data.code`, `res.code`, `status !== 200` | 网络状态码总是 200，业务错误在 JSON body 里。必须检查业务状态码（如 `code !== 0`）而非 HTTP status |
| 响应体结构 | 拦截器中的解包逻辑 | response envelope 的标准形状（如 `{ code, data, msg }`），以及拦截器是否已自动解包（组件拿到的是 `data` 还是完整 envelope） |
| 错误码枚举 | `code ===`, `errorCode`, `switch.*code` | 关键业务错误码列表（如 token 过期、权限不足、参数校验失败的 code 值）及对应处理方式 |

### 字段命名风格转换

**检测信号**：后端用 snake_case（Java/Python/Ruby 常见），前端用 camelCase

**探查清单**：

| 模式 | 搜索关键词 | 写入 CLAUDE.md 的内容 |
|------|-----------|---------------------|
| 自动转换 | `camelCase`, `snakeCase`, `transformRequest`, `transformResponse`, `humps` | 是否有拦截器或库自动做 snake ↔ camel 转换。若无，CLAUDE.md 中必须注明"API 字段用 snake_case，组件内用 camelCase，手动映射" |
| DTO / 类型映射 | `interface.*Response`, `type.*DTO`, `mapper` | 是否有统一的数据映射层，还是在每个组件中散写 |

### 分页约定

**检测信号**：列表接口、`pageSize`, `pageNum`, `offset`, `limit`, `cursor`, `next_token`

**探查清单**：

| 模式 | 搜索关键词 | 写入 CLAUDE.md 的内容 |
|------|-----------|---------------------|
| 分页参数风格 | `page`, `pageSize`, `offset`, `limit`, `cursor` | 请求分页参数的命名和从第几页开始（page=0 还是 page=1） |
| 分页响应结构 | `total`, `totalPage`, `hasMore`, `list`, `records` | data 是直接数组还是包含 `{ list, total }` 的对象。元数据在 body 还是 response header |
| 无限滚动 vs 分页器 | `loadMore`, `onReachBottom`, `Pagination` | 前端采用的分页交互模式（影响数据加载和状态管理方式） |

### 文件上传约定

**检测信号**：`FormData`, `multipart/form-data`, `uploadFile`, `presigned`, `OSS`

**探查清单**：

| 模式 | 搜索关键词 | 写入 CLAUDE.md 的内容 |
|------|-----------|---------------------|
| 上传方式 | `FormData`, `presignedUrl`, `oss.put`, `s3.upload` | 直传后端 vs 前端直传云存储（OSS/S3）vs 后端签名 + 前端直传 |
| 文件字段名 | `append('file'`, `append('image'`, `name=` | FormData 的 field name（后端严格校验时写错会 400） |

---

## 生成代码与只读文件（Generated Code & Macros）

**AI 最容易踩的"雷区"——修改了不该改的文件。** 生成代码的修改会在下次代码生成时被覆盖，且可能引入不一致。

### 只读文件识别

**检测信号**：文件头部包含 `DO NOT EDIT`, `@generated`, `auto-generated`, `Code generated by`；扩展名为 `.g.dart`, `.pb.go`, `.generated.ts`, `_gen.go`

**探查清单**：

| 模式 | 搜索关键词 | 写入 CLAUDE.md 的内容 |
|------|-----------|---------------------|
| 生成文件标记 | `DO NOT EDIT`, `@generated`, `auto-generated` | 列出所有生成文件的路径模式，标记为 NEVER 手动修改 |
| 源文件 → 生成文件映射 | `.proto` → `.pb.go`, `.graphql` → `generated.ts`, `schema.prisma` → `@prisma/client` | 修改逻辑必须改源文件，然后运行生成命令 |
| 生成命令 | `protoc`, `prisma generate`, `graphql-codegen`, `swagger-codegen`, `go generate` | 写入 Commands 节，标注"修改 X 后必须运行" |

### Lock 文件与配置生成

| 模式 | 写入 CLAUDE.md 的内容 |
|------|---------------------|
| `package-lock.json` / `yarn.lock` / `pnpm-lock.yaml` | NEVER 手动编辑，通过包管理器命令更新 |
| `.terraform.lock.hcl` | NEVER 手动编辑，`terraform init` 生成 |
| `Cargo.lock` | 应用项目提交，库项目不提交 |

---

## 数据库与持久层（Persistence Patterns）

### 软删除（Soft Deletes）

**检测信号**：Model 定义中包含 `deleted_at`, `is_deleted`, `deletedAt`；ORM 配置 `paranoid: true`（Sequelize）或 `@SQLDelete`（JPA）

**探查清单**：

| 模式 | 搜索关键词 | 写入 CLAUDE.md 的内容 |
|------|-----------|---------------------|
| 软删除机制 | `deleted_at`, `is_deleted`, `paranoid`, `@SQLDelete`, `acts_as_paranoid` | NEVER 使用物理删除（`DELETE` / `.destroy()`）。必须更新标志位。查询时 ORM 是否自动过滤已删除记录 |
| 恢复机制 | `restore`, `undelete`, `recover` | 是否支持恢复已软删除的记录 |

### ID 生成策略

**检测信号**：主键类型定义（`UUID`, `BIGINT`, `SERIAL`, `snowflake`）

**探查清单**：

| 模式 | 搜索关键词 | 写入 CLAUDE.md 的内容 |
|------|-----------|---------------------|
| 前端生成 ID | `uuid()`, `nanoid()`, `uuidv4`, 创建请求 payload 包含 `id` 字段 | 创建数据的 payload 必须包含 ID |
| 后端生成 ID | `AUTO_INCREMENT`, `SERIAL`, `@GeneratedValue` | 创建数据的 payload NEVER 包含 ID 字段 |
| 复合主键 | 多字段联合主键 | 查询/更新/删除必须提供完整主键组合 |

### 数据迁移约定

**检测信号**：`migrations/` 目录、`alembic/`, `db/migrate/`, `prisma/migrations/`

**探查清单**：

| 模式 | 搜索关键词 | 写入 CLAUDE.md 的内容 |
|------|-----------|---------------------|
| 迁移框架 | `migrate`, `migration`, `alembic`, `knex.migrate` | 模型变更后的迁移命令。NEVER 直接修改数据库 |
| 迁移命名 | 迁移文件命名模式（时间戳前缀 / 序号前缀） | 新建迁移文件的命名规则 |
| 不可逆操作 | `drop_column`, `drop_table`, 是否要求同时写 `up` 和 `down` | 是否强制可逆迁移 |
