# commodity_repurchase_adjusted 商品复购调整转化表

> 库名：`smart_cooker_sg` | 一行 = 一个商品的复购/转化指标快照 | SQL 引用数：8 | 频率：中
>
> **底层明细数据，未经审计，仅供参考。**

## 表基本信息

| 属性 | 值 |
|------|-----|
| 表名 | `smart_cooker_sg.commodity_repurchase_adjusted` |
| 数据粒度 | 一行 = 一个商品的全局复购/转化指标（最新快照） |
| 主键 | id |
| 唯一键 | commodity_id |
| 数据特点 | 全量快照表，每个商品仅一条记录（取最新），数值为万分比 |

## 核心字段

| 字段名 | 类型 | 说明 | 分析用途 |
|--------|------|------|---------|
| commodity_id | int | 商品id | 关联 commodity.id |
| commodity_name | varchar(1000) | 商品名称 | 快速展示（无需 JOIN commodity） |
| buy_times | int | 购买次数 | 销量排名 |
| repurchase_adjusted_conversion_rate | int | 调整转化率（万分比） | 曝光→购买的综合转化效率 |
| exposure_quantity | int | 曝光数量 | 曝光漏斗分析 |
| repurchase_rate_7 | int | 7日内复购率（万分比） | 短期复购能力评估 |
| repurchase_rate_30 | int | 30日内复购率（万分比） | 中期复购能力评估 |
| days_on_shelf | int | 上架天数 | 新品 vs 老品分析 |
| repurchases_num | int | 复购次数 | 绝对复购量 |
| repurchases_users | int | 复购人数 | 复购用户规模 |
| supply_quantity | int | 供应数量（销售+损耗） | 供应效率分析 |
| shelves_num | int | 上架数量 | 铺货覆盖度 |
| price | int | 价格-分 | 价格带分析 |
| tag_id | int | 商品标签 | 标签维度分析 |
| create_time | datetime | 创建时间 | 快照时间 |
| update_time | datetime | 修改时间 | 最新更新时间 |
| desc | varchar(1000) | 描述 | 商品描述 |

## 核心用途

1. **菜品复购率排行** — 按 `repurchase_rate_7` / `repurchase_rate_30` 排序，找出复购表现最好/最差的菜品
2. **曝光-转化漏斗** — `exposure_quantity` → `buy_times` → `repurchases_num`，分析从曝光到复购的全链路
3. **菜品评分辅助** — 结合 `repurchase_adjusted_conversion_rate` 评估菜品综合表现
4. **新品表现追踪** — 按 `days_on_shelf` 筛选新上架商品，观察其复购率趋势
5. **供应效率分析** — `supply_quantity` / `shelves_num` 分析铺货效率

## 常见 JOIN 模式

| 关联表 | JOIN 键 | 场景 |
|--------|--------|------|
| commodity | `commodity_repurchase_adjusted.commodity_id = commodity.id` | 获取商品类型、状态等属性 |
| commodity_repurchase_adjusted_list | `commodity_id = commodity_id` | 获取按点位/按天的明细数据 |

## Few-shot SQL

### 示例1: 菜品复购率排行（TOP 20）

```sql
WITH repurchase_rank AS (
    SELECT
        r.commodity_id,
        r.commodity_name,
        r.buy_times,
        r.repurchase_rate_7,
        r.repurchase_rate_30,
        r.repurchases_num,
        r.repurchases_users,
        r.days_on_shelf
    FROM smart_cooker_sg.commodity_repurchase_adjusted r
    INNER JOIN smart_cooker_sg.commodity c ON r.commodity_id = c.id
    WHERE c.company_id = 1
      AND c.status = 1
      AND c.is_virtual = 1
      AND c.commodity_type = 1
      AND r.buy_times >= 10
)
SELECT
    commodity_name AS 商品名称,
    buy_times AS 购买次数,
    ROUND(repurchase_rate_7 / 10000, 4) AS 七日复购率,
    ROUND(repurchase_rate_30 / 10000, 4) AS 三十日复购率,
    repurchases_num AS 复购次数,
    repurchases_users AS 复购人数,
    days_on_shelf AS 上架天数
FROM repurchase_rank
ORDER BY repurchase_rate_30 DESC
LIMIT 20;
```

### 示例2: 菜品评分与复购率组合分析（JOIN commodity）

