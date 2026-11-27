# lx iwiki - connector.iwiki

iwiki

## 命令概览

| 命令 | 描述 |
|------|------|
| `lx iwiki import-doc` | 把 https://iwiki.woa.com/pages/viewpage.action?pageId= 导入到云知/乐享知识库 如果导入报没有授权等错... |

## 命令详情

### `lx iwiki import-doc`

把 https://iwiki.woa.com/pages/viewpage.action?pageId= 导入到云知/乐享知识库 如果导入报没有授权等错误时，需要提示用户在网页中先进行授权

**MCP Tool**: `iwiki_import_iwiki_doc`

**示例**:

```bash
lx iwiki import-doc
```

---

## 典型工作流

### 使用 iwiki namespace

```bash
# 查看 iwiki 命令帮助
lx iwiki --help
```
