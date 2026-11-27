# lx block - knowledge.block

在线文档接口

## 命令概览

| 命令 | 描述 |
|------|------|
| `lx block apply-attachment-upload` | 申请块附件上传凭证 返回上传会话ID和预签名上传地址，用于在 CreateBlockDescendant 时通过 session_id 字段自动创建文件记... |
| `lx block convert-content-to` | 将 HTML 或 Markdown 内容转换为块结构 纯转换接口，不创建任何页面或块，仅返回与 CreateBlockDescendant 兼容的块结构 ... |
| `lx block create-descendant` | 在指定块下创建子孙节点 支持批量创建多级嵌套的子块结构，可指定插入位置 注意：当内容较大时（如长文档或大量块），建议分批调用此接口进行插入 |
| `lx block delete` | 删除指定的块 删除块时会同时删除其所有子孙节点 |
| `lx block delete-children` | 批量删除指定块的直接子块 仅删除指定的子块列表，不影响其他子块 |
| `lx block describe` | 获取指定块的详细信息 返回块的基本信息和内容，不包含嵌套的子块结构 |
| `lx block fetch` | 获取 entry_type=page 的页面正文。创建 page entry 后写入正文或更新 page 正文时，优先使用 block_fetch_pag... |
| `lx block list-children` | 列出指定块的子节点 支持递归获取所有子孙节点，或仅获取直接子节点 |
| `lx block move` | 批量移动块到新位置 将多个块移动到同一个父节点下，支持在同一父节点内调整顺序，或移动到不同的父节点 注意： - 所有块只能移动到同一个目标父节点，不支持分... |
| `lx block update-block` | 更新指定块的内容或样式 支持更新文本内容、文本样式、任务状态、表格行列等多种更新操作 注意：结构/容器类块不支持直接文本更新，请更新承载内容的子块 |
| `lx block update-blocks` | 批量更新多个块 支持在单次请求中对多个块执行不同类型的更新操作，每个块的更新操作相互独立 注意：每个块在单次请求中只能执行一种更新操作，如需同时更新文本和... |
| `lx block update` | 按命令式协议更新页面内容。

工具选择：
- 创建或更新 entry_type=page 的页面正文时，优先使用 block_fetch_page + b... |
| `lx block lexiang-fetch` | 按资源类型读取单个乐享资源。
resource=entry：id 填 entry_id，返回知识条目详情(不含正文)。
resource=space：id... |
| `lx block lexiang-search` | 搜索乐享资源。
query 填关键词。
type=doc 返回知识条目结果。
type=space 返回知识库结果。
type=team 返回团队结果。
... |
| `lx block smartsheet-create` | 通过 SQL DDL CREATE TABLE 创建智能表格 schema。 |
| `lx block smartsheet-fetch` | 获取智能表格 schema、视图与摘要。不返回行数据，行数据通过 smartsheet_list_records 获取。 |
| `lx block smartsheet-list` | 列出条目关联的智能表格摘要。 |
| `lx block smartsheet-list-records` | 列出记录 分页获取智能表格中的记录，支持按视图筛选 |
| `lx block smartsheet-update-records` | 批量部分更新记录，仅更新指定字段，单次最多 50 条 |
| `lx block smartsheet-update-schema` | 通过完整 ALTER TABLE SQL DDL 修改智能表格 schema，可提交多条 ALTER TABLE 语句。 |
| `lx block smartsheet-update-view` | 更新视图 |

## 命令详情

### `lx block apply-attachment-upload`

申请块附件上传凭证 返回上传会话ID和预签名上传地址，用于在 CreateBlockDescendant 时通过 session_id 字段自动创建文件记录 典型用法： 1. 调用本接口获取 session_id 和 upload_url 2. 使用 curl 或 HTTP PUT 将文件上传到 upload_url 示例：curl -X PUT "{upload_url}" --data-binary @/path/to/file 3. 调用 CreateBlockDescendant，在 attachment/image block 的 session_id 字段传入 session_id 注意：暂不支持视频（VOD）上传，video block 请使用 file_id 字段

