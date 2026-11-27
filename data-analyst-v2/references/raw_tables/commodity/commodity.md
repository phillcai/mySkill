# commodity 商品主表

> 库名：`smart_cooker_sg` | 一行 = 一个商品 SKU | SQL 引用数：9 | 频率：高
>
> **底层明细数据，未经审计，仅供参考。**

## 表基本信息

| 属性 | 值 |
|------|-----|
| 表名 | `smart_cooker_sg.commodity` |
| 数据粒度 | 一行 = 一个商品 SKU |
| 主键 | id |
| 用途 | 商品字典表，存储菜品名称、类型、价格、状态等核心属性 |

## 核心字段

| 字段名 | 类型 | 说明 | 分析用途 |
|--------|------|------|---------|
| id | bigint | 商品ID（全局唯一） | 关联 order_product.commodity_id、menu_commodity.commodity_id |
| name | varchar(64) | 商品名称 | 菜品字典查询、排行榜展示 |
| commodity_type | tinyint | 商品类型 1盒菜 2米饭 3调料 4餐具 5饮料 6甜品 7打包袋 8小吃 | 品类维度分组统计 |
| status | int | 状态 1:在售 2:下架 | 筛选有效商品 |
| price | int | 建议售价-分 | 价格带分析（展示时 /100） |
| supply_price | int | 供货价格-分 | 毛利计算（售价 - 供货价） |
| kitchen_costs | int | 厨房成本-分 | 成本分析 |
| company_id | int | 商户ID | 多商户场景筛选 |
| box_type | tinyint | 餐盒类型 | 包装成本/物流分析 |
| shelf_type | tinyint | 上架货道规格 | 货道规划、库存管理 |
| is_virtual | tinyint | 是否虚拟商品 1正常 2虚拟 | 排除虚拟商品：`is_virtual = 1` |
| is_sale | tinyint | 是否独立销售 1独立 2搭配 | 搭配销售分析 |
| menu_commodity_type | int | 菜单商品类型 1普通 2套餐 | 套餐分析 |
| tag_id | int | 标签id 1 Top Picks 2 Most Reordered 3 New Arrival | 运营标签分析 |
| create_time | datetime | 创建时间 | 新品上架时间分析 |
| update_time | datetime | 修改时间 | 商品变更追踪 |
| brand_id | int | 品牌id | 品牌维度分析 |
| is_healthy | tinyint | 是否健康商品 1是 2否 | 健康商品占比分析 |
| nutri_grade | int | 营养等级 0无 1A 2B 3C 4D | 营养等级分布 |
| expire_limit | int | 商品有效期（天数） | 保质期管理 |

## 其他字段

| 字段名 | 类型 | 说明 | 可空 |
|--------|------|------|------|
| source | tinyint(1) | 商品来源 1自建 2云商品 | NO |
| sku_id | int | 云商品id | NO |
| spicy_level | tinyint(1) | 辣度 0不辣 1微辣 2中辣 3特辣 | NO |
| with_peanut_butter | tinyint(1) | 是否加花生酱 | NO |
| sort | int | 排序数值 | NO |
| need_cook | tinyint(1) | 是否在一体机内 | NO |
| cook_place | int | 炒制方式 1发热仓 2微波 3无需炒制 | NO |
| craft_code | varchar(20) | 4位工艺码 cook_place:1有效 | YES |
| wave_power | int | 微波功率 | NO |
| wave_time | int | 微波时长（s） | NO |
| description | varchar(5000) | 描述 | YES |
| is_suggest | tinyint | 是否推荐商品 1推荐 0不推荐 | NO |
| with_spices | tinyint | 是否搭配调料 1搭配 2不搭配 | YES |
| thumb_image | varchar(200) | 头图URL | NO |
| craft_code_magnetic | int | 电磁工艺id | YES |
| custom_tag_id | int | 自定义标签id | YES |
| custom_tag_name | varchar(64) | 自定义标签名称 | YES |
| wave_craft_code | int | 可变微波工艺id xmini cook_place:2有效 | YES |
| expire_limit_conf | text | 不同温度的商品有效期(天) 1:0-5度 2:0-10度 | YES |
| virtual_type | tinyint | 虚拟商品目标用户 1新用户 2老用户 3不限 | NO |
| auto_active | tinyint | 是否自动激活 1是 2否 | NO |
| menu_category_id | int | 菜单分类ID | NO |
| is_external_purchase | int | 是否外采 | YES |
| freezer_limit | int | 冷柜限制 | YES |
| water_amount | int | 注水量(ml) | NO |
| stir_count | int | 搅拌次数 | NO |
| stir_stop_time | int | 搅拌停顿时长(s) | NO |

## 核心用途

1. **菜品字典** — 作为维表提供商品名称、类型等属性，几乎所有涉及商品的分析都需要 JOIN 本表
2. **品类分析** — 按 `commodity_type` 分组统计各品类的 SKU 数、上架率、价格带
3. **库存关联** — JOIN `inventory_device_shelf` / `inventory_point` 分析商品库存水位
4. **评价/复购** — JOIN `commodity_repurchase_adjusted` 获取复购率、评分等运营指标
5. **菜单管理** — 通过 `menu_commodity` 桥接查看商品在哪些菜单上架、售价配置

## 常见 JOIN 模式

