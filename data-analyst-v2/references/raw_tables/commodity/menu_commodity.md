# menu_commodity 菜单商品表

> 库名：`smart_cooker_sg` | 一行 = 一个菜单中的一个商品 | SQL 引用数：23 | 频率：高
>
> **底层明细数据，未经审计，仅供参考。**

## 表基本信息

| 属性 | 值 |
|------|-----|
| 表名 | `smart_cooker_sg.menu_commodity` |
| 数据粒度 | 一行 = 一个菜单下的一个商品配置 |
| 主键 | id |
| 核心角色 | 点位-菜单-商品的桥接中间表，连接 menu 和 commodity |

## 核心字段

| 字段名 | 类型 | 说明 | 分析用途 |
|--------|------|------|---------|
| id | bigint unsigned | ID | 主键 |
| menu_id | bigint | 菜单ID | 关联 menu.id、menu_point.menu_id，定位菜单归属 |
| commodity_id | bigint | 商品ID | 关联 commodity.id，获取商品属性 |
| menu_category_id | int | 菜单分类ID | 关联 menu_category.id，按分类统计 |
| enable_custom_price | tinyint | 价格模式 0原价 1自定义价格 2价格策略 | 分析售价管理方式 |
| custom_price | int | 菜单自定义售价或价格策略价-分 | 实际售价（当 enable_custom_price=1 时生效） |
| scribe_price | int | 划线价-分 | Flash Deal 场景：划线价为原价，custom_price 为促销价 |
| status | tinyint(1) | 是否在售 1在售 2下架 | 筛选有效上架商品 |
| show_source | varchar(32) | 显示渠道 1:APP菜单 2:点餐屏菜单 3:详情推荐 | 区分渠道上架策略 |
| icon_id | int | 角标类型ID | Flash Deal、New 等角标标记 |
| menu_commodity_type | int | 菜单商品类型 1普通 2套餐 | 套餐分析 |
| sort | int | 排序数值 | 菜单排序分析 |
| create_time | datetime | 创建时间 | 上架时间分析 |
| update_time | datetime | 更新时间 | 变更追踪 |

## 其他字段

| 字段名 | 类型 | 说明 | 可空 |
|--------|------|------|------|
| enable_custom_name | tinyint(1) | 是否使用自定义名称 | NO |
| custom_name | varchar(64) | 菜单自定义名称 | NO |
| description | varchar(5000) | 描述 | YES |
| thumb_image | varchar(200) | 头图URL | NO |
| meal_detail | varchar(2000) | 套餐详情 | NO |
| raw_image | varchar(256) | 头图URL源图 | NO |

## 核心用途

1. **点位-菜单-商品桥接** — 通过 `menu_point` + `menu_commodity` 两跳，从点位找到该点位上架了哪些商品
2. **Flash Deal 分析** — `icon_id` 标记促销角标，`scribe_price` 为原价，`custom_price` 为促销价，计算折扣力度
3. **售价管理** — `enable_custom_price` 决定商品在该菜单的实际售价是用原价、自定义价还是价格策略
4. **渠道上架策略** — `show_source` 区分商品在 APP / 点餐屏 / 推荐位的展示方式
5. **菜单结构分析** — 按 `menu_category_id` 分组统计各分类的商品数、上架率

## 常见 JOIN 模式

| 关联表 | JOIN 键 | 场景 |
|--------|--------|------|
| commodity | `menu_commodity.commodity_id = commodity.id` | 获取商品名称、类型、建议售价 |
| menu | `menu_commodity.menu_id = menu.id` | 获取菜单名称、类型 |
| menu_point | `menu_commodity.menu_id = menu_point.menu_id` | 桥接到点位（间接） |
| point | `menu_point.point_id = point.id`（需经 menu_point） | 获取点位信息 |
| menu_category | `menu_commodity.menu_category_id = menu_category.id` | 获取菜单分类名称 |

**典型三表 JOIN 路径（点位 → 菜单 → 商品）：**

```
point.menu_id = menu_commodity.menu_id
  AND menu_commodity.commodity_id = commodity.id
```

> 注意：`point` 表有 `menu_id` 字段可直接关联 `menu_commodity.menu_id`，无需经过 `menu_point`。

## Few-shot SQL

### 示例1: 点位菜单商品查询（三表 JOIN）