**MCP Tool**: `block_apply_block_attachment_upload`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--entry-id` | string | 否 | 所属条目的唯一标识 |
| `--name` | string | 否 | 文件名（含扩展名），用于推断 MIME 类型和创建文件记录 |
| `--mime-type` | string | 否 | MIME 类型，不传时由服务端根据文件名推断 |
| `--size` | string | 否 | 文件大小（字节） |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |

**示例**:

```bash
lx block apply-attachment-upload
```

---

### `lx block convert-content-to`

将 HTML 或 Markdown 内容转换为块结构 纯转换接口，不创建任何页面或块，仅返回与 CreateBlockDescendant 兼容的块结构 典型用法：先调用此接口将内容转换为块结构，再将返回的 descendant 传入 CreateBlockDescendant 创建块

**MCP Tool**: `block_convert_content_to_blocks`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--content-type` | string | 否 | 内容类型 支持 "markdown"、"html"、"mind_elixir_json"、"xmind_conte... |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--content` | string | 否 | 要转换的原始内容 直接传入指定 content_type 对应的原文，确保内容符合 JSON 字符串规范即可（大部... |

**示例**:

```bash
lx block convert-content-to
```

---

### `lx block create-descendant`

在指定块下创建子孙节点 支持批量创建多级嵌套的子块结构，可指定插入位置 注意：当内容较大时（如长文档或大量块），建议分批调用此接口进行插入

**MCP Tool**: `block_create_block_descendant`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--children` | array | 否 | 第一级子块的临时 ID 列表 仅需指定直接子块的临时 ID，不需要包含子块的子块 注意：children 中引用的... |
| `--index` | integer | 否 | 子块的插入位置索引 -1: 插入到末尾（默认值） 0: 插入到开头 其他正整数: 插入到指定位置 |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--entry-id` | string | 否 | 所属条目的唯一标识 |
| `--parent-block-id` | string | 否 | 父块的唯一标识，新创建的子孙节点将添加到此块下 为空时默认在 entry 对应 page 下创建 |
| `--descendant` | array | 否 | 要创建的子孙节点列表 使用临时 ID 来描述节点间的父子关系，服务端会返回临时 ID 与实际 ID 的映射关系 |

**示例**:

```bash
lx block create-descendant
```

---

### `lx block delete`

删除指定的块 删除块时会同时删除其所有子孙节点

**MCP Tool**: `block_delete_block`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--entry-id` | string | 否 | 所属条目的唯一标识 |
| `--block-id` | string | 否 | 要删除的块的唯一标识 |

**示例**:

```bash
lx block delete
```

---

### `lx block delete-children`

批量删除指定块的直接子块 仅删除指定的子块列表，不影响其他子块

**MCP Tool**: `block_delete_block_children`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--parent-block-id` | string | 否 | 父级块的唯一标识 为空时默认删除 entry 对应的 page 块的子节点 |
| `--ids` | array | 否 | 要删除的子块 ID 列表，必须是指定父块的直接子块 |
| `--entry-id` | string | 否 | 所属条目的唯一标识 |

**示例**:

```bash
lx block delete-children
```

---

### `lx block describe`

获取指定块的详细信息 返回块的基本信息和内容，不包含嵌套的子块结构

**MCP Tool**: `block_describe_block`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--entry-id` | string | 否 | 所属条目的唯一标识 |
| `--block-id` | string | 否 | 要查询的块的唯一标识 |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |

**示例**:

```bash
lx block describe
```

---

### `lx block fetch`

获取 entry_type=page 的页面正文。创建 page entry 后写入正文或更新 page 正文时，优先使用 block_fetch_page + block_update_page；不要优先使用原子 block 工具或导入/转换逻辑。render_mode=markdown 返回可回写的乐享 block-markdown；render_mode=mdx 返回带 data-id 的结构化 MDX；clean 仅用于阅读。完整 MDX DSL 见 resource: lexiang://docs/block-mdx/v0。

**MCP Tool**: `block_fetch_page`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--include-views` | boolean | 否 | 是否附带视图摘要。 |
| `--entry-id` | string | 否 | 知识条目 ID。 |
| `--render-mode` | string | 否 | 渲染模式，默认 markdown；mdx 输出带 data-id 的结构化组件；clean 仅用于阅读。 |

**示例**:

```bash
lx block fetch
```

---

### `lx block list-children`

列出指定块的子节点 支持递归获取所有子孙节点，或仅获取直接子节点

**MCP Tool**: `block_list_block_children`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--entry-id` | string | 否 | 所属条目的唯一标识 |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--parent-block-id` | string | 否 | 父块的唯一标识 为空时默认查询 entry 对应的 page 块的子节点 |
| `--with-descendants` | boolean | 否 | 是否递归获取所有子孙节点 true: 返回所有子孙节点（多级嵌套） false: 仅返回直接子块（一级子节点） |

