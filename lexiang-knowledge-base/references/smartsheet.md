# lx smartsheet - knowledge.smartsheet

智能表格接口

## 命令概览

| 命令 | 描述 |
|------|------|
| `lx smartsheet create-field` | 创建字段 在智能表格中新增一列，需指定字段类型和配置 |
| `lx smartsheet create-records` | 批量创建记录，单次最多 50 条。fields 中 key 为 field_id，value 为对应类型的 CellValue |
| `lx smartsheet create-view` | 创建视图 |
| `lx smartsheet delete-field` | 删除字段 删除智能表格中的一列定义 |
| `lx smartsheet delete-records` | 批量删除记录，单次最多 50 条 |
| `lx smartsheet delete-view` | 删除视图 |
| `lx smartsheet describe-record` | 获取单条记录 |
| `lx smartsheet list-fields` | 列出智能表格所有字段 返回字段定义列表，包含字段类型配置和选项信息 |
| `lx smartsheet list-records` | 列出记录 分页获取智能表格中的记录，支持按视图筛选 |
| `lx smartsheet list` | 列出条目下的所有智能表格。只需 entry_id 即可获取 smartsheet_id，后续操作均需 smartsheet_id |
| `lx smartsheet list-views` | 列出视图 |
| `lx smartsheet update-field` | 更新字段 修改字段名称或类型配置（如选项列表、日期格式等） |
| `lx smartsheet update-records` | 批量部分更新记录，仅更新指定字段，单次最多 50 条 |
| `lx smartsheet update-view` | 更新视图 |

## 命令详情

### `lx smartsheet create-field`

创建字段 在智能表格中新增一列，需指定字段类型和配置

**MCP Tool**: `smartsheet_create_field`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--entry-id` | string | 否 | 所属条目的唯一标识 |
| `--field` | string | 否 | - |
| `--smartsheet-id` | string | 否 | 智能表格 ID，通过 ListSmartsheets 接口获取 |

**示例**:

```bash
lx smartsheet create-field
```

---

### `lx smartsheet create-records`

批量创建记录，单次最多 50 条。fields 中 key 为 field_id，value 为对应类型的 CellValue

**MCP Tool**: `smartsheet_create_records`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--records` | array | 否 | 要创建的记录列表（record_id 留空，由服务端生成） 每条记录的 fields 中 key 为 field_... |
| `--entry-id` | string | 否 | 所属条目的唯一标识 |
| `--smartsheet-id` | string | 否 | 智能表格 ID，通过 ListSmartsheets 接口获取 |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |

**示例**:

```bash
lx smartsheet create-records
```

---

### `lx smartsheet create-view`

创建视图

**MCP Tool**: `smartsheet_create_view`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--smartsheet-id` | string | 否 | 智能表格 ID，通过 ListSmartsheets 接口获取 |
| `--view` | string | 否 | - |
| `--entry-id` | string | 否 | 所属条目的唯一标识 |

**示例**:

```bash
lx smartsheet create-view
```

---

### `lx smartsheet delete-field`

删除字段 删除智能表格中的一列定义

**MCP Tool**: `smartsheet_delete_field`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--field-id` | string | 否 | 要删除的字段 ID |
| `--smartsheet-id` | string | 否 | 智能表格 ID，通过 ListSmartsheets 接口获取 |
| `--entry-id` | string | 否 | 所属条目的唯一标识 |

**示例**:

```bash
lx smartsheet delete-field
```

---

### `lx smartsheet delete-records`

批量删除记录，单次最多 50 条

**MCP Tool**: `smartsheet_delete_records`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--smartsheet-id` | string | 否 | 智能表格 ID，通过 ListSmartsheets 接口获取 |
| `--entry-id` | string | 否 | 所属条目的唯一标识 |
| `--record-ids` | array | 否 | 要删除的记录 ID 列表 单次请求最多删除 50 条 |

**示例**:

```bash
lx smartsheet delete-records
```

---

### `lx smartsheet delete-view`

删除视图

**MCP Tool**: `smartsheet_delete_view`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--smartsheet-id` | string | 否 | 智能表格 ID，通过 ListSmartsheets 接口获取 |
| `--view-id` | string | 否 | 要删除的视图 ID |
| `--entry-id` | string | 否 | 所属条目的唯一标识 |

**示例**:

```bash
lx smartsheet delete-view
```

---

### `lx smartsheet describe-record`

获取单条记录

**MCP Tool**: `smartsheet_describe_record`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--entry-id` | string | 否 | 所属条目的唯一标识 |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--smartsheet-id` | string | 否 | 智能表格 ID，通过 ListSmartsheets 接口获取 |
| `--record-id` | string | 否 | 记录 ID |

**示例**:

```bash
lx smartsheet describe-record
```

---

### `lx smartsheet list-fields`

列出智能表格所有字段 返回字段定义列表，包含字段类型配置和选项信息

**MCP Tool**: `smartsheet_list_fields`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--smartsheet-id` | string | 否 | 智能表格 ID，通过 ListSmartsheets 接口获取 |
| `--entry-id` | string | 否 | 所属条目的唯一标识 |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |

**示例**:

```bash
lx smartsheet list-fields
```

---

### `lx smartsheet list-records`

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
lx smartsheet list-records
```

---

### `lx smartsheet list`

列出条目下的所有智能表格。只需 entry_id 即可获取 smartsheet_id，后续操作均需 smartsheet_id

**MCP Tool**: `smartsheet_list_smartsheets`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--entry-id` | string | 否 | 条目唯一标识 |

**示例**:

```bash
lx smartsheet list
```

---

### `lx smartsheet list-views`

列出视图

**MCP Tool**: `smartsheet_list_views`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--entry-id` | string | 否 | 所属条目的唯一标识 |
| `--smartsheet-id` | string | 否 | 智能表格 ID，通过 ListSmartsheets 接口获取 |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |

**示例**:

```bash
lx smartsheet list-views
```

---

### `lx smartsheet update-field`

更新字段 修改字段名称或类型配置（如选项列表、日期格式等）

**MCP Tool**: `smartsheet_update_field`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--field-id` | string | 否 | 要更新的字段 ID |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--entry-id` | string | 否 | 所属条目的唯一标识 |
| `--field` | string | 否 | - |
| `--smartsheet-id` | string | 否 | 智能表格 ID，通过 ListSmartsheets 接口获取 |

**示例**:

```bash
lx smartsheet update-field
```

---

### `lx smartsheet update-records`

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
lx smartsheet update-records
```

---

### `lx smartsheet update-view`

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
lx smartsheet update-view
```

---

## 典型工作流

### 使用 smartsheet namespace

```bash
# 查看 smartsheet 命令帮助
lx smartsheet --help
```
