# 维表映射规则

> 当 SQL 的 SELECT/GROUP BY 包含 ID 字段时，自动 LEFT JOIN 维表翻译为可读名称。

## 映射表

| ID 字段 | 维表 | JOIN 写法 | 翻译字段 |
|---------|------|-----------|---------|
| point_id | smart_cooker_dws.dws_point_wide p | `ON t.point_id = p.id AND p.dt = DATE_SUB(CURDATE(), INTERVAL 1 DAY)` | p.point_name |
| commodity_id | smart_cooker_dws.dws_commodity c（维表，非宽表，无 dt 分区） | `ON t.commodity_id = c.id` | c.name AS 商品名称 |

## 规则

1. **维表翻译（ID→Name）用 LEFT JOIN** — 保留所有主表行，避免因维表缺数据丢失记录
2. **分析关联（按维表属性筛选/分组）用 INNER JOIN** — 需要 WHERE 过滤点位属性（如 is_monitor=1、point_type）时，INNER JOIN 更合理
3. dws_point_wide 是快照表，必须加 `dt = DATE_SUB(CURDATE(), INTERVAL 1 DAY)` 取最新快照（⚠️ 禁止用 `dt IN (SELECT MAX(dt) ...)`，ADB 自引用子查询结果不完整）
4. dws_commodity 无 dt 分区，直接 JOIN
5. 用户说「分点位/按点位/各点位」→ 翻译 point_id；说「分菜品/按商品/哪些菜」→ 翻译 commodity_id
6. 仅 WHERE 过滤 point_id 时不需要 JOIN

## SQL 示例（指标表 + 点位翻译）

```sql
SELECT t.dt, p.point_name AS 点位名称, t.target_name, t.target_value
FROM smart_cooker_ads.ads_business_target t
LEFT JOIN smart_cooker_dws.dws_point_wide p
    ON t.point_id = p.id
    AND p.dt = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
WHERE t.dt = '{日期}' AND t.target_name = '{指标名}' AND t.country = '{地区}'
ORDER BY target_value DESC;
```

> 商品翻译同理：将 `dws_point_wide p` 换为 `dws_commodity c`，`point_id = p.id` 换为 `commodity_id = c.id`，去掉 dt 条件。宽表 JOIN 维表的写法已包含在各宽表 md 的 few-shot 示例中。

---

## 前置解析：实体名称 → ID

当用户提及**具体点位名称/类型**或**具体商品名称**时，必须在构造业务查询（指标表/宽表）之前先解析出对应 ID，再将 ID 带入后续链路。

### 触发条件

| 用户提及 | 解析方式 | 查询示例 |
|---------|---------|---------|
| 具体点位名（NTU、CSULB 等） | 查 dws_point_wide 获取 id | `WHERE point_name LIKE '%NTU%' AND dt = DATE_SUB(CURDATE(), INTERVAL 1 DAY) AND is_monitor=1` |
| 点位类型（学校、住宅等） | 按 point_type 枚举筛选 | `WHERE point_type IN (9, 10)` — 见 [dws_point_wide.md](../wide_tables/dws_point_wide.md) 点位类型枚举 |
| Chill Spark 点位 | `chill_spark_device_id > 0` | **见下方 Chill Spark 专项规则** |
| 具体商品名 | 查 dws_commodity 获取 id | `WHERE name LIKE '%xxx%'` |
| 商品类型（盒菜、饮料等） | 按 commodity_type 枚举筛选 | 1=盒菜, 2=米饭, 3=调料, 4=餐具, 5=饮料, 6=甜品, 7=打包袋, 8=小吃 — 见 [dws_commodity.md](dws_commodity.md) |

### 解析流程

1. 识别用户提及的实体 → 读取本文档确定查询方式
2. 执行解析查询，获取 ID 列表
3. 将 ID 列表作为 WHERE 条件带入后续业务查询（指标表或宽表）

### ⚠️ point_type_name 获取规则