**示例**:

```bash
lx block list-children
```

---

### `lx block move`

批量移动块到新位置 将多个块移动到同一个父节点下，支持在同一父节点内调整顺序，或移动到不同的父节点 注意： - 所有块只能移动到同一个目标父节点，不支持分别移动到不同父节点 - 目标父节点不能是叶子节点类型（不支持 children 的块类型），包括： h1, h2, h3, h4, h5（标题块）、code（代码块）、image（图片块）、 attachment（附件块）、video（视频块）、divider（分割线）、 mermaid（Mermaid图表块）、plantuml（PlantUML图表块）

**MCP Tool**: `block_move_blocks`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--after` | string | 否 | 插入位置，移动到此块之后 为空时默认移动到父节点的子节点开头 |
| `--entry-id` | string | 否 | 所属条目的唯一标识，所有待移动的块必须属于此条目 |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--block-ids` | array | 否 | 要移动的块 ID 列表，按顺序移动到目标位置 单次请求最多移动 20 个块 |
| `--parent-block-id` | string | 否 | 目标父节点块 ID，所有块将移动到此父节点下 |

**示例**:

```bash
lx block move
```

---

### `lx block update-block`

更新指定块的内容或样式 支持更新文本内容、文本样式、任务状态、表格行列等多种更新操作 注意：结构/容器类块不支持直接文本更新，请更新承载内容的子块

**MCP Tool**: `block_update_block`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--insert-table-column` | string | 否 | - |
| `--insert-table-row` | string | 否 | - |
| `--delete-table-columns` | string | 否 | - |
| `--update-text` | string | 否 | - |
| `--update-task` | string | 否 | - |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--delete-table-rows` | string | 否 | - |
| `--update-text-elements` | string | 否 | - |
| `--block-id` | string | 否 | 要更新的块的唯一标识 |
| `--update-text-style` | string | 否 | - |
| `--entry-id` | string | 否 | 所属条目的唯一标识 |

**示例**:

```bash
lx block update-block
```

---

### `lx block update-blocks`

批量更新多个块 支持在单次请求中对多个块执行不同类型的更新操作，每个块的更新操作相互独立 注意：每个块在单次请求中只能执行一种更新操作，如需同时更新文本和样式请使用 UpdateText

**MCP Tool**: `block_update_blocks`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--updates` | object | 否 | 块更新操作映射，Key 为 BlockID，Value 为对应的更新操作 单次请求最多更新 20 个块 |
| `--entry-id` | string | 否 | 所属条目的唯一标识，所有待更新的块必须属于此条目 |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |

**示例**:

```bash
lx block update-blocks
```

---

### `lx block update`

按命令式协议更新页面内容。

工具选择：
- 创建或更新 entry_type=page 的页面正文时，优先使用 block_fetch_page + block_update_page。
- 不要优先使用原子 block 工具编辑 page 正文，除非调用方明确需要低层 block 级能力。
- 不要走导入/转换逻辑处理普通 page 正文更新；导入仅用于外部文件或格式转换场景。
- 结构化编辑优先 fetch render_mode=mdx，再 update content_format=mdx；完整 MDX DSL 见 resource: lexiang://docs/block-mdx/v0。

支持命令：
- replace_content：使用 new_str 替换整页内容，适合大范围重写。
- update_content：在当前页面中执行搜索替换，通过 content_updates 传入 old_str / new_str 对。支持多条替换；删除内容时将 new_str 设为空。
- delete_blocks：通过 block_ids 显式删除现有 block。
- replace_blocks：通过 block_replacements 按 block_id 替换 MDX block 片段；需要 content_format=mdx。

限制与约束：
- 修改页面前应先调用 block_fetch_page。文本替换使用 render_mode=markdown；结构化编辑使用 render_mode=mdx。
- content_format 默认为 markdown；MDX 输入必须使用双引号字符串属性，已有 block 使用 data-id 标识。
- update_content 的每条 old_str 必须精确来自 block_fetch_page 输出，不依赖相似匹配或重排推断。
- 大范围删除时，将 block_fetch_page 输出中的连续块片段原样作为 old_str，并将 new_str 设为空；代码块、XML block、转义字符必须保留 fetch 输出形态。
- 更简单的删除优先使用 delete_blocks，不需要构造空字符串替换。
- 插入或追加内容通过把 old_str 替换为“old_str + 新内容”完成。
- replace_content 或 delete_blocks 删除 child page / database / smartsheet 时需要 allow_deleting_content=true。
- dry_run=true 只执行解析、匹配和删除保护校验，不实际写回。
- 输入必须符合 block-markdown 协议；普通空行会被 stripped，<empty-block/> 才表示语义空块。
- 基础 HTML 会归一为 block-markdown 后解析和匹配：支持 p、h1-h5、blockquote、ul/ol/li、
pre/code、hr 以及 strong/em/u/del/code/a/br 等常见标签；完整 HTML 导入仍应使用导入链路。
- Markdown 表格支持 GFM pipe table；表格前后建议保留空行。结构不安全的 table / columns 输入会被拒绝，避免静默丢内容。
- mindmap 使用 fenced code：```mindmap 承载 MindElixirData JSON，
  最小结构为 {"nodeData":{"id":"root","topic":"中心主题","children":[]}}。
