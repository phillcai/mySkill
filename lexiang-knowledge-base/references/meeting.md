# lx meeting - connector.meeting

腾讯会议

## 命令概览

| 命令 | 描述 |
|------|------|
| `lx meeting describe-record` | Call lexiang.api.connector.TxMeetingService.DescribeTxMeetingRecord |
| `lx meeting import-record` | 导入腾讯会议录制请求，需要提供parent_entry_id，如果用户提供的是知识链接，需要解析出parent_entry_id
start_time和e... |
| `lx meeting list-records` | 待废弃，使用更通用的 SearchTxMeetingRecords |
| `lx meeting reload-record` | 重新导入腾讯会议录制记录 |
| `lx meeting search-records` | 根据腾讯会议号搜索单个会议录制记录，用于用户手动导入腾讯会议记录 如果用户输入的是腾讯会议的接入链接，需要先解析出腾讯会议号 |

## 命令详情

### `lx meeting describe-record`

Call lexiang.api.connector.TxMeetingService.DescribeTxMeetingRecord

**MCP Tool**: `tx_meeting_describe_tx_meeting_record`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--file-id` | string | 否 | 文件ID |
| `--record-id` | string | 否 | 录制ID |

**示例**:

```bash
lx meeting describe-record
```

---

### `lx meeting import-record`

导入腾讯会议录制请求，需要提供parent_entry_id，如果用户提供的是知识链接，需要解析出parent_entry_id
start_time和end_time可以适当地比 TxMeetingRecord 中得到的 start_time 和 end_time 提前或延后一些，以确保录制内容的完整性


**MCP Tool**: `tx_meeting_import_tx_meeting_record`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--start-time` | string | 否 | 开始时间，可以适当地比 TxMeetingRecord 中得到的 start_time 早一些 |
| `--parent-entry-id` | string | 否 | 节点ID |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--record-file-id` | string | 否 | 腾讯会议录制文件ID |
| `--end-time` | string | 否 | 结束时间，可以适当地比 TxMeetingRecord 中得到的 end_time 晚一些 |

**示例**:

```bash
lx meeting import-record
```

---

### `lx meeting list-records`

待废弃，使用更通用的 SearchTxMeetingRecords

**MCP Tool**: `tx_meeting_list_tx_meeting_records`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--start-time` | string | 否 | - |
| `--end-time` | string | 否 | - |
| `--meeting-code` | string | 否 | 会议号 |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--page-token` | string | 否 | 分页token |
| `--limit` | number | 否 | 限制每页的数量 |

**示例**:

```bash
lx meeting list-records
```

---

### `lx meeting reload-record`

重新导入腾讯会议录制记录

**MCP Tool**: `tx_meeting_reload_tx_meeting_record`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--entry-id` | string | 否 | 节点ID |
| `--record-id` | string | 否 | 腾讯会议录制文件ID |
| `--file-id` | string | 否 | 文件ID |

**示例**:

```bash
lx meeting reload-record
```

---

### `lx meeting search-records`

根据腾讯会议号搜索单个会议录制记录，用于用户手动导入腾讯会议记录 如果用户输入的是腾讯会议的接入链接，需要先解析出腾讯会议号

**MCP Tool**: `tx_meeting_search_tx_meeting_records`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--start-time` | string | 否 | 开始时间 |
| `--limit` | number | 否 | 限制每页的数量 |
| `--page-token` | string | 否 | 分页token |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--meeting-code` | string | 否 | 会议号 |
| `--end-time` | string | 否 | 结束时间 |

**示例**:

```bash
lx meeting search-records
```

---

## 典型工作流

### 使用 meeting namespace

```bash
# 查看 meeting 命令帮助
lx meeting --help
```
