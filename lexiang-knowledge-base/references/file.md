# lx file - knowledge.file

知识导入接口

## 命令概览

| 命令 | 描述 |
|------|------|
| `lx file apply-upload` | 【上传文件第1步】申请文件上传凭证。返回 session_id 和上传地址。支持新建文件和更新已有文件两种场景。

⚠️ 完整上传流程（3步，缺一不可）：... |
| `lx file commit-upload` | 【上传文件第3步】确认文件上传完成。

⚠️ 前置条件：必须先完成第1步(apply_upload)和第2步(HTTP PUT上传文件内容到upload_... |
| `lx file create-hyperlink` | 导入外部链接（如微信公众号文章）到知识库。url 为文章链接，space_id 为目标知识库，parent_entry_id 为父节点 |
| `lx file describe` | 获取文件详情。file_id 为文件ID，返回文件元信息 |
| `lx file download` | 获取文件下载地址。file_id 为文件ID，返回临时下载URL |
| `lx file list-revisions` | 获取文件的历史版本列表。file_id 为文件ID，支持分页 |
| `lx file revert` | 恢复文件到指定历史版本。file_id 为文件ID，revision_id 为要恢复到的目标版本ID |

## 命令详情

### `lx file apply-upload`

【上传文件第1步】申请文件上传凭证。返回 session_id 和上传地址。支持新建文件和更新已有文件两种场景。

⚠️ 完整上传流程（3步，缺一不可）：
1. 调用 apply_upload 获取 session.upload_url
2. 【必须】使用 HTTP PUT 请求将文件内容上传到 session.upload_url（非 MCP 调用）
3. 调用 commit_upload 确认上传完成

📋 重要参数说明（新建 vs 更新）：

**场景1：新建文件**
- file_id: 留空（不传）
- parent_entry_id: 填写父节点的 entry_id（文件将创建在这个父节点下）

**场景2：更新已有文件（重新上传）**
- file_id: 【必填】要更新的文件ID，可通过 describe_entry 获取条目详情，返回的 target_id 即为 file_id
- parent_entry_id: 【必填】填写当前文件条目自己的 entry_id（不是父节点！）

**通用参数：**
- upload_type: 固定为 PRE_SIGNED_URL


**MCP Tool**: `file_apply_upload`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--file-id` | string | 否 | 文件ID，如果是新文件则为空, 如果是更新文件则为文件ID |
| `--parent-entry-id` | string | 否 | 节点ID |
| `--extension` | string | 否 | 知识条目语义扩展，用于区分 application/zip 的普通压缩包与 HTML bundle。 示例：htm... |
| `--size` | string | 否 | 文件大小 |
| `--upload-type` | string | 否 | 上传类型，指定为 PRE_SIGNED_URL(2) 时返回预签名上传 URL，用于 MCP 客户端等场景 |
| `--name` | string | 否 | 文件名 |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--batch-size` | number | 否 | 批量上传大小 |
| `--mime-type` | string | 否 | 文件类型 |
| `--upload-source` | string | 否 | 上传来源 文件上传 / 文件夹上传 |
| `--block-id` | string | 否 | 附件块ID 标识附件对应的块 |

**示例**:

```bash
lx file apply-upload
```

---

### `lx file commit-upload`

【上传文件第3步】确认文件上传完成。

⚠️ 前置条件：必须先完成第1步(apply_upload)和第2步(HTTP PUT上传文件内容到upload_url)

参数说明:
- session_id: ApplyUpload 返回的会话ID

完成后文件条目才会正式创建。返回 entry 对象，其中 entry.id 可用于构建访问链接: {domain}/pages/{entry_id}


**MCP Tool**: `file_commit_upload`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--session-id` | string | 否 | 上传ID |

**示例**:

```bash
lx file commit-upload
```

---

### `lx file create-hyperlink`

导入外部链接（如微信公众号文章）到知识库。url 为文章链接，space_id 为目标知识库，parent_entry_id 为父节点

**MCP Tool**: `file_create_hyperlink`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--url` | string | 否 | 链接地址 |
| `--name` | string | 否 | 名称 |
| `--parent-entry-id` | string | 否 | 节点ID |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |

**示例**:

```bash
lx file create-hyperlink
```

---

### `lx file describe`

获取文件详情。file_id 为文件ID，返回文件元信息

**MCP Tool**: `file_describe_file`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--file-id` | string | 否 | 文件ID |

**示例**:

```bash
lx file describe
```

---

### `lx file download`

获取文件下载地址。file_id 为文件ID，返回临时下载URL

**MCP Tool**: `file_download_file`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--file-id` | string | 否 | 文件ID |
| `--expire-seconds` | number | 否 | 过期时间，单位秒 |
| `--revision-id` | string | 否 | 文件版本ID |

**示例**:

```bash
lx file download
```

---

### `lx file list-revisions`

获取文件的历史版本列表。file_id 为文件ID，支持分页

**MCP Tool**: `file_list_revisions`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--file-id` | string | 否 | 文件ID |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--limit` | number | 否 | 分页大小 |
| `--page-token` | string | 否 | 分页Token |

**示例**:

```bash
lx file list-revisions
```

---

### `lx file revert`

恢复文件到指定历史版本。file_id 为文件ID，revision_id 为要恢复到的目标版本ID

**MCP Tool**: `file_revert_file`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--file-id` | string | 否 | 文件ID |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--revision-id` | string | 否 | 文件版本ID |
| `--approval-status` | number | 否 | 审批状态 |

**示例**:

```bash
lx file revert
```

---

## 典型工作流

### 文件操作

```bash
# 获取文件详情
lx file describe --file-id <FILE_ID>

# 下载文件
lx file download --file-id <FILE_ID>

# 上传文件（需要多步骤）
# 1. 申请上传
lx file apply-upload --parent-entry-id <PARENT_ID> --file-name "example.pdf"
# 2. 使用返回的 upload_url 上传文件
# 3. 确认上传
lx file commit-upload --session-id <SESSION_ID>
```