- ```xmind_content_json 和 ```xmind_content_xml 仅作为 XMind 导入格式，写入时会归一为 ```mindmap。
- 常见但不可写回的 Markdown 扩展会安全降级：未知 HTML block、Markdown 图片、front matter、脚注定义等不会转成乐享专有 block；已上传媒体请使用带 file-id 的对应 XML block。

**MCP Tool**: `block_update_page`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--new-str` | string | 否 | replace_content 时表示整页目标内容。mindmap 使用 fenced code：mindmap ... |
| `--block-ids` | array | 否 | delete_blocks 时要删除的现有 block ID 列表。 |
| `--command` | string | 是 | 更新命令。支持 replace_content、update_content、delete_blocks、repl... |
| `--allow-deleting-content` | boolean | 否 | 是否允许 replace_content 删除子页面、数据库或智能表格。 |
| `--block-replacements` | array | 否 | replace_blocks 时的 block ID 与 MDX 片段替换列表。 |
| `--dry-run` | boolean | 否 | 只执行解析、匹配和删除保护校验，不实际写回。 |
| `--content-format` | string | 否 | 输入内容格式，默认 markdown；mdx 使用双引号字符串属性和 data-id。 |
| `--entry-id` | string | 否 | 知识条目 ID。 |
| `--content-updates` | array | 否 | update_content 时的搜索替换操作列表。每项包含 old_str、new_str 和 replace_... |

**示例**:

```bash
lx block update --command <COMMAND>
```

---

### `lx block lexiang-fetch`

按资源类型读取单个乐享资源。
resource=entry：id 填 entry_id，返回知识条目详情(不含正文)。
resource=space：id 填 space_id，返回知识库详情。
resource=team：id 填 team_id，返回团队详情。
resource=file：id 填 file_id，返回文件详情。
resource=block：id 填 block_id，同时传 entry_id，返回块详情。
resource=smartsheet：id 填 smartsheet_id，同时传 entry_id，返回智能表格结构。
resource=record：id 填 record_id，同时传 entry_id 和 smartsheet_id，返回记录详情。

**MCP Tool**: `lexiang_fetch`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--id` | string | 是 | 目标资源 ID。含义由 resource 决定；entry/space/team/file/block/smart... |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--entry-id` | string | 否 | resource 为 block、smartsheet、record 时必填。 |
| `--smartsheet-id` | string | 否 | resource 为 record 时必填。 |
| `--resource` | string | 是 | 资源类型。 |

**示例**:

```bash
lx block lexiang-fetch --resource <RESOURCE> --id <ID>
```

---

### `lx block lexiang-search`

搜索乐享资源。
query 填关键词。
type=doc 返回知识条目结果。
type=space 返回知识库结果。
type=team 返回团队结果。
type=all 返回综合结果。

