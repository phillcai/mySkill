# user_feedback — 用户反馈表

> 库名：`smart_cooker_sg` | SQL 引用：4 个文件 | 使用频率：中
>
> **底层明细数据，未经审计，仅供参考。**

本文档覆盖两张表：`user_feedback_record`（反馈记录）和 `user_feedback_detail`（反馈内容明细）。

## 表关系

```
user_feedback_record (反馈记录 — 触发&发送维度)
  ↕ user_id + feedback_type 关联
user_feedback_detail (反馈内容 — 用户回复维度)
```

- `user_feedback_record`：记录反馈任务的触发和发送，一条记录对应一次 Push 发送
- `user_feedback_detail`：记录用户是否填写了问卷及具体内容

## user_feedback_record 字段

| 字段名 | 类型 | 说明 | 分析用途 |
|--------|------|------|---------|
| id | bigint | PRI | - |
| user_id | bigint | 用户 id | 用户维度分析 |
| feedback_type | int | 反馈类型（见枚举） | 分类统计 |
| event_time | timestamp | 事件埋点时间 | 触发时间 |
| send_time | timestamp | 发送 Push 时间 | Push 发送分析 |
| callback_time | timestamp | 用户反馈时间 | 响应时长分析 |
| status | int | 状态 | - |
| create_time | timestamp | 创建时间 | - |
| update_time | timestamp | 更新时间 | - |

## user_feedback_detail 字段

| 字段名 | 类型 | 说明 | 分析用途 |
|--------|------|------|---------|
| id | bigint | PRI | - |
| user_id | bigint | 用户 id | 用户维度分析 |
| feedback_type | int | 反馈类型（见枚举） | 分类统计 |
| content | varchar(8000) | 反馈内容（JSON 数组格式） | 文本分析 |
| callback_time | timestamp | 回复时间 | 填写时间 |
| status | int | 0:未评论 1:已评论 | 填写率统计 |
| create_time | timestamp | 创建时间 | 时间维度 |
| update_time | timestamp | 更新时间 | - |

## feedback_type 枚举

| 值 | 含义 |
|----|------|
| 1 | 用户没点击商品 |
| 2 | 没点击 Add to Cart |
| 3 | 没点击 Place Order |
| 4 | 用户取餐 |
| 5 | 没使用积分 |

## 核心用途

1. **问卷填写率统计**：`user_feedback_detail` 按 `feedback_type` 分组，统计 `LENGTH(content) > 0` 的比例
2. **用户行为漏斗痛点**：根据 `feedback_type` 分析用户在哪个环节流失（商品曝光→加车→下单）
3. **反馈内容分析**：`content` 字段为 JSON 数组，需解析后统计高频选项

## content 字段解析

`content` 存储格式为 JSON 数组字符串，如 `["选项A","选项B"]`。提取方法：

```sql
REPLACE(
  SUBSTRING_INDEX(SUBSTRING_INDEX(content, '[', -1), ']', 1),
  '"', ''
) AS feedback_content
```

## few-shot SQL

### 1. 问卷填写明细（按反馈类型和日期）

```sql
SELECT
  DATE(callback_time) AS dt,
  CASE feedback_type
    WHEN 1 THEN '用户没点击商品'
    WHEN 2 THEN '没点击Add to Cart'
    WHEN 3 THEN '没点击Place Order'
    WHEN 4 THEN '用户取餐'
    WHEN 5 THEN '没使用积分'
  END AS feedback_type_name,
  user_id,
  callback_time,
  REPLACE(
    SUBSTRING_INDEX(SUBSTRING_INDEX(content, '[', -1), ']', 1),
    '"', ''
  ) AS feedback_content
FROM smart_cooker_sg.user_feedback_detail
WHERE DATE(callback_time) >= '{开始日期}'
  AND DATE(callback_time) <= '{结束日期}'
ORDER BY callback_time DESC
LIMIT 500;
```

### 2. 每日填写率趋势（按反馈类型）

```sql
SELECT
  DATE(create_time) AS dt,
  feedback_type,
  COUNT(*) AS total_cnt,
  SUM(CASE WHEN LENGTH(content) > 0 THEN 1 ELSE 0 END) AS filled_cnt,
  ROUND(
    SUM(CASE WHEN LENGTH(content) > 0 THEN 1 ELSE 0 END) / COUNT(*) * 100,
    2
  ) AS fill_rate_pct
FROM smart_cooker_sg.user_feedback_detail
WHERE DATE(create_time) >= '{开始日期}'
  AND DATE(create_time) <= '{结束日期}'
GROUP BY DATE(create_time), feedback_type
ORDER BY dt, feedback_type;
```

### 3. 反馈内容 Top 选项统计

```sql
SELECT
  feedback_type,
  REPLACE(
    SUBSTRING_INDEX(SUBSTRING_INDEX(content, '[', -1), ']', 1),
    '"', ''
  ) AS feedback_content,
  COUNT(*) AS cnt
FROM smart_cooker_sg.user_feedback_detail
WHERE DATE(callback_time) >= '{开始日期}'
  AND LENGTH(content) > 0
GROUP BY feedback_type, feedback_content
ORDER BY feedback_type, cnt DESC
LIMIT 100;
```

## 查询注意事项

1. `user_feedback_detail` 是主要分析表，`user_feedback_record` 仅在需要 Push 发送维度时使用
2. `content` 为 JSON 数组字符串，MySQL 原生 JSON 函数或字符串截取都可解析
3. `callback_time` 可能为空（用户收到 Push 但未填写），统计填写率时以 `LENGTH(content) > 0` 为准
4. 数据量较小，通常不需要额外加 LIMIT
