# lx team - teamspace.team

团队接口

## 命令概览

| 命令 | 描述 |
|------|------|
| `lx team describe` | 获取团队详情。team_id 为团队ID，返回团队基本信息。团队首页链接: {domain}/t/{team_id}/spaces |
| `lx team frequent` | 获取用户常用团队列表。返回 teams 数组，每个包含 id、name 等字段 |
| `lx team list` | 获取当前用户可访问的团队列表。这是获取知识库的第一步，因为知识库(Space)必须属于某个团队(Team)。可选 permission 参数过滤有特定权限... |

## 命令详情

### `lx team describe`

获取团队详情。team_id 为团队ID，返回团队基本信息。团队首页链接: {domain}/t/{team_id}/spaces

**MCP Tool**: `team_describe_team`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--team-id` | string | 否 | 可以支持 team.code 查询 |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |

**示例**:

```bash
lx team describe
```

---

### `lx team frequent`

获取用户常用团队列表。返回 teams 数组，每个包含 id、name 等字段

**MCP Tool**: `team_list_frequent_teams`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--permission` | string | 否 | 权限,根据权限过滤 |
| `--limit` | number | 否 | 限制每页的数量 |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--type` | string | 否 | 类型, personal:拉取个人热门团队列表, company:拉取公司热门团队列表, 默认拉取全部 |
| `--page-token` | string | 否 | 分页 token |

**示例**:

```bash
lx team frequent
```

---

### `lx team list`

获取当前用户可访问的团队列表。这是获取知识库的第一步，因为知识库(Space)必须属于某个团队(Team)。可选 permission 参数过滤有特定权限的团队。返回 teams 数组，每个包含 id、name 等字段

**MCP Tool**: `team_list_teams`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--page-token` | string | 否 | 分页 token |
| `--list-type` | string | 否 | 列表类型 |
| `--permission` | string | 否 | 权限,根据权限过滤 |
| `--limit` | number | 否 | 限制每页的数量 |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--keyword` | string | 否 | 关键词 |

**示例**:

```bash
lx team list
```

---

## 典型工作流

### 列出所有团队

```bash
# 获取用户可访问的团队列表
lx team list

# 获取常用团队
lx team list-frequent
```