**MCP Tool**: `lexiang_search`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--query` | string | 是 | 搜索关键词。 |
| `--type` | string | 否 | 搜索结果类型，默认 all。 |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |

**示例**:

```bash
lx block lexiang-search --query <QUERY>
```

---

### `lx block smartsheet-create`

通过 SQL DDL CREATE TABLE 创建智能表格 schema。

**MCP Tool**: `smartsheet_create`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--title` | string | 否 | 智能表格标题。 |
| `--target-type` | string | 否 | 创建目标类型：kb_entry 创建独立智能表格条目，block 创建页面内嵌智能表格；为空时沿用已有 entry... |
| `--schema` | string | 是 | CREATE TABLE DDL schema。 |
| `--index` | string | 否 | target_type=block 时的插入位置，-1 表示末尾。 |
| `--parent-entry-id` | string | 否 | target_type=kb_entry 时的父级条目 ID。 |
| `--parent-block-id` | string | 否 | target_type=block 时的父块 ID，留空则插入页面根部。 |
| `--entry-id` | string | 否 | 已有智能表格条目 ID，或 target_type=block 时所在页面条目 ID。 |

**示例**:

```bash
lx block smartsheet-create --schema <SCHEMA>
```

---

### `lx block smartsheet-fetch`

获取智能表格 schema、视图与摘要。不返回行数据，行数据通过 smartsheet_list_records 获取。

**MCP Tool**: `smartsheet_fetch`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--smartsheet-id` | string | 是 | 智能表格 ID。 |
| `--entry-id` | string | 是 | 页面或知识条目 ID。 |

**示例**:

```bash
lx block smartsheet-fetch --entry-id <ENTRY_ID> --smartsheet-id <SMARTSHEET_ID>
```

---

### `lx block smartsheet-list`

列出条目关联的智能表格摘要。

**MCP Tool**: `smartsheet_list`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--entry-id` | string | 是 | 页面或知识条目 ID。 |

**示例**:

```bash
lx block smartsheet-list --entry-id <ENTRY_ID>
```

---

### `lx block smartsheet-list-records`

列出记录 分页获取智能表格中的记录，支持按视图筛选

**MCP Tool**: `smartsheet_list_records`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--page-token` | string | 否 | 分页标识 |
| `--smartsheet-id` | string | 否 | 智能表格 ID，通过 ListSmartsheets 接口获取 |
| `--field-ids` | array | 否 | 指定返回哪些字段的值（可选） 为空时返回所有字段，指定后仅返回列出的字段，可减少响应体大小 |
| `--entry-id` | string | 否 | 所属条目的唯一标识 |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--page-size` | number | 否 | 分页大小，默认 50，最大 200 |
| `--view-id` | string | 否 | 视图 ID（可选，指定后按该视图的筛选和排序返回记录） |

**示例**:

```bash
lx block smartsheet-list-records
```

---

### `lx block smartsheet-update-records`

批量部分更新记录，仅更新指定字段，单次最多 50 条

**MCP Tool**: `smartsheet_update_records`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--entry-id` | string | 否 | 所属条目的唯一标识 |
| `--records` | array | 否 | 要更新的记录列表 每条记录必须指定 record_id，fields 中仅包含需要更新的字段（部分更新） 单次请求... |
| `--smartsheet-id` | string | 否 | 智能表格 ID，通过 ListSmartsheets 接口获取 |

**示例**:

```bash
lx block smartsheet-update-records
```

---

### `lx block smartsheet-update-schema`

通过完整 ALTER TABLE SQL DDL 修改智能表格 schema，可提交多条 ALTER TABLE 语句。

**MCP Tool**: `smartsheet_update_schema`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--entry-id` | string | 是 | 页面或知识条目 ID。 |
| `--smartsheet-id` | string | 是 | 智能表格 ID。 |
| `--statements` | string | 是 | 完整 ALTER TABLE DDL 语句，可用分号提交多条 ALTER TABLE。 |

**示例**:

```bash
lx block smartsheet-update-schema --entry-id <ENTRY_ID> --smartsheet-id <SMARTSHEET_ID> --statements <STATEMENTS>
```

---

### `lx block smartsheet-update-view`

更新视图

**MCP Tool**: `smartsheet_update_view`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--entry-id` | string | 否 | 所属条目的唯一标识 |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--smartsheet-id` | string | 否 | 智能表格 ID，通过 ListSmartsheets 接口获取 |
| `--view-id` | string | 否 | 要更新的视图 ID |
| `--view` | string | 否 | - |

**示例**:

```bash
lx block smartsheet-update-view
```

---

## 典型工作流

### 操作文档块（原子命令）

> **推荐优先使用高级命令**（见下方），原子命令适合精细控制单个块。

原子命令由 MCP schema 动态生成，参见上方「命令详情」。

---

## 高级命令参考

