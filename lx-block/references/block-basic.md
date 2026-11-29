# block basic — 原子 Block 操作

> **前置条件：** 先阅读 [`../SKILL.md`](../SKILL.md) 了解 block 操作的整体决策树。
> **优先使用 [高级命令](block-advanced.md)**。仅在需要精确控制单个块（如修改特定块的样式、移动块位置、操作非标准块类型）时才使用原子操作。

直接操作知识库页面中的文档块（block）：查询、创建、更新、删除、移动。每个命令对应一个 MCP Tool 原子操作。

## 使用场景

### 查看页面块结构

```bash
lx block ls --entry-id entry_xxx --recursive
lx block get --entry-id entry_xxx --block-id blk_xxx
lx block find --entry-id entry_xxx --query "项目进展"
```

### 转换内容与插入块

转换可在本地执行。创建时也可以直接传入 Markdown 或 MDX 文件，由 CLI 自动转换。

```bash
lx block convert --file content.md --from mdx --to blocks
lx block create --block-id parent_xxx --file content.md
```

### 更新、移动与删除

```bash
lx block update-block --block-id blk_xxx --text "新内容"
lx block move --block-ids blk_xxx --parent-block-id new_parent_xxx
lx block delete --block-id blk_xxx
```

修改前先用 `lx block ls --entry-id entry_xxx --recursive` 核对块所属页面。移动目标需要是可容纳子块的父块，删除会同时移除该块的子孙块。内容较大时分批创建。

批量更新可用 `lx block update-blocks`，需要携带 `--entry-id` 和 `--updates`，单次最多更新 20 个块。用 `lx block update-blocks --help` 查看参数。

## 参考

- [lx-block](../SKILL.md)
- [高级命令](block-advanced.md)