```sql
WITH combo_analysis AS (
    SELECT
        c.name AS commodity_name,
        c.commodity_type,
        ROUND(c.price / 100, 2) AS price_sgd,
        r.buy_times,
        r.exposure_quantity,
        r.repurchase_adjusted_conversion_rate,
        r.repurchase_rate_7,
        r.repurchase_rate_30,
        r.days_on_shelf,
        r.supply_quantity,
        r.shelves_num
    FROM smart_cooker_sg.commodity c
    INNER JOIN smart_cooker_sg.commodity_repurchase_adjusted r ON c.id = r.commodity_id
    WHERE c.company_id = 1
      AND c.status = 1
      AND c.is_virtual = 1
      AND c.commodity_type IN (1, 5, 6, 8)
      AND r.buy_times >= 5
)
SELECT
    commodity_name AS 商品名称,
    CASE
        WHEN commodity_type = 1 THEN '盒菜'
        WHEN commodity_type = 5 THEN '饮料'
        WHEN commodity_type = 6 THEN '甜品'
        WHEN commodity_type = 8 THEN '小吃'
        ELSE '其他'
    END AS 品类,
    price_sgd AS 售价_SGD,
    buy_times AS 购买次数,
    exposure_quantity AS 曝光量,
    ROUND(repurchase_adjusted_conversion_rate / 10000, 4) AS 调整转化率,
    ROUND(repurchase_rate_7 / 10000, 4) AS 七日复购率,
    ROUND(repurchase_rate_30 / 10000, 4) AS 三十日复购率,
    days_on_shelf AS 上架天数,
    CASE
        WHEN repurchase_rate_30 >= 3000 AND repurchase_adjusted_conversion_rate >= 2000 THEN '明星菜品'
        WHEN repurchase_rate_30 >= 3000 AND repurchase_adjusted_conversion_rate < 2000 THEN '口碑好但转化低'
        WHEN repurchase_rate_30 < 3000 AND repurchase_adjusted_conversion_rate >= 2000 THEN '转化高但留存差'
        ELSE '待优化'
    END AS 菜品评级
FROM combo_analysis
ORDER BY repurchase_rate_30 DESC;
```

### 示例3: 上架天数与复购关系分析

```sql
WITH shelf_repurchase AS (
    SELECT
        r.commodity_id,
        r.commodity_name,
        r.days_on_shelf,
        r.buy_times,
        r.repurchase_rate_30,
        r.repurchases_users,
        r.exposure_quantity
    FROM smart_cooker_sg.commodity_repurchase_adjusted r
    INNER JOIN smart_cooker_sg.commodity c ON r.commodity_id = c.id
    WHERE c.company_id = 1
      AND c.status = 1
      AND c.is_virtual = 1
      AND c.commodity_type = 1
      AND r.buy_times >= 5
)
SELECT
    CASE
        WHEN days_on_shelf <= 7 THEN '1周内'
        WHEN days_on_shelf <= 30 THEN '1周-1月'
        WHEN days_on_shelf <= 90 THEN '1-3月'
        WHEN days_on_shelf <= 180 THEN '3-6月'
        ELSE '6月以上'
    END AS 上架时长分段,
    COUNT(*) AS 商品数,
    ROUND(AVG(repurchase_rate_30) / 10000, 4) AS 平均30日复购率,
    ROUND(AVG(buy_times), 0) AS 平均购买次数,
    ROUND(AVG(repurchases_users), 0) AS 平均复购人数,
    ROUND(AVG(exposure_quantity), 0) AS 平均曝光量
FROM shelf_repurchase
GROUP BY
    CASE
        WHEN days_on_shelf <= 7 THEN '1周内'
        WHEN days_on_shelf <= 30 THEN '1周-1月'
        WHEN days_on_shelf <= 90 THEN '1-3月'
        WHEN days_on_shelf <= 180 THEN '3-6月'
        ELSE '6月以上'
    END
ORDER BY
    CASE 上架时长分段
        WHEN '1周内' THEN 1
        WHEN '1周-1月' THEN 2
        WHEN '1-3月' THEN 3
        WHEN '3-6月' THEN 4
        ELSE 5
    END;
```

## 查询注意事项

- **万分比字段**：`repurchase_rate_7`、`repurchase_rate_30`、`repurchase_adjusted_conversion_rate` 均为万分比，展示时需 `/10000`
- **金额字段**：`price` 单位为**分**，展示时 `/100`
- **全量快照**：本表每个 `commodity_id` 仅一条记录，是最新的累计快照，不是时间序列
- **最低购买次数筛选**：建议 `buy_times >= 5` 或 `>= 10`，避免小样本导致复购率失真
- **按点位/按天明细**：如需分点位或分时间段的复购数据，使用 `commodity_repurchase_adjusted_list` 表（低频表，schema 见 [_index.md](_index.md)）