**point_type_name（点位类型名称）必须从 `dws_point_wide.point_type_name` 字段获取**，禁止自行编写 CASE WHEN 映射 point_type → 名称。原因：
- 枚举值随业务更新，手写映射容易过时出错
- `dws_point_wide` 已由 ETL 维护权威映射
- 即使查底层表（`smart_cooker_sg.point_ext`），也需 LEFT JOIN `dws_point_wide` 获取 point_type_name

---

## Chill Spark 专项规则

Chill Spark 是独立的冷食柜设备，与主机（热食柜）**共存于同一点位**。一个点位同时有热食机和 Chill Spark 冷食柜。

### 筛选条件

| 场景 | 方式 | 正确性 |
|------|------|--------|
| **筛选 Chill Spark 点位** | `chill_spark_device_id > 0` | ✅ 正确 — 唯一准确的筛选方式 |
| **排除 Chill Spark 点位** | `chill_spark_device_id IS NULL OR chill_spark_device_id = 0` | ✅ 正确 — 用户说"不包含/排除/去掉 Chill Spark"时使用 |
| — | `spice_cabinet_type = 5` | ❌ 错误 — 数据类型不一致，不可靠 |
| — | `point_name LIKE '%Chill%Spark%'` | ❌ 错误 — 点位名不包含 Chill Spark |

### 盒菜排除规则（必须执行）

Chill Spark 仅销售冷食（饮料、甜品、小吃），**不销售盒菜**。由于与热食机共用点位，交易数据中会混入热食订单。查询 Chill Spark 交易数据时，必须排除盒菜：

| 查询场景 | 排除方式 |
|---------|---------|
| **宽表 dws_order_wide** | 加 `commodity_type != '1'`（排除盒菜） |
| **指标表 revenue** | 仅取 `revenue_actual_drink` + `revenue_actual_dessert` + `revenue_actual_snack`，**不取** `revenue_actual_boxmeal` |
| **指标表 sales_qty** | 仅取 `sales_qty_drink` + `sales_qty_dessert` + `sales_qty_snack`，**不取** `sales_qty_boxmeal` |
| **指标表 order_cnt** | ⚠️ order_cnt 无法按品类拆分 → **必须回源 dws_order_wide**，排除盒菜后用 `COUNT(DISTINCT order_no)` 重算 |

### CTE 标准写法

```sql
-- 第一步：解析 Chill Spark 点位 ID
WITH chill_spark_points AS (
    SELECT id, point_name
    FROM smart_cooker_dws.dws_point_wide
    WHERE dt = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
      AND chill_spark_device_id > 0
      AND is_monitor = 1
)
-- 第二步：查询交易数据，排除盒菜
SELECT
    p.point_name AS 点位名称,
    COUNT(DISTINCT o.order_no) AS 订单数,
    ROUND(SUM(o.dish_pay_price), 2) AS 实付金额
FROM smart_cooker_dws.dws_order_wide o
INNER JOIN chill_spark_points p ON o.point_id = p.id
WHERE o.dt = '{日期}'
  AND o.country = 'Singapore'
  AND o.commodity_type != '1'   -- 排除盒菜
GROUP BY p.point_name
ORDER BY 实付金额 DESC;
```

### 指标表写法（revenue 示例）

当 Chill Spark 查询可以用指标表时（如分点位实付金额），使用品类指标求和：

```sql
-- 先解析 Chill Spark 点位 ID
WITH chill_spark_points AS (
    SELECT id, point_name
    FROM smart_cooker_dws.dws_point_wide
    WHERE dt = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
      AND chill_spark_device_id > 0
      AND is_monitor = 1
)
-- 从指标表取非盒菜品类的实付金额
SELECT
    p.point_name AS 点位名称,
    SUM(t.target_value) AS 实付金额
FROM smart_cooker_ads.ads_business_target t
INNER JOIN chill_spark_points p ON t.point_id = p.id
WHERE t.dt = '{日期}'
  AND t.country = 'Singapore'
  AND t.target_name IN ('revenue_actual_drink', 'revenue_actual_dessert', 'revenue_actual_snack')
GROUP BY p.point_name
ORDER BY 实付金额 DESC;
```
