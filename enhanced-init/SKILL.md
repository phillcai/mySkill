---
name: enhanced-init
description: 增强版项目初始化，生成高信息密度的 CLAUDE.md。通过广泛扫描环境、Git 历史、项目配置和已有 AI 规则来构建项目画像和开发者画像，只记录隐式知识（Claude 无法通过读代码推断的内容）。当用户想要初始化项目、生成或重写 CLAUDE.md、或使用增强版 /init 时触发。
category: development
tags: [init, claude-md, project-setup, configuration]
---

# Enhanced Init

生成简洁、高信息密度的 CLAUDE.md，专注记录隐式知识。

**核心原则：对每一行自问——"去掉它 Claude 会犯错吗？"不会就不写。**

## 工作流

### Phase 0：快速扫描（< 5 秒）

运行扫描脚本采集原始数据：

```bash
bash $SKILL_DIR/scripts/scan_project.sh
```


该脚本输出三类数据：
1. **原始数据**：环境信息、Git 元数据（提交历史/贡献者/分支/平台）、根目录文件列表
2. **结构化信号**（`=== SIGNALS ===`）：自动检测的关键事实，每条标注 `→ 必须写入/必须询问`
3. **package.json scripts**：命令列表（如果是 Node 项目）

**Phase 0 完成后，先检阅 SIGNALS 节**，其中标注的动作在后续 Phase 中必须被执行（写入 CLAUDE.md 或询问用户）。

### Phase 1：深度探索

使用 Explore agent 并行探索以下维度（单次最多 3 个 agent）：

**Agent 1 — 代码架构与深层模式**（参考 [architecture-patterns.md](references/architecture-patterns.md) + [stack-patterns.md](references/stack-patterns.md)）：
- 扫描全库目录结构，理解分层和模块划分
- 检查入口文件（main.ts, index.ts, app.py, main.go 等）
- 识别框架特定模式（React 组件结构、Django apps、Rails MVC 等）
- **项目特有抽象层（关键，必须深入读源码）**：
  - 找到项目封装的基础组件/页面构建块（如自定义 Table、Form、Page 容器、Layout wrapper 等），**完整读取其源码**提取 props、events、ref 方法、slot
  - 找到 2-3 个典型的业务页面实现（选 Phase 0 热点目录中的），**完整读取源码**理解实际的编码模式：组件怎么组合、数据怎么流转、配置对象的结构是什么
  - 识别全局注册 vs 手动导入的边界（哪些组件/方法/指令是全局可用的，哪些必须 import）
- **注册链路追踪**：对路由、国际化、状态管理等机制，**端到端追踪完整链路**（从叶子文件到根注册），不要只看一层就结束
- **全局注入**：检查 Vue.prototype 上挂载了哪些方法、自定义指令（v-xxx）、全局过滤器、全局 mixin
- **权限模型**：找到权限控制的实现（路由守卫中的权限字段、自定义指令、权限判断方法），理解权限如何影响 UI 渲染
- **依赖 wrapper 检测**：扫描 go.mod / package.json / requirements.txt / Gemfile，识别是否有内部镜像包或 wrapper 覆盖了标准库（特征：非官方域名但包名/功能与标准库相同，如内部 GORM wrapper、axios 封装、fetch 替代等）。发现后**深入读其源码**，确认行为与标准库的差异（如链式调用语义变化、错误处理方式、中间件机制），提取出会导致 Claude 写错代码的关键差异点
- **新增功能机制**：结合 Phase 0 的 `NEW FEATURE PATTERNS`（热点目录 + 代表性提交），用 `git show --stat <hash>` 读取 1-2 个代表性 feature commit 的完整变更范围，逆向推导出"新增功能"的标准步骤（哪些文件必须创建、哪些现有文件必须修改、注册/关联链路是什么）
- **共变耦合**：检阅 Phase 0 的 `CO-CHANGE COUPLING` 输出，识别"改 A 必须改 B"的隐式依赖
- **部署上下文探查**：根据检测到的运行环境信号，深入探查对应的隐式约束（WebView bridge 时序、多时区处理、SPA 状态泄漏、API 数据契约等）