| 命令 | 描述 | 必填参数 | 可选参数 |
|------|------|----------|----------|
| `lx block ls` | List children of a block (static wrapper) | - | `--block-id`, `--entry-id`, `--recursive` |
| `lx block get` | Get block details (static wrapper) | `--block-id` | `--entry-id`, `--format` |
| `lx block create` | Create descendant blocks (supports MDX auto-conversion) | `--block-id` | `--descendant`, `--content`, `--file`, `--content-type`, `--after-block-id`, `--children` |
| `lx block update-block` | Update a block (supports MDX auto-conversion) | `--block-id` | `--text`, `--descendant`, `--content`, `--file`, `--content-type` |
| `lx block delete` | Delete a block and its descendants | `--block-id` | - |
| `lx block move` | Move blocks to a new parent position | `--block-ids`, `--parent-block-id` | `--after-block-id` |
| `lx block find` | Search blocks by text, heading, or type | `--query` | `--mode`, `--block-id`, `--entry-id`, `--limit` |
| `lx block convert` | Convert between MDX and Block JSON (local) | - | `--content`, `--file`, `--from`, `--to` |
| `lx block export` | Export block tree as MDX or JSON | `--block-id` | `--format` |
| `lx block import` | Import MDX/Markdown into block tree (with chunking) | `--block-id`, `--file` | `--entry-id`, `--chunk-size` |
| `lx block table-get` | Get table as structured view | `--block-id` | `--format` |
| `lx block table-set` | Set a cell value in a table | `--block-id`, `--row`, `--col`, `--text` | - |
| `lx block table-add-row` | Append a row to a table | `--block-id`, `--values` | - |
| `lx block table-del-row` | Delete a row from a table | `--block-id`, `--row` | - |
| `lx block replace-section` | Replace content under a heading | `--block-id`, `--heading` | `--content`, `--file` |
| `lx block insert-after` | Insert content after a block | `--block-id` | `--content`, `--file` |
| `lx block append` | Append content to a parent block | `--block-id` | `--content`, `--file` |
| `lx block tree` | Display block tree structure | `--block-id` | `--recursive` |


# 高级 Block 命令

> **推荐优先使用高级命令**，原子命令适合精细控制单个块。
> 高级命令封装多步 MCP 调用，自动处理块树遍历、内容转换等复杂逻辑。

## 表格操作

```bash
# 读取表格结构
lx block table-get --block-id <TABLE_ID> --format table|json|csv|markdown

# 修改单元格 (row/col 从0开始，不含表头)
lx block table-set --block-id <TABLE_ID> --row 1 --col 2 --text "新值"

# 追加一行
lx block table-add-row --block-id <TABLE_ID> --values "值1,值2,值3"

# 删除一行
lx block table-del-row --block-id <TABLE_ID> --row 1
```

## 文档编辑

```bash
# 替换标题下的段落内容（保留标题，替换正文）
lx block replace-section --block-id <ROOT_ID> --heading "## API" \
  --content "新的段落内容" --file ./new-section.md

# 在指定块后插入内容
lx block insert-after --block-id <ID> --content "插入的 markdown"

# 在父块末尾追加内容
lx block append --block-id <PARENT_ID> --file ./append.md
```

## 内容导入导出

```bash
# 导出为 markdown
lx block export --block-id <ROOT_ID> --format markdown|json

# 显示块树结构
lx block tree --block-id <ROOT_ID> [--recursive]

# 导入 markdown 文件（自动分批）
lx block import --block-id <PARENT_ID> --file ./doc.md --chunk-size 20
```

## 完整工作流示例

### 修改表格单元格

```bash
# Step 1: 先查看表格当前状态
lx block table-get --block-id tbl_xxx --format table

# Step 2: 定位要修改的行和列后，直接修改
lx block table-set --block-id tbl_xxx --row 2 --col 1 --text "修正后的值"

# Step 3: 验证结果
lx block table-get --block-id tbl_xxx --format json
```

### 替换文档中的某个章节

```bash
# Step 1: 查看文档树结构，找到目标章节
lx block tree --block-id root_xxx --recursive

# Step 2: 用高级命令一键替换（内部自动处理删除旧内容+转换+插入）
lx block replace-section --block-id root_xxx --heading "## API 参考" \
  --file ./updated-api.md
```

## 注意事项

- 高级命令与原子命令共存于 `lx block` 命名空间
- 高级命令（table-get、replace-section 等）优先匹配
- 未匹配到高级命令时，自动回退到动态生成的原子命令
