# lx entry - knowledge.entry

知识库工作台服务

## 命令概览

| 命令 | 描述 |
|------|------|
| `lx entry create` | 创建知识条目，支持创建页面(page)、文件夹(folder)。
- entry_type: 条目类型（必填），目前支持 "page"（页面）或 "fol... |
| `lx entry describe-ai-parse-content` | 获取知识条目的AI可解析内容，返回 HTML、OCR识别文本、markdown 等格式，用于AI理解和处理 |
| `lx entry describe` | 获取知识条目详情。entry_id 为条目ID（可从页面链接 {domain}/pages/{entry_id} 中提取）。
关键字段：entry_typ... |
| `lx entry import-content` | 导入内容创建知识，支持 markdown/html 格式，优先使用在线文档编辑接口。
接口没有长度限制，不要擅自拆分用户的内容。
如果用户强调了使用 bl... |
| `lx entry import-content-to` | 导入内容到已存在的页面，支持 markdown/html 格式，优先使用在线文档编辑接口。
如果用户强调了使用 block tool，不允许使用这个 to... |
| `lx entry list-children` | 获取指定节点的子条目列表。parent_id 为父节点ID，若要获取知识库一级目录，请先调用 DescribeSpace 获取 root_entry_id... |
| `lx entry list-latest-entries` | 获取知识库中最近更新的条目列表。space_id 为知识库ID |
| `lx entry list-parents` | 获取条目的所有父级节点（面包屑路径）。entry_id 为条目ID，返回从根到当前节点的路径 |
| `lx entry list-recently-entries` | 获取最近浏览的条目 |
| `lx entry move` | 移动知识条目到新位置。 |
| `lx entry rename` | 重命名知识条目。entry_id 为条目ID，name 为新名称 |
| `lx entry set-validity` | 设置知识库条目有效期 |

## 命令详情

### `lx entry create`

创建知识条目，支持创建页面(page)、文件夹(folder)。
- entry_type: 条目类型（必填），目前支持 "page"（页面）或 "folder"（文件夹）
- parent_entry_id: 父节点ID，可使用知识库的 root_entry_id 创建一级条目
- name: 条目名称
- after: 位置，创建到指定条目之后，如果为空则移动到第一个位置
返回 entry 对象，其中 entry.id 可用于构建访问链接: {domain}/pages/{entry_id}


**MCP Tool**: `entry_create_entry`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--name` | string | 否 | 名称 |
| `--entry-type` | string | 否 | 节点类型 |
| `--parent-entry-id` | string | 否 | 父级ID |
| `--referenced-entry-id` | string | 否 | 引用目标条目ID（entry_type=reference 时必填） |
| `--after` | string | 否 | 位置，移动到指定条目之后，如果为空则移动到第一个位置 |
| `--extension` | string | 否 | 如果节点类型是文件，需要填写文件类型 |

**示例**:

```bash
lx entry create
```

---

### `lx entry describe-ai-parse-content`

获取知识条目的AI可解析内容，返回 HTML、OCR识别文本、markdown 等格式，用于AI理解和处理

**MCP Tool**: `entry_describe_ai_parse_content`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--entry-id` | string | 否 | - |

**示例**:

```bash
lx entry describe-ai-parse-content
```

---

### `lx entry describe`

获取知识条目详情。entry_id 为条目ID（可从页面链接 {domain}/pages/{entry_id} 中提取）。
关键字段：entry_type（类型：page/folder/file）、target_id（关联资源ID，file 类型时即为 file_id，可用于 apply_upload 更新文件）、name（名称）、space_id（所属知识库）、has_children（是否有子节点）。
条目访问链接：{domain}/pages/{entry_id}


**MCP Tool**: `entry_describe_entry`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--permission` | string | 否 | 需要校验的权限, 预计 2025-07-21 之后开启必填校验 |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--entry-id` | string | 否 | 条目ID |

**示例**:

```bash
lx entry describe
```

---

### `lx entry import-content`

导入内容创建知识，支持 markdown/html 格式，优先使用在线文档编辑接口。
接口没有长度限制，不要擅自拆分用户的内容。
如果用户强调了使用 block tool，不允许使用这个 tool 进行偷懒。
若目标页面已存在，必须优先使用 update_block/update_blocks 或 create_block_descendant 进行局部更新，以保持文档块结构的完整性。批量修改时推荐使用 update_blocks 提高效率。
返回 entry 对象，其中 entry.id 可用于构建访问链接: {domain}/pages/{entry_id}。


**MCP Tool**: `entry_import_content`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--space-id` | string | 否 | 空间ID，如果在根节点插入则需要指定知识库ID |
| `--before` | string | 否 | 在哪个节点之前插入 |
| `--content-type` | string | 否 | 内容类型，默认值 markdown。 兼容值：markdown_base64（历史兼容，不推荐新接入使用）。 |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--content` | string | 否 | 为导入的内容。 直接传入 markdown 或 html 原文即可；必须通过标准 JSON 序列化发送，避免手工拼... |
| `--parent-id` | string | 否 | 父级ID，为空则在知识库根节点下插入 |
| `--name` | string | 否 | 标题 |