| 关联表 | JOIN 键 | 场景 |
|--------|--------|------|
| order_product | `commodity.id = order_product.commodity_id` | 商品销量统计 |
| menu_commodity | `commodity.id = menu_commodity.commodity_id` | 菜单上架关系 |
| commodity_repurchase_adjusted | `commodity.id = commodity_repurchase_adjusted.commodity_id` | 复购率/评分 |
| inventory_device_shelf | `commodity.id = inventory_device_shelf.commodity_id` | 设备库存 |
| inventory_point | `commodity.id = inventory_point.commodity_id` | 门店库存 |
| commodity_extend | `commodity.id = commodity_extend.commodity_id` | 营养/过敏信息 |

## 关键筛选条件

| 场景 | WHERE 条件 |
|------|-----------|
| 在售商品 | `status = 1` |
| 盒菜 | `commodity_type = 1` |
| 饮料 | `commodity_type = 5` |
| 甜品 | `commodity_type = 6` |
| 小吃 | `commodity_type = 8` |
| 排除虚拟商品 | `is_virtual = 1` |
| 套餐 | `menu_commodity_type = 2` |
| 健康商品 | `is_healthy = 1` |
| 金额单位 | 所有金额字段单位为**分**，展示时 `/100` |

## Few-shot SQL

### 示例1: 菜品字典查询（按品类分类汇总）

```sql
WITH commodity_dict AS (
    SELECT
        id,
        name,
        commodity_type,
        price,
        status,
        is_virtual
    FROM smart_cooker_sg.commodity
    WHERE company_id = 1
      AND is_virtual = 1
)
SELECT
    CASE
        WHEN commodity_type = 1 THEN '盒菜'
        WHEN commodity_type = 2 THEN '米饭'
        WHEN commodity_type = 3 THEN '调料'
        WHEN commodity_type = 4 THEN '餐具'
        WHEN commodity_type = 5 THEN '饮料'
        WHEN commodity_type = 6 THEN '甜品'
        WHEN commodity_type = 7 THEN '打包袋'
        WHEN commodity_type = 8 THEN '小吃'
        ELSE '未知'
    END AS 品类,
    COUNT(*) AS 商品数,
    SUM(CASE WHEN status = 1 THEN 1 ELSE 0 END) AS 在售数,
    ROUND(AVG(price) / 100, 2) AS 均价_SGD,
    ROUND(MIN(price) / 100, 2) AS 最低价_SGD,
    ROUND(MAX(price) / 100, 2) AS 最高价_SGD
FROM commodity_dict
GROUP BY commodity_type
ORDER BY 商品数 DESC;
```

### 示例2: 商品库存水位分析（JOIN 设备库存表）

```sql
WITH current_stock AS (
    SELECT
        s.commodity_id,
        SUM(s.count) AS 设备库存,
        COUNT(DISTINCT s.device_id) AS 在架设备数
    FROM smart_cooker_sg.inventory_device_shelf s
    WHERE s.count > 0
    GROUP BY s.commodity_id
)
SELECT
    c.name AS 商品名称,
    CASE
        WHEN c.commodity_type = 1 THEN '盒菜'
        WHEN c.commodity_type = 5 THEN '饮料'
        WHEN c.commodity_type = 6 THEN '甜品'
        WHEN c.commodity_type = 8 THEN '小吃'
        ELSE '其他'
    END AS 品类,
    ROUND(c.price / 100, 2) AS 售价_SGD,
    COALESCE(cs.设备库存, 0) AS 设备库存,
    COALESCE(cs.在架设备数, 0) AS 在架设备数
FROM smart_cooker_sg.commodity c
LEFT JOIN current_stock cs ON c.id = cs.commodity_id
WHERE c.company_id = 1
  AND c.status = 1
  AND c.is_virtual = 1
  AND c.commodity_type IN (1, 5, 6, 8)
ORDER BY COALESCE(cs.设备库存, 0) ASC
LIMIT 30;
```

### 示例3: 菜品评分与复购率概览（JOIN commodity_repurchase_adjusted）

```sql
WITH repurchase AS (
    SELECT
        commodity_id,
        commodity_name,
        buy_times,
        repurchase_rate_7,
        repurchase_rate_30,
        repurchase_adjusted_conversion_rate,
        days_on_shelf
    FROM smart_cooker_sg.commodity_repurchase_adjusted
    WHERE buy_times > 0
)
SELECT
    c.name AS 商品名称,
    CASE
        WHEN c.commodity_type = 1 THEN '盒菜'
        WHEN c.commodity_type = 5 THEN '饮料'
        WHEN c.commodity_type = 6 THEN '甜品'
        WHEN c.commodity_type = 8 THEN '小吃'
        ELSE '其他'
    END AS 品类,
    ROUND(c.price / 100, 2) AS 售价_SGD,
    r.buy_times AS 购买次数,
    ROUND(r.repurchase_rate_7 / 10000, 4) AS 七日复购率,
    ROUND(r.repurchase_rate_30 / 10000, 4) AS 三十日复购率,
    ROUND(r.repurchase_adjusted_conversion_rate / 10000, 4) AS 调整转化率,
    r.days_on_shelf AS 上架天数
FROM smart_cooker_sg.commodity c
INNER JOIN repurchase r ON c.id = r.commodity_id
WHERE c.company_id = 1
  AND c.status = 1
  AND c.is_virtual = 1
  AND c.commodity_type = 1
ORDER BY r.repurchase_rate_30 DESC
LIMIT 20;
```

## 查询注意事项

- 金额字段（price, supply_price, kitchen_costs）单位为**分**，展示时 `/100`
- `commodity_type` 枚举和 `order_product.commodity_type` 一致
- 虚拟商品（`is_virtual = 2`）用于运营投放，统计真实商品时需排除
- `status = 1` 仅表示当前在售，历史分析可能需要包含已下架商品
- 套餐商品（`menu_commodity_type = 2`）的子商品关系存储在 `commodity_meal` 表