> **深度要求**：Agent 1 是信息量最大的 agent，应该读取 30-50 个文件。仅看目录结构和入口文件是不够的——必须深入到实际的组件源码和页面实现中去。如果 agent 读取的文件少于 20 个，说明探索不够深入。

**Agent 2 — 工作流、质量与治理**（参考 [governance-patterns.md](references/governance-patterns.md)）：
- 读取 CI 配置（`.github/workflows/*.yml` 等）提取权威的 build/test/lint 命令
- 读取 pre-commit hooks 内容，了解已有的质量门禁
- 检查 `.editorconfig`、lint 配置（含 import 排序规则）的具体规则
- **错误处理**：全局错误捕获（ErrorBoundary / Sentry）、自定义错误类层级、错误展示约定
- **测试约定**：测试文件位置、命名后缀、mock 策略、断言风格
- **安全合规**：日志脱敏策略、XSS/注入防御模式

**Agent 3 — 已有规范、环境与工具层**（参考 [environment-patterns.md](references/environment-patterns.md) + [stack-patterns.md](references/stack-patterns.md)）：
- 读取已有的 AI 配置（`.cursorrules`, `AGENTS.md`, 旧 `CLAUDE.md`）
- 读取 `README.md` 提取项目描述和本地开发前置条件（hosts 映射、HTTPS、种子数据）
- 读取 `CONTRIBUTING.md` 或类似文档获取团队约定
- **高频工具函数（必须读源码）**：读取 utils/ 目录下的核心文件，找出在多个页面中反复使用的工具函数（如金额计算、枚举转换、日期处理、文件上传等），记录函数签名和用法
- **全局过滤器和 mixin**：读取过滤器注册文件，找出 template 中 `{{ value | filterName }}` 使用的全局过滤器
- **状态管理 getters**：读取 store/getters.js（或等价文件），找出开发时常用的 getter（如用户类型、token、货币符号、当前公司等）
- **代码卫生**：常量目录覆盖度（`constants/`, `enums/`）、工具函数复用模式
- **功能开关**：Feature Flag / A/B Test 的使用模式
- **资源管理**：Git LFS 配置、静态资源引用方式

根据项目复杂度决定是否需要全部 3 个 agent。简单项目 1 个就够。

### Phase 2：冲突消解与用户确认

**必须询问用户的情况：**

1. **包管理器冲突**：检测到多个 lock 文件时（如同时存在 `package-lock.json` 和 `pnpm-lock.yaml`），先检查 `package.json` 的 `packageManager` 字段。若无此字段，询问用户实际使用哪个。

2. **测试命令歧义**：`package.json` scripts 中有多个测试相关命令（test, test:unit, test:e2e, test:integration），询问用户日常开发主要跑哪个。

3. **已有 CLAUDE.md**：发现已有文件时：
   - 检查文件是否存在 `---` 分隔的两段式结构（结构化节 + 追加的"开发规范"类块）
   - 如存在，说明有人在 AI 生成的结构之外追加了手写内容；生成时需将追加内容拆解归并到对应的结构化节（Constraints / Code Style / Verification 等），消除二段式
   - 询问用户是覆盖、合并还是重新生成

4. **项目描述不明确**：README 缺失或过于简短时，请用户用一句话描述项目。

**不要问显而易见的事情。** 能从配置文件推断的就直接用。

### Phase 3：画像构建

基于扫描数据构建两个画像：

**项目画像**（决定 CLAUDE.md 内容）：
- 技术栈组合
- 项目阶段（参见 [隐式知识库索引](references/implicit-knowledge.md) 的启发式规则）
- 架构模式（monorepo/单体/微服务）
- 已有质量门禁覆盖度

**开发者画像**（决定 CLAUDE.md 密度）：
- 个人项目 vs 团队项目 → 规范严格度
- 提交消息风格 → 是否需要提交规范
- 是否使用 PR 工作流 → 是否需要分支策略

### Phase 3.5：关键信号交叉检查（强制）

**这是防止疏漏的核心环节。** 在生成 CLAUDE.md 之前，必须逐条过完以下清单，每条标注"✅ 写入"或"⏭ 跳过（原因）"。

