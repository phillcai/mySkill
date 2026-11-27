# lx tag - knowledge.tag

知识标签接口

## 命令概览

| 命令 | 描述 |
|------|------|
| `lx tag knowledge-list-entry` | 获取知识条目的标签列表。entry_id 为条目ID，返回该条目关联的所有标签 |
| `lx tag knowledge-set-entry` | 设置知识条目的标签。entry_id 为条目ID，add_tags 为要新增的标签名列表，del_tags 为要删除的标签名列表 |

## 命令详情

### `lx tag knowledge-list-entry`

获取知识条目的标签列表。entry_id 为条目ID，返回该条目关联的所有标签

**MCP Tool**: `knowledge_tag_list_entry_tags`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--entry-id` | string | 否 | 文档id |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |

**示例**:

```bash
lx tag knowledge-list-entry
```

---

### `lx tag knowledge-set-entry`

设置知识条目的标签。entry_id 为条目ID，add_tags 为要新增的标签名列表，del_tags 为要删除的标签名列表

**MCP Tool**: `knowledge_tag_set_entry_tags`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--add-tags` | array | 否 | 新增标签 |
| `--del-tags` | array | 否 | 删除标签 |
| `--entry-id` | string | 否 | 文档id |

**示例**:

```bash
lx tag knowledge-set-entry
```

---

## 典型工作流

### 使用 tag namespace

```bash
# 查看 tag 命令帮助
lx tag --help
```
