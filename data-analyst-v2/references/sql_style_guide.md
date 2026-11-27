# SQL 书写规范

> 所有取数 SQL 必须遵守本规范。每次构造 SQL 时自动加载。

## 核心原则：先筛后联

每张表先在子查询/CTE 内完成所有筛选条件，再与其他表关联。禁止在 JOIN 后用 WHERE 混合多表条件。

### 正确写法

```sql
-- 每张表独立筛选，括号起来再关联
SELECT a.*, b.point_name
FROM (
    SELECT point_id, SUM(target_value) AS val
    FROM smart_cooker_ads.ads_business_target
    WHERE dt = '2026-03-15'
      AND country = 'Singapore'
      AND target_name = 'revenue_actual'
    GROUP BY point_id
) a
LEFT JOIN (
    SELECT id, point_name
    FROM smart_cooker_dws.dws_point_wide
    WHERE dt = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
) b ON a.point_id = b.id
ORDER BY a.val DESC;
```

### 错误写法

```sql
-- ❌ 多表条件混在 WHERE 里，可读性差且容易出错
SELECT t.point_id, p.point_name, SUM(t.target_value)
FROM smart_cooker_ads.ads_business_target t
LEFT JOIN smart_cooker_dws.dws_point_wide p
    ON t.point_id = p.id
WHERE t.dt = '2026-03-15'
  AND t.country = 'Singapore'
  AND p.dt = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
GROUP BY t.point_id, p.point_name;
```

## 禁止使用 EXISTS / NOT EXISTS

用 INNER JOIN 或 LEFT JOIN + IS NULL 替代。

### 替代方案

| 原写法 | 替代写法 |
|--------|---------|
| `WHERE EXISTS (SELECT 1 FROM b WHERE b.id = a.id)` | `INNER JOIN (SELECT DISTINCT id FROM b WHERE ...) b ON a.id = b.id` |
| `WHERE NOT EXISTS (SELECT 1 FROM b WHERE b.id = a.id)` | `LEFT JOIN (SELECT DISTINCT id FROM b WHERE ...) b ON a.id = b.id WHERE b.id IS NULL` |

## CTE 使用规范

复杂查询优先用 CTE（WITH 子句）组织，每个 CTE 完成一个独立逻辑：

```sql
WITH
-- 第一步：筛选目标点位
target_points AS (
    SELECT id, point_name
    FROM smart_cooker_dws.dws_point_wide
    WHERE dt = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
      AND chill_spark_device_id > 0
      AND is_monitor = 1
),
-- 第二步：筛选订单数据
filtered_orders AS (
    SELECT point_id, commodity_id, order_no, dish_pay_price
    FROM smart_cooker_dws.dws_order_wide
    WHERE dt >= '2026-03-09' AND dt < '2026-03-16'
      AND country = 'Singapore'
      AND commodity_type != '1'
)
-- 第三步：关联
SELECT
    p.point_name AS 点位名称,
    COUNT(DISTINCT o.order_no) AS 订单数,
    ROUND(SUM(o.dish_pay_price), 2) AS 实付金额
FROM filtered_orders o
INNER JOIN target_points p ON o.point_id = p.id
GROUP BY p.point_name
ORDER BY 实付金额 DESC;
```

## 实体解析（Chill Spark / 特定点位）的标准模式

先用 CTE 解析出 ID 列表，再在后续 CTE 中通过 INNER JOIN 过滤：

```sql
WITH chill_spark_points AS (
    SELECT id, point_name
    FROM smart_cooker_dws.dws_point_wide
    WHERE dt = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
      AND chill_spark_device_id > 0
      AND is_monitor = 1
),
filtered_data AS (
    SELECT ...
    FROM some_table t
    INNER JOIN chill_spark_points cp ON t.point_id = cp.id
    WHERE t.时间条件
      AND t.其他条件
)
SELECT ... FROM filtered_data;
```

当 CTE 子查询导致 Metabase 超时时，可降级为硬编码 `point_id IN (...)` 列表。

## 维表关联规范

维表始终包裹为子查询，明确筛选条件：

```sql
-- 点位维表（快照表，必须取最新 dt）
LEFT JOIN (
    SELECT id, point_name
    FROM smart_cooker_dws.dws_point_wide
    WHERE dt = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
) p ON a.point_id = p.id

-- 商品维表（无 dt 分区）
LEFT JOIN (
    SELECT id, name, commodity_type
    FROM smart_cooker_dws.dws_commodity
) c ON a.commodity_id = c.id
```

## 速查对照

| 场景 | 规范写法 |
|------|---------|
| 单表筛选 + 维表翻译 | 单表 CTE 筛选 → LEFT JOIN 维表子查询 |
| 两表关联分析 | 各自 CTE 筛选 → INNER JOIN |
| 判断存在性 | INNER JOIN（替代 EXISTS） |
| 判断不存在 | LEFT JOIN + IS NULL（替代 NOT EXISTS） |
| 复杂多步计算 | 每步一个 CTE，最后 SELECT 关联 |
| 实体前置解析 | 第一个 CTE 解析 ID → 后续 CTE 用 INNER JOIN 过滤 |