> 为什么需要这一步：Phase 0-1 会发现大量事实，但如果没有结构化的检查，信息会在"发现→生成"的过程中丢失。这个清单就是桥梁。

#### A. Git & 平台（来自 Phase 0 SIGNALS）

| 检查项 | 触发条件 | 动作 |
|--------|---------|------|
| 默认分支 | `master`（非 `main`） | → Git 约定: 明确写入 `master` |
| 平台 | 非 GitHub | → 约束: `NEVER 使用 gh CLI` |
| 提交语言 | 最近提交以中文为主 | → Git 约定: 明确写入"提交 description 使用中文" |
| 提交格式 | **无条件** | → Git 约定: **始终**写入"使用 Conventional Commits 规范"；不检测、不继承人类历史提交的非正式格式（如自定义 type 列表、随意变体）；NEVER 展开 type 列表——Claude 已知标准规范 |
| 分支命名 | 近期分支存在可辨识的命名模式（即使早期分支不一致） | → Git 约定: 取近期主流模式写入，忽略早期遗留分支 |

#### B. 代码风格方向（来自 Phase 1 探索）

| 检查项 | 触发条件 | 动作 |
|--------|---------|------|
| 新旧写法共存 | Options API + Composition API / Class + Hooks 等 | → 代码风格: 明确"新代码使用 X"（需要时询问用户） |
| CSS 非标准配置 | Tailwind 全量替换(非 extend) / rem 基准值非默认等 | → 代码风格: 写入具体配置差异 |
| 自动导入 | unplugin-auto-import / unplugin-vue-components 等 | → 代码风格: NEVER 手动 import 被自动导入的内容 |
| 路径别名 | `@` → `src/` 等非标准映射 | → 代码风格: 写入别名定义 |
| 导入排序规则 | `import-sort` / `sort-imports` lint 插件 | → 代码风格: 写入分层排序规则（内置→第三方→别名→相对）|
| 魔法字符串禁止 | 丰富的 `constants/` / `enums/` 目录 | → 代码风格: 禁止字符串字面量，必须引用常量定义 |
| 移动端安全区 | `safe-area-inset`, `viewport-fit=cover` | → 代码风格: 固定底部元素必须适配刘海屏 |

#### B2. 项目特有抽象层（来自 Phase 1 Agent 1 深度探索）

| 检查项 | 触发条件 | 动作 |
|--------|---------|------|
| 基础组件/页面构建块 | 项目封装了自定义的 Page/Table/Form/Search 等容器组件 | → 架构: 写入组件 props、events、ref 方法、使用示例 |
| 全局注册 vs 手动导入 | 部分组件/方法全局可用，部分需要 import | → 架构: 分两栏列出，防止 Claude 多写或漏写 import |
| 权限模型 | 存在自定义权限指令/方法（v-action、$auth、rule_level 等） | → 架构: 写入权限判断方式和对 UI 渲染的影响 |
| 高频工具函数 | utils/ 中有多页面复用的业务工具（金额计算、枚举转换、日期处理等） | → 代码风格 / 架构: 写入函数签名和使用场景 |
| 全局过滤器/mixin | Vue.filter 或 Vue.mixin 注册了全局可用的功能 | → 架构: 写入过滤器名称和用法 |
| Store 常用 getters | 开发时频繁需要的状态（用户类型、token、货币符号等） | → 架构: 写入 getter 名称和含义 |
| 注册链路完整性 | 路由/i18n/store 等存在多层注册链路 | → 架构 / 新功能清单: 端到端写入每一层，不能只写叶子层 |

#### C0. 代码地图（来自 Phase 1 探索）

| 检查项 | 触发条件 | 动作 |
|--------|---------|------|
| 核心目录地图 | src/ 下有 5 个以上一级子目录，或项目为 monorepo | → 代码地图: 列出 5-7 个核心目录及其一句话职责 |
| 颗粒度把控 | 检测到模块数 > 10 | → 代码地图: 只写架构节点（api/、components/、views/ 等），NEVER 列出子目录或文件清单 |
| 复杂子模块 | 某个目录下有独立的 README 或子 CLAUDE.md | → 代码地图: 用 `→ 详见 @path/to/doc` 引用，不在此展开 |
| 非标目录 | 存在 Claude 无法从名称推断职责的目录（如 `core/`、`config/`、`dic/`） | → 代码地图: 必须写入职责说明 |
| **同义目录并存** | 检测到功能相近的目录同时存在（`util/` vs `utils/`、`helper/` vs `helpers/`、`types/` vs `typings/` 等） | → 代码地图 + 约束: 必须说明两者分工（各自存放什么），写入"新增 X 类代码放 A/，因为 B/ 用于 C"；若无法区分分工，询问用户 |

