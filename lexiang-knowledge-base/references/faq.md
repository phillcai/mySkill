# lx faq - knowledge.faq

知识问答对接口

## 命令概览

| 命令 | 描述 |
|------|------|
| `lx faq create` | 创建问答对。
⚠️ entry_id 必须是 entry_type 为 "faq" 的条目ID，不能使用 page/folder/file 等其他类型的条... |
| `lx faq delete` | 删除问答对。faq_id 为问答对ID |
| `lx faq describe` | 获取问答对详情。faq_id 为问答对ID，返回问答对内容及人员信息 |
| `lx faq list` | 获取条目下的问答对列表。 |
| `lx faq update` | 更新问答对。faq_id 为问答对ID，需传入完整的 question、answer，可选更新 similar_questions 和 answer_su... |

## 命令详情

### `lx faq create`

创建问答对。
⚠️ entry_id 必须是 entry_type 为 "faq" 的条目ID，不能使用 page/folder/file 等其他类型的条目。
获取 faq 类型条目的方式：
  1. 调用 entry_list_children 获取子条目列表，从返回结果中筛选 entry_type == "faq" 的条目
  2. 或调用 entry_create_entry 并指定 entry_type 为 "faq" 创建新的问答条目
参数说明：entry_id（faq条目ID，必填）、question（问题，最长500字，必填）、answer（答案，必填）、similar_questions（相似问题列表，最多10个，可选）、answer_summary（答案摘要，可选）


**MCP Tool**: `faq_create_faq`

**示例**:

```bash
lx faq create
```

---

### `lx faq delete`

删除问答对。faq_id 为问答对ID

**MCP Tool**: `faq_delete_faq`

**示例**:

```bash
lx faq delete
```

---

### `lx faq describe`

获取问答对详情。faq_id 为问答对ID，返回问答对内容及人员信息

**MCP Tool**: `faq_describe_faq`

**示例**:

```bash
lx faq describe
```

---

### `lx faq list`

获取条目下的问答对列表。
⚠️ entry_id 必须是 entry_type 为 "faq" 的条目ID。
entry_id 为条目ID，支持分页。


**MCP Tool**: `faq_list_faqs`

**示例**:

```bash
lx faq list
```

---

### `lx faq update`

更新问答对。faq_id 为问答对ID，需传入完整的 question、answer，可选更新 similar_questions 和 answer_summary

**MCP Tool**: `faq_update_faq`

**示例**:

```bash
lx faq update
```

---

## 典型工作流

### 使用 faq namespace

```bash
# 查看 faq 命令帮助
lx faq --help
```
