# lx CLI Skills

本目录包含 lx CLI 的 AI agent 技能文件，用于指导 agent 如何使用各个 namespace 的命令。

## 概览

- **Namespaces**: 15
- **Total Tools**: 86

## 可用 Namespaces

| Namespace | 描述 | 命令数 | 技能文件 |
|-----------|------|--------|----------|
| `ppt` | PPT服务相关接口 | 2 | [ppt.md](references/ppt.md) |
| `iwiki` | iwiki | 1 | [iwiki.md](references/iwiki.md) |
| `meeting` | 腾讯会议 | 5 | [meeting.md](references/meeting.md) |
| `contact` | contact | 2 | [contact.md](references/contact.md) |
| `block` | 在线文档接口 | 21 | [block.md](references/block.md) |
| `comment` | 知识评论查询接口 | 2 | [comment.md](references/comment.md) |
| `draft` | Markdown草稿接口 | 4 | [draft.md](references/draft.md) |
| `entry` | 知识库工作台服务 | 12 | [entry.md](references/entry.md) |
| `faq` | 知识问答对接口 | 5 | [faq.md](references/faq.md) |
| `file` | 知识导入接口 | 7 | [file.md](references/file.md) |
| `search` | search | 2 | [search.md](references/search.md) |
| `smartsheet` | 智能表格接口 | 14 | [smartsheet.md](references/smartsheet.md) |
| `space` | 知识库接口 | 4 | [space.md](references/space.md) |
| `tag` | 知识标签接口 | 2 | [tag.md](references/tag.md) |
| `team` | 团队接口 | 3 | [team.md](references/team.md) |

## 快速开始

```bash
# 登录
lx login

# 同步最新 schema
lx tools sync

# 查看可用命令
lx tools categories
lx tools list --category team
```

## 如何使用技能文件

AI agent 可以读取这些 skill 文件来学习如何使用 lx CLI。

例如，当用户需要搜索知识库时，agent 可以：
1. 读取 `references/search.md` 了解搜索命令的参数和用法
2. 构建正确的命令执行搜索
3. 解析输出结果