#### C. 架构机制（来自 Phase 1 探索）

| 检查项 | 触发条件 | 动作 |
|--------|---------|------|
| 路由缓存 | `keepAlive`、路由守卫中的状态管理 | → 架构 / 代码风格: 写入缓存机制 |
| 原生桥接 | WebView bridge / Electron IPC / RN bridge | → 架构: 写入桥接协议和隐式约束 |
| HTTP 层约定 | 自动附加 headers / loading 行为 / 错误码约定 | → 架构: 写入请求约定 |
| i18n 机制 | 多语言文件结构、key 命名模式 | → 架构: 写入新增文案的规则 |
| **新增功能 SOP** | Phase 0 的 `NEW FEATURE PATTERNS` + Agent 1 的逆向分析 | → **新功能清单**: 写入标准步骤 |
| **共变耦合** | Phase 0 的 `CO-CHANGE COUPLING` 输出 | → 架构 / 约束: 写入"改 X 时必须同步改 Y" |
| **部署上下文** | WebView / 多区域 / SPA 缓存 / 移动端拍照等信号 | → 参照 implicit-knowledge.md 的探查清单，将发现写入对应模块 |
| **API 数据契约** | HTTP 拦截器中的 response 解包、错误码处理、字段命名转换 | → 架构: 写入响应体结构、业务错误码、字段命名约定 |
| **生成代码/只读文件** | `DO NOT EDIT`, `@generated`, `.proto`, `prisma/schema` | → 约束: NEVER 手动修改生成文件，列出源文件→生成命令映射 |
| **持久层约定** | `deleted_at` / `paranoid` / `UUID` 主键 / `migrations/` | → 约束: 软删除规则、ID 生成策略、迁移命令 |
| **错误处理策略** | 全局 ErrorBoundary / Sentry / 自定义错误类 | → 架构 / 代码风格: 异常上报方式、错误展示约定、自定义错误类层级 |
| **并发控制** | 乐观锁 / 幂等键 / 状态机；前端 debounce / AbortController | → 约束: "Update 必须带版本号" / "提交按钮必须防重" |
| **功能开关** | Feature Flag / A/B Test / `ENABLE_*` 环境变量 | → 约束: NEVER 删除看似无用的条件分支，先确认是否受 Flag 控制 |
| **依赖 wrapper** | go.mod / package.json 中存在内部镜像包覆盖标准库（非官方域名的同名包） | → 架构 / 约束: 写入 wrapper 与标准库的行为差异；每个差异点必须有可操作的规则（如"Where() 返回新实例，必须 `db = db.Where(...)`"），不能只写"行为不同" |

#### D. 质量门禁（来自 Phase 0 + Phase 1）

| 检查项 | 触发条件 | 动作 |
|--------|---------|------|
| hooks 实际状态 | hooks 已安装但未配置(空壳) | → 验证: 注明"实际不生效" |
| 测试框架 | 无测试文件(SIGNAL: HAS_TESTS=false) | → 验证: 注明"无自动化测试" |
| Prettier/格式化 | 无 Prettier/EditorConfig | → 代码风格: 注明格式化工具状况 |
| 测试约定 | 测试文件位置、命名后缀、mock 策略 | → 验证 / 代码风格: 新测试放哪、怎么命名、怎么 mock |

#### E. 安全红线（自动注入）

