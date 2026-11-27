# lx draft - knowledge.draft

Markdown草稿接口

## 命令概览

| 命令 | 描述 |
|------|------|
| `lx draft delete-markdown` | 删除 Markdown 草稿，放弃未发布的修改。entry_id 为条目ID |
| `lx draft describe-markdown` | 获取 Markdown 草稿。entry_id 为条目ID，返回草稿内容和版本信息（为空表示无草稿） |
| `lx draft publish-markdown` | 发布 Markdown 草稿为正式版本。entry_id 为条目ID，revision_id 为版本ID，可选传入 content 覆盖草稿内容，forc... |
| `lx draft save-markdown` | 保存 Markdown 草稿（创建或更新）。entry_id 为条目ID，revision_id 为当前版本ID，content 为草稿内容，seq 为版... |

## 命令详情

### `lx draft delete-markdown`

删除 Markdown 草稿，放弃未发布的修改。entry_id 为条目ID

**MCP Tool**: `draft_delete_markdown_draft`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--entry-id` | string | 否 | 条目ID |

**示例**:

```bash
lx draft delete-markdown
```

---

### `lx draft describe-markdown`

获取 Markdown 草稿。entry_id 为条目ID，返回草稿内容和版本信息（为空表示无草稿）

**MCP Tool**: `draft_describe_markdown_draft`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--entry-id` | string | 否 | 条目ID |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |

**示例**:

```bash
lx draft describe-markdown
```

---

### `lx draft publish-markdown`

发布 Markdown 草稿为正式版本。entry_id 为条目ID，revision_id 为版本ID，可选传入 content 覆盖草稿内容，force_publish=true 可跳过版本冲突检测

**MCP Tool**: `draft_publish_markdown_draft`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--force-publish` | boolean | 否 | 强制发布，跳过版本检测 |
| `--entry-id` | string | 否 | 条目ID |
| `--revision-id` | string | 否 | 版本ID |
| `--content` | string | 否 | 发布的内容（若不为空则使用此内容，否则使用草稿中保存的内容） |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |

**示例**:

```bash
lx draft publish-markdown
```

---

### `lx draft save-markdown`

保存 Markdown 草稿（创建或更新）。entry_id 为条目ID，revision_id 为当前版本ID，content 为草稿内容，seq 为版本序列号用于乐观锁校验（首次创建传 0，更新时传当前 seq）

**MCP Tool**: `draft_save_markdown_draft`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--content` | string | 否 | 草稿内容 |
| `--entry-id` | string | 否 | 条目ID |
| `--revision-id` | string | 否 | 版本ID |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--seq` | string | 否 | 版本序列号，用于乐观锁校验（创建时传 0，更新时传当前 seq） |

**示例**:

```bash
lx draft save-markdown
```

---

## 典型工作流

### 使用 draft namespace

```bash
# 查看 draft 命令帮助
lx draft --help
```
