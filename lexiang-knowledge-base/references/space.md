# lx space - knowledge.space

知识库接口

## 命令概览

| 命令 | 描述 |
|------|------|
| `lx space mine` | 获取个人知识库（如果不存在则自动创建）。返回个人知识库信息，关键返回字段: space（知识库对象）、task_id（异步创建时的任务ID）、is_cre... |
| `lx space describe` | 获取知识库详情。space_id 为知识库ID，返回知识库基本信息。关键返回字段: root_entry_id（根节点ID，用于 ListChildren... |
| `lx space recent` | 获取用户最近访问的知识库列表 |
| `lx space list` | 获取团队下的知识库列表。team_id 为必填参数（需先通过 ListTeams 获取团队ID），可选 permission 参数过滤有特定权限的知识库。... |

## 命令详情

### `lx space mine`

获取个人知识库（如果不存在则自动创建）。返回个人知识库信息，关键返回字段: space（知识库对象）、task_id（异步创建时的任务ID）、is_creating（是否正在创建中）。如果返回 task_id，可通过 DescribePersonalSpaceTask 查询创建进度

**MCP Tool**: `space_describe_personal_space`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--is-async` | boolean | 否 | 是否异步创建（true=异步创建返回task_id, false=同步创建直接返回space）默认true |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |

**示例**:

```bash
lx space mine
```

---

### `lx space describe`

获取知识库详情。space_id 为知识库ID，返回知识库基本信息。关键返回字段: root_entry_id（根节点ID，用于 ListChildren 获取一级目录）、team_id（所属团队）、name（知识库名称）。知识库访问链接: {domain}/spaces/{space_id}

**MCP Tool**: `space_describe_space`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--space-id` | string | 否 | 知识库ID |
| `--with-team` | boolean | 否 | 是否返回团队信息 |
| `--with-config` | boolean | 否 | 是否返回配置信息 |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--entry-id` | string | 否 | 知识库内容 ID，如果对当前内容有权限，则可以返回空间信息 |

**示例**:

```bash
lx space describe
```

---

### `lx space recent`

获取用户最近访问的知识库列表

**MCP Tool**: `space_list_recently_spaces`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--permission` | string | 否 | 权限,根据权限过滤 |
| `--include` | string | 否 | 包含的额外信息，如 team, favorite |
| `--page-token` | string | 否 | 分页 token |
| `--limit` | number | 否 | 限制每页的数量 |

**示例**:

```bash
lx space recent
```

---

### `lx space list`

获取团队下的知识库列表。team_id 为必填参数（需先通过 ListTeams 获取团队ID），可选 permission 参数过滤有特定权限的知识库。返回 spaces 数组，每个包含 id、name、root_entry_id 等字段

**MCP Tool**: `space_list_spaces`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--limit` | number | 否 | 限制每页的数量 |
| `--team-id` | string | 否 | TeamID 团队ID |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--permission` | string | 否 | 权限,根据权限过滤 |
| `--sort-by` | string | 否 | 排序条件，如 -created_at,comment_count |
| `--page-token` | string | 否 | 分页 token |

**示例**:

```bash
lx space list
```

---

## 典型工作流

### 操作知识库

```bash
# 获取团队下的知识库列表
lx space list --team-id <TEAM_ID>

# 获取知识库详情
lx space describe --space-id <SPACE_ID>

# 获取最近访问的知识库
lx space list-recently
```
