# lx ppt - ai.ppt

PPT服务相关接口

## 命令概览

| 命令 | 描述 |
|------|------|
| `lx ppt generate` | 创建 PPT 生成任务，返回任务 ID
参数:
- planning: 生成 PPT 的规划，比如：页数、标题、风格等
- context: 生成 PPT... |
| `lx ppt get-task` | 查询 PPT 生成任务执行结果，预估需要 10 - 30 分钟，建议至少每分钟轮询一次
参数:
- id: 任务唯一标识，由 GeneratePPT 返回... |

## 命令详情

### `lx ppt generate`

创建 PPT 生成任务，返回任务 ID
参数:
- planning: 生成 PPT 的规划，比如：页数、标题、风格等
- context: 生成 PPT 所需的参考内容。仅当未执行过 deep_research 或其 report_url 为空时传入
- deep_research_report_url: 深度研究报告的 COS URL
- use_template: PPT 模板类型，如 tencent_cloud_template 或 default
返回:
- id: 任务唯一标识
- status: 任务状态
- message: 状态进度消息


**MCP Tool**: `generate_ppt`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `--use-template` | string | 否 | PPT 模板类型，如 tencent_cloud_template 或 default |
| `--planning` | string | 否 | 生成 PPT 的规划，比如：页数、标题、风格等 |
| `--deep-research-report-url` | string | 否 | 深度研究报告的 COS URL |
| `--context` | string | 否 | 生成 PPT 所需的参考内容。仅当未执行过 deep_research 或其 report_url 为空时传入 |
| `---mcp-fields` | string | 否 | 
Optional. Comma-separated or JSON array of field paths t... |

**示例**:

```bash
lx ppt generate
```

---

### `lx ppt get-task`

查询 PPT 生成任务执行结果，预估需要 10 - 30 分钟，建议至少每分钟轮询一次
参数:
- id: 任务唯一标识，由 GeneratePPT 返回
返回:
- id: PPT 唯一标识
- status: 任务状态
- message: 状态进度消息
- result: 包含 title(标题)、preview_url(预览地址)、outline(大纲)、instruction(指导)、created_at(创建时间)


**MCP Tool**: `get_ppt_task`

**参数**:

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `---mcp-fields` | string | 否 | 
Optional. Comma-separated or JSON array of field paths t... |
| `--id` | string | 否 | 任务唯一标识，由 GeneratePPT 返回 |

**示例**:

```bash
lx ppt get-task
```

---

## 典型工作流

### 使用 ppt namespace

```bash
# 查看 ppt 命令帮助
lx ppt --help
```