| 检查项 | 触发条件 | 动作 |
|--------|---------|------|
| 环境变量文件 | 存在 `.env*` 文件 | → 约束: NEVER 修改/提交 |
| 凭据文件 | upload 脚本含 OSS/AWS key、credentials 文件等 | → 约束: NEVER 修改 |
| 敏感路径 | SSH 密钥引用等 | → 约束: NEVER 访问 |
| 日志脱敏 | `mask`, `redact`, `sanitize`, logger 黑名单 | → 约束: NEVER 在日志中打印含 password/token/PII 的完整对象 |
| XSS/注入防御 | `v-html`, `dangerouslySetInnerHTML`, `queryRaw` | → 约束: NEVER 将未清洗的用户输入渲染为 HTML 或拼入查询 |

#### F. 前瞻性规范

在上述检查之外，主动识别并写入：

**风格收敛**：当新旧写法共存时，选定新代码方向（不确定时询问用户）。
**质量补位**：当质量链路有缺口时，在 Verification 中补充应检查项。
**约定显式化**：将团队隐含约定提升为明确规则。

**每条前瞻性规范必须满足**：
1. 有代码库证据支撑（不是凭空建议最佳实践）
2. Claude 不看规范很可能会选错方向
3. 不与团队现有习惯冲突

#### G. 本地开发环境

| 检查项 | 触发条件 | 动作 |
|--------|---------|------|
| 域名映射 | devServer `allowedHosts`、README 提及 `/etc/hosts` | → Commands: 写入正确的访问 URL，注明 NEVER 直接用 localhost |
| HTTPS 要求 | 本地证书文件、devServer `https: true` | → Commands: 写入 HTTPS 启动命令和证书安装步骤 |
| 种子数据 | `seed.ts`、`fixtures/`、`db:seed` 命令 | → Commands: 首次运行前必须执行的初始化命令 |
| Git LFS | `.gitattributes` 含 `filter=lfs` | → 约束: 大文件禁止直接 commit |
| 触控交互 | `FastClick`、`@touchstart`、`-webkit-touch-callout` | → 代码风格: 事件绑定方式和长按菜单抑制规则 |

### Phase 4：生成 CLAUDE.md

**目标行数**：
- 轻量项目（个人/早期）：40-80 行
- 标准项目：80-150 行
- 复杂项目（团队/monorepo）：150-300 行，超出部分建议拆到 `.claude/rules/`

**固定结构（5 个模块）**：

```markdown
# 项目
[一句话描述] + [核心技术栈列表]

# 命令
[build/test/lint/format/dev 的精确命令，每条一行]
[注明单测 vs 全量测试的运行方式]

# 代码风格
[仅列出偏离默认或 Claude 会猜错的风格规则]
[每条附因果："使用 X，因为 Y"]

# 验证
[提交前必须通过的检查清单]
[引用已有的 pre-commit hooks 而非重复]

# 约束
[NEVER/ALWAYS 标记的红线]
[安全相关：.env 文件、凭据、敏感路径]
```

**可选模块**（仅在适用时添加）：

```markdown
# 代码地图
[5-7 行核心目录，每行 = 目录路径 + 一句话职责说明]
[只写架构节点，不写文件级细节——Claude 可以自己 ls/read]
[复杂子模块指向子目录 CLAUDE.md 或文档，不在此处展开]

# Git 约定
[一句话写明规范名称（如"使用 Conventional Commits"），不展开 type 列表——Claude 已知标准规范]
[仅写偏离标准的部分（如自定义 type、特殊 scope 约定、分支命名规则）]

# 架构
[仅对复杂项目：关键机制、数据流、隐式约束]
[用 @path/to/doc.md 引用而非内联]

# 新功能清单
[从 git 历史和目录结构逆向推导的新增功能标准步骤]
[列出：① 必须创建的文件及其位置 ② 必须修改的文件及修改内容 ③ 注册/关联步骤]
[按功能类型分类（如：新增页面 vs 新增 API vs 新增 i18n 模块）]

# 反模式
[项目特有的"禁区"列表——Claude 按常理会做、但本项目禁止的操作]
[每条格式：NEVER X，因为 Y（附上下文）]
[来源：功能开关保护的代码、双写迁移中的遗留逻辑、框架特化的限制、安全合规要求等]
```