```sql
WITH point_menu_commodity AS (
    SELECT
        p.id AS point_id,
        p.name AS point_name,
        mc.commodity_id,
        c.name AS commodity_name,
        c.commodity_type,
        CASE
            WHEN mc.enable_custom_price = 1 THEN mc.custom_price
            ELSE c.price
        END AS actual_price,
        mc.status AS menu_status
    FROM smart_cooker_sg.point p
    INNER JOIN smart_cooker_sg.menu_commodity mc ON p.menu_id = mc.menu_id
    INNER JOIN smart_cooker_sg.commodity c ON mc.commodity_id = c.id
    WHERE p.company_id = 1
      AND p.status = 1
      AND mc.status = 1
      AND c.is_virtual = 1
)
SELECT
    point_name AS 点位名称,
    CASE
        WHEN commodity_type = 1 THEN '盒菜'
        WHEN commodity_type = 5 THEN '饮料'
        WHEN commodity_type = 6 THEN '甜品'
        WHEN commodity_type = 8 THEN '小吃'
        ELSE '其他'
    END AS 品类,
    COUNT(DISTINCT commodity_id) AS 上架商品数,
    ROUND(AVG(actual_price) / 100, 2) AS 均价_SGD
FROM point_menu_commodity
GROUP BY point_name, commodity_type
ORDER BY point_name, 上架商品数 DESC;
```

### 示例2: Flash Deal 商品占比分析

```sql
WITH menu_items AS (
    SELECT
        mc.menu_id,
        mc.commodity_id,
        c.name AS commodity_name,
        c.commodity_type,
        mc.icon_id,
        mc.scribe_price,
        mc.custom_price,
        mc.enable_custom_price
    FROM smart_cooker_sg.menu_commodity mc
    INNER JOIN smart_cooker_sg.commodity c ON mc.commodity_id = c.id
    WHERE mc.status = 1
      AND c.company_id = 1
      AND c.is_virtual = 1
      AND c.commodity_type IN (1, 5, 6, 8)
)
SELECT
    CASE
        WHEN commodity_type = 1 THEN '盒菜'
        WHEN commodity_type = 5 THEN '饮料'
        WHEN commodity_type = 6 THEN '甜品'
        WHEN commodity_type = 8 THEN '小吃'
        ELSE '其他'
    END AS 品类,
    COUNT(DISTINCT commodity_id) AS 总商品数,
    COUNT(DISTINCT CASE WHEN scribe_price > 0 AND custom_price < scribe_price THEN commodity_id END) AS Flash_Deal商品数,
    ROUND(
        COUNT(DISTINCT CASE WHEN scribe_price > 0 AND custom_price < scribe_price THEN commodity_id END)
        / NULLIF(COUNT(DISTINCT commodity_id), 0), 4
    ) AS Flash_Deal占比,
    ROUND(
        AVG(CASE WHEN scribe_price > 0 AND custom_price < scribe_price
            THEN (scribe_price - custom_price) / scribe_price * 100 END), 2
    ) AS 平均折扣百分比
FROM menu_items
GROUP BY commodity_type
ORDER BY 总商品数 DESC;
```

### 示例3: 菜单商品上架/下架状态统计

```sql
WITH menu_stats AS (
    SELECT
        m.name AS menu_name,
        m.menu_type,
        mc.status,
        mc.commodity_id,
        mc.show_source
    FROM smart_cooker_sg.menu m
    INNER JOIN smart_cooker_sg.menu_commodity mc ON m.id = mc.menu_id
    WHERE m.company_id = 1
      AND m.status = 1
)
SELECT
    menu_name AS 菜单名称,
    CASE WHEN menu_type = 1 THEN '普通菜单' ELSE '外卖菜单' END AS 菜单类型,
    COUNT(DISTINCT commodity_id) AS 总商品数,
    COUNT(DISTINCT CASE WHEN status = 1 THEN commodity_id END) AS 在售商品数,
    COUNT(DISTINCT CASE WHEN status = 2 THEN commodity_id END) AS 下架商品数,
    ROUND(
        COUNT(DISTINCT CASE WHEN status = 1 THEN commodity_id END)
        / NULLIF(COUNT(DISTINCT commodity_id), 0), 4
    ) AS 上架率,
    COUNT(DISTINCT CASE WHEN show_source LIKE '%1%' THEN commodity_id END) AS APP渠道商品数,
    COUNT(DISTINCT CASE WHEN show_source LIKE '%2%' THEN commodity_id END) AS 点餐屏商品数
FROM menu_stats
GROUP BY menu_name, menu_type
ORDER BY 总商品数 DESC;
```

## 查询注意事项

- **售价判断逻辑**：`enable_custom_price = 0` 用 `commodity.price`（建议售价）；`= 1` 用 `menu_commodity.custom_price`；`= 2` 需查 `price_strategy`
- **Flash Deal 判断**：`scribe_price > 0 AND custom_price < scribe_price` 表示有促销划线价
- **show_source 渠道**：值为逗号分隔的字符串（如 `"1,2"`），表示同时在多个渠道展示，查询时用 `LIKE '%1%'` 或 `FIND_IN_SET('1', show_source)`
- 金额字段（custom_price, scribe_price）单位为**分**，展示时 `/100`
- 同一商品可能出现在多个菜单中，统计 SKU 数时需 `COUNT(DISTINCT commodity_id)`
