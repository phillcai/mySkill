# lx contact - contact

contact

## 命令概览

| 命令 | 描述 |
|------|------|
| `lx contact search-staff` | MCP 搜索员工信息的工具， 如果企业没有开启通讯录可见，则接口会报错 |
| `lx contact whoami` | MCP 获取当前员工的身份信息的工具 |

## 命令详情

### `lx contact search-staff`

MCP 搜索员工信息的工具， 如果企业没有开启通讯录可见，则接口会报错

**MCP Tool**: `search_staff`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--fuzzy-search` | boolean | 否 | 是否开启模糊搜索，按照 name/english_name/corp_staff_id 三个字段进行模糊匹配 如果... |
| `--staff-id` | string | 否 | 员工ID，支持乐享的员工ID和企业员工ID两种形式 |

**示例**:

```bash
lx contact search-staff
```

---

### `lx contact whoami`

MCP 获取当前员工的身份信息的工具

**MCP Tool**: `whoami`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |

**示例**:

```bash
lx contact whoami
```

---

## 典型工作流

### 使用 contact namespace

```bash
# 查看 contact 命令帮助
lx contact --help
```