**「新功能清单」模块的生成方法**：
1. 读取 Phase 0 的 `NEW FEATURE PATTERNS`（热点目录 + 代表性提交 hash）
2. 用 `git show --stat <hash>` 查看 2-3 个代表性提交的完整文件变更范围（新增 + 修改）
3. 识别共性模式：每次新增功能都涉及哪些目录/文件的创建和修改
4. 提炼为可复用的 checklist，每一步标注 `[new]`（新建文件）/ `[modify]`（改现有文件）
5. 按功能粒度分类（如 Web 项目：新增页面 vs 新增 API；后端项目：新增接口 vs 新增模型）—— 分类方式根据项目技术栈自适应，不硬编码

## 生成规则

### 写入什么

- CI 里跑的命令（用户可能不记得完整命令）
- 项目特有的"暗知识"（如 "dev server 需要先启动 Redis"）
- 偏离社区默认的选择（如 "用 Vitest 不用 Jest，因为项目用 Vite"）
- 已有 AI 配置中的有效规则（迁移而非忽略）
- 安全红线（.env、凭据相关）
- **前瞻性规范**：新旧写法共存时，明确"新代码用 X"；质量门禁缺失时，补充应检查项；隐含约定（提交语言、主分支名、平台）显式化

### 不写什么

- 语言标准规范（Claude 已知 PEP8、Go 标准格式等）
- 框架官方推荐做法（除非项目明确违反）
- 从 tsconfig.json / eslintrc 可直接读取的规则
- 文件级目录树（Claude 可以自己 `ls`，Code Map 只写 5-7 个架构节点）
- 子目录逐个展开（用渐进式披露：复杂子模块放子目录 CLAUDE.md）
- 泛泛而谈的"写好代码"式口号
- **人类历史提交的非正式 git 格式**：不要把旧仓库里人类写的"feat: xxx"变体、自定义 type 列表、或随意格式迁移进 CLAUDE.md；AI 提交应始终使用 Conventional Commits，语言跟随项目（中文 description 时写入语言约定，格式本身不重复说明）

### 去重逻辑

- pre-commit hooks 已覆盖的检查 → 不重复写入 Verification
- .editorconfig 已定义的格式 → 不重复写入 Code Style
- CI workflow 已跑的步骤 → 引用而非复述

### 安全条目自动注入

检测到以下文件时自动添加对应约束：
- `.env` / `.env.local` → `NEVER 读取、修改或提交 .env 文件`
- SSH 密钥目录引用 → `NEVER 访问 ~/.ssh/`
- 凭据文件 → `NEVER 提交含凭据的文件`

## Monorepo 处理

检测到 monorepo 信号时：

1. 根目录 `CLAUDE.md` 只写全局规则（技术栈概述、全局命令、通用约束）
2. 建议为每个 workspace/package 创建子目录 `CLAUDE.md`
3. 提示用户可使用 `.claude/rules/` 按路径加载规则：

```yaml
---
paths:
  - "packages/frontend/**"
---
# 前端专用规则
```

### Phase 5：验证（生成后必做）

生成 CLAUDE.md 后，**在展示给用户之前**，逐条执行以下验证：

1. **命令有效性**：Commands 中列出的每条命令，在 `package.json` scripts（或 `Makefile`、`Cargo.toml` 等）中是否真实存在
2. **路径存在性**：引用的文件路径（如 `src/http/index.js`、`src/store/mutation-types.js`）是否实际存在
3. **SIGNAL 覆盖率**：回溯 Phase 0 输出的每条 `SIGNAL:`，确认标注"必须写入"的已体现在 CLAUDE.md 中
4. **Phase 3.5 清单覆盖率**：回溯 Phase 3.5 标注"✅ 写入"的每一项，确认已写入
5. **各节无矛盾**：Constraints 与 Code Style 之间、Commands 与 Verification 之间不自相矛盾
6. **无二段式结构**：生成的 CLAUDE.md 不应存在 `---` 分隔的追加块；所有内容已归并到对应的结构化节

发现问题则先修正再展示。

## 输出

生成完成后：
1. 展示完整的 CLAUDE.md 内容供用户审阅
2. 列出"检测到但未写入的信息"及省略理由
3. 如果建议拆分 `.claude/rules/`，给出具体文件结构
4. 用户确认后写入文件
