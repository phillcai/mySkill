---
name: strategic-compact
description: 在逻辑节点建议手动压缩上下文，以在任务各阶段保留上下文，而非依赖任意自动压缩。
---

# Strategic Compact 技能

在工作流中的关键节点建议手动执行 `/compact`，而不是依赖任意的自动压缩。

## 为何要“策略性压缩”？

自动压缩会在任意时点触发：
- 常在任务中途触发，丢失重要上下文
- 不感知逻辑任务边界
- 可能打断复杂的多步操作

在逻辑边界做策略性压缩：
- **探索之后、执行之前** — 压缩调研上下文，保留实现计划
- **完成一个里程碑之后** — 为下一阶段腾出干净起点
- **重大上下文切换之前** — 在进入不同任务前清空探索上下文

## 工作机制

`suggest-compact.sh` 在 PreToolUse（Edit/Write）时运行：

1. **统计工具调用** — 统计当前会话中的工具调用次数
2. **阈值检测** — 在可配置的阈值处建议压缩（默认：50 次调用）
3. **定期提醒** — 超过阈值后每 25 次调用提醒一次

## 钩子配置

在 `~/.claude/settings.json` 中添加：

```json
{
  "hooks": {
    "PreToolUse": [{
      "matcher": "tool == \"Edit\" || tool == \"Write\"",
      "hooks": [{
        "type": "command",
        "command": "~/.claude/skills/strategic-compact/suggest-compact.sh"
      }]
    }]
  }
}
```

## 配置项

环境变量：
- `COMPACT_THRESHOLD` — 首次建议前的工具调用次数（默认：50）

## 最佳实践

1. **规划完成后压缩** — 计划定稿后压缩，以清爽开始执行
2. **排错完成后压缩** — 在继续前清空错误排查相关上下文
3. **实现中途不要压缩** — 保留与当前改动相关的上下文
4. **参考建议再决定** — 钩子只提示“何时”，是否执行由你决定

## 相关链接

- [The Longform Guide](https://x.com/affaanmustafa/status/2014040193557471352) — Token 优化相关章节
- Memory persistence hooks — 用于在压缩后仍保留的状态
