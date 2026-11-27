# lx comment - knowledge.comment

知识评论查询接口

## 命令概览

| 命令 | 描述 |
|------|------|
| `lx comment describe` | 获取知识评论详情
- target_type: 评论类型,目前支持 "kb_entry" (页面)
- target_id: 页面id
返回comment... |
| `lx comment list` | 获取知识评论列表 |

## 命令详情

### `lx comment describe`

获取知识评论详情
- target_type: 评论类型,目前支持 "kb_entry" (页面)
- target_id: 页面id
返回comment列表，content不是普通的HTML，注意解析


**MCP Tool**: `comment_describe_comment`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--comment-id` | string | 否 | 评论ID |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |

**示例**:

```bash
lx comment describe
```

---

### `lx comment list`

获取知识评论列表
- target_type: 评论类型,目前支持 "kb_entry" (页面)
- target_id: 页面id


**MCP Tool**: `comment_list_comments`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--page-token` | string | 否 | 分页token |
| `--limit` | number | 否 | 限制每页的数量 |
| `--target-type` | string | 否 | 目标类型 |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--comment-ids` | string | 否 | 通过id查询 逗号分隔 |
| `--sort-by` | string | 否 | 排序条件，如 -created_at,comment_count |
| `--target-id` | string | 否 | 目标ID |

**示例**:

```bash
lx comment list
```

---

## 典型工作流

### 使用 comment namespace

```bash
# 查看 comment 命令帮助
lx comment --help
```