**示例**:

```bash
lx entry import-content
```

---

### `lx entry import-content-to`

导入内容到已存在的页面，支持 markdown/html 格式，优先使用在线文档编辑接口。
如果用户强调了使用 block tool，不允许使用这个 tool 进行偷懒。
必须优先使用 update_block/update_blocks 或 create_block_descendant 进行局部更新，以保持文档块结构的完整性。批量修改时推荐使用 update_blocks 提高效率。
force_write=true 时会清空页面原有内容后覆盖写入，force_write=false 时追加到页面末尾或指定位置。
⚠️ after_block_id 只能是页面第一层（根级别）的 block ID，不能是嵌套在其他 block 内部的子 block。


**MCP Tool**: `entry_import_content_to_entry`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--force-write` | boolean | 否 | 是否强制覆盖 |
| `--content` | string | 否 | 为导入的内容。 直接传入 markdown 或 html 原文即可；必须通过标准 JSON 序列化发送，避免手工拼... |
| `--after-block-id` | string | 否 | 插入到哪个块之后 |
| `--content-type` | string | 否 | 内容类型，默认值 markdown。 兼容值：markdown_base64（历史兼容，不推荐新接入使用）。 |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--entry-id` | string | 否 | 条目ID |

**示例**:

```bash
lx entry import-content-to
```

---

### `lx entry list-children`

获取指定节点的子条目列表。parent_id 为父节点ID，若要获取知识库一级目录，请先调用 DescribeSpace 获取 root_entry_id，再传入作为 parent_id。返回 entries 数组，每个条目包含 has_children 字段表示是否有子节点，entry_type 区分类型(page/folder/file)

**MCP Tool**: `entry_list_children`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--limit` | number | 否 | 限制每页的数量 |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--page-token` | string | 否 | 分页 token |
| `--sort-by` | string | 否 | 排序条件，如 -created_at,-edited_at,sort_id |
| `--parent-id` | string | 否 | 父节点ID |

**示例**:

```bash
lx entry list-children
```

---

### `lx entry list-latest-entries`

获取知识库中最近更新的条目列表。space_id 为知识库ID

**MCP Tool**: `entry_list_latest_entries`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--limit` | number | 否 | 限制每页的数量 |
| `--page-token` | string | 否 | 分页 token |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--space-id` | string | 否 | 知识库ID |

**示例**:

```bash
lx entry list-latest-entries
```

---

### `lx entry list-parents`

获取条目的所有父级节点（面包屑路径）。entry_id 为条目ID，返回从根到当前节点的路径

**MCP Tool**: `entry_list_parents`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--entry-id` | string | 否 | 条目ID |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |

**示例**:

```bash
lx entry list-parents
```

---

### `lx entry list-recently-entries`

获取最近浏览的条目

**MCP Tool**: `entry_list_recently_entries`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--with-team` | boolean | 否 | 查询team |
| `--include` | string | 否 | 包含的额外信息，如 favorite、space、team |
| `--filters` | object | 否 | 搜索和筛选 |
| `--limit` | number | 否 | 限制每页的数量 |
| `--page-token` | string | 否 | 分页 token |
| `--space-id` | string | 否 | 知识库ID |

**示例**:

```bash
lx entry list-recently-entries
```

---

### `lx entry move`

移动知识条目到新位置。

**MCP Tool**: `entry_move_entry`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--entry-id` | string | 否 | 条目ID |
| `--parent-id` | string | 否 | 父级ID |
| `--after` | string | 否 | 位置，移动到指定条目之后，如果为空则移动到第一个位置 |
| `--before` | string | 否 | 位置，移动到指定条目之前，如果为空则移动到最后一个位置 |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |

**示例**:

```bash
lx entry move
```

---

### `lx entry rename`

重命名知识条目。entry_id 为条目ID，name 为新名称

**MCP Tool**: `entry_rename_entry`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--entry-id` | string | 否 | 条目ID |
| `--name` | string | 否 | 名称 |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |

**示例**:

```bash
lx entry rename
```

---

### `lx entry set-validity`

设置知识库条目有效期

**MCP Tool**: `entry_set_entry_validity`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--expired-at` | string | 否 | 失效时间 |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--validity-type` | string | 否 | 有效期类型：time_range-时间区间有效，permanent-长期有效，force_expired-强制失效... |
| `--entry-id` | string | 否 | 条目ID |

**示例**:

```bash
lx entry set-validity
```

---

## 典型工作流

### 操作知识条目

```bash
# 获取条目详情
lx entry describe --entry-id <ENTRY_ID>

# 创建新条目
lx entry create --parent-entry-id <PARENT_ID> --name "新文档" --entry-type page

# 获取条目的子节点
lx entry list-children --parent-id <ENTRY_ID>
```
