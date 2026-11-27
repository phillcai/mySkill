---
name: continuous-learning
description: 从 Claude Code 会话中自动提取可复用模式，并保存为可学习技能供日后使用。
---

# 持续学习技能

在每次会话结束时自动评估 Claude Code 会话，提取可复用的模式并保存为可学习技能。

## 工作原理

本技能在每次会话结束时作为 **Stop 钩子** 运行：

1. **会话评估**：检查会话是否包含足够多的消息（默认：10 条以上）
2. **模式识别**：从会话中识别可提取的模式
3. **技能提取**：将有用模式保存到 `~/.claude/skills/learned/`

## 配置

编辑 `config.json` 进行自定义：

```json
{
  "min_session_length": 10,
  "extraction_threshold": "medium",
  "auto_approve": false,
  "learned_skills_path": "~/.claude/skills/learned/",
  "patterns_to_detect": [
    "error_resolution",
    "user_corrections",
    "workarounds",
    "debugging_techniques",
    "project_specific"
  ],
  "ignore_patterns": [
    "simple_typos",
    "one_time_fixes",
    "external_api_issues"
  ]
}
```

## 模式类型

| 模式 | 说明 |
|---------|-------------|
| `error_resolution` | 特定错误的解决方式 |
| `user_corrections` | 来自用户修正的模式 |
| `workarounds` | 框架/库怪问题的解决方案 |
| `debugging_techniques` | 有效的调试方法 |
| `project_specific` | 项目特有的约定 |

## 钩子设置

在 `~/.claude/settings.json` 中添加：

```json
{
  "hooks": {
    "Stop": [{
      "matcher": "*",
      "hooks": [{
        "type": "command",
        "command": "~/.claude/skills/continuous-learning/evaluate-session.sh"
      }]
    }]
  }
}
```

## 为何使用 Stop 钩子？

- **轻量**：仅在会话结束时运行一次
- **非阻塞**：不会为每条消息增加延迟
- **完整上下文**：可访问完整会话记录

## 相关

- [长篇指南](https://x.com/affaanmustafa/status/2014040193557471352) - 关于持续学习的章节
- `/learn` 命令 - 在会话中途手动提取模式
