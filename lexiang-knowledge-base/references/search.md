# lx search - knowledge.search

search

## 命令概览

| 命令 | 描述 |
|------|------|
| `lx search kb-embedding` | 对知识进行向量检索，可以用于内容召回场景，如非需要使用向量检索的场景，可以使用普通搜索 |
| `lx search kb` | 知识库搜索。keyword 为关键词，type 支持space/kb_doc/doc/team/all 等类型 |

## 命令详情

### `lx search kb-embedding`

对知识进行向量检索，可以用于内容召回场景，如非需要使用向量检索的场景，可以使用普通搜索

**MCP Tool**: `search_kb_embedding_search`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--limit` | number | 否 | 返回结果数量，即 top_n 的能力，默认 10 |
| `--team-id` | string | 否 | 在指定的团队内搜索 |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--filters` | object | 否 | filters 搜索和筛选 |
| `--space-id` | string | 否 | 在指定的空间内搜索 |
| `--threshold` | number | 否 | 相似度阈值，用于控制向量搜索结果的召回精度。 范围 0-1，值越高匹配度要求越严格。当传入值小于 0.3 时自动使... |

**示例**:

```bash
lx search kb-embedding
```

---

### `lx search kb`

知识库搜索。keyword 为关键词，type 支持space/kb_doc/doc/team/all 等类型

**MCP Tool**: `search_kb_search`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--include-references` | boolean | 否 | 是否包含引用文档 true: 在团队/知识库范围搜索时，展开引用关系返回引用文档 false: 只返回原文，不展开... |
| `--team-id` | string | 否 | k吧id，根据k吧id查询 |
| `--is-at` | boolean | 否 | at文章 |
| `--match` | string | 否 | 匹配 |
| `---mcp-fields` | string | 否 | Optional response field exclusion list. Use a JSON array ... |
| `--space-id` | string | 否 | 空间id，根据空间id查询 |
| `--title-only` | boolean | 否 | 只搜索标题 |
| `--keyword` | string | 否 | 查询 |
| `--sort-by` | string | 否 | 排序: created_at 或者-created_at: 创建时间正序、逆序 edited_at 或者 -edi... |
| `--highlight` | boolean | 否 | 高亮 |
| `--file-type` | string | 否 | 文件类型 |
| `--type` | string | 否 | 类型: entry:所有知识包含文件夹附件; all:所有知识包含知识库; doc:不包含文件夹、附件; spac... |
| `--page-token` | string | 否 | 分页 token |
| `--filters` | string | 否 | - |
| `--limit` | number | 否 | 限制 |
| `--tag-ids` | array | 否 | 标签id |

**示例**:

```bash
lx search kb
```

---

## 典型工作流

### 搜索知识库

```bash
# 全局搜索
lx search kb --keyword "关键词"

# 在指定知识库中搜索
lx search kb --keyword "关键词" --space-id <SPACE_ID>

# 向量检索
lx search embedding --keyword "语义查询"
```
