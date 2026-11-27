# dws_commodity 商品维表

## 表基本信息

| 属性 | 值 |
|------|-----|
| 表名 | smart_cooker_dws.dws_commodity |
| 所属主题域 | 商品 |
| 数据库 | smart_cooker_dws |
| 数据粒度 | 一行 = 一个商品 |
| 分区键 | 无（非快照表） |
| 更新频率 | 实时 |
| 核心用途 | 商品维度表，提供 commodity_id → 商品名称/类型/属性 的翻译 |

## 核心字段（维表翻译常用）

| 字段名 | 类型 | 业务含义 | 枚举值 | 维表翻译用 |
|--------|------|---------|--------|-----------|
| id | int | 商品ID | 对应其他表的 commodity_id | ✅ JOIN 键 |
| name | varchar | 商品名称 | - | ✅ 翻译目标字段 |
| commodity_type | int | 商品类型 | 1=盒菜, 2=米饭, 3=调料, 4=餐具, 5=饮料, 6=甜品, 7=打包袋, 8=小吃 | 分类筛选 |
| status | int | 状态 | 1=在售, 2=下架 | - |
| price | int | 建议售价 | **单位：分**，需 /100 转元 | - |
| supply_price | int | 供货价格 | **单位：分**，需 /100 转元 | - |

## 分类与属性字段

### 商品分类

| 字段名 | 类型 | 业务含义 | 枚举值 |
|--------|------|---------|--------|
| commodity_type | int | 商品类型 | 1=盒菜, 2=米饭, 3=调料, 4=餐具, 5=饮料, 6=甜品, 7=打包袋, 8=小吃 |
| menu_commodity_type | int | 菜单商品类型 | 1=普通商品, 2=套餐商品 |
| box_type | int | 餐盒类型 | -1=无, 0=铝箔盒/A1 Box, 1=米饭盒(微波), 2=冷菜盒, 3=多格盒/3-Tier Box, 4=铝箔盒/A1 Box, 5=单格盒/Single Tier Box, 6=便当盒/Bento box, 7=圆碗/Round bowl |
| shelf_type | int | 上架货道规格 | 1=大盒(Z), 2=小盒, 7=饮料, 19=甜品(L), 24=三明治(R) 等 |
| menu_category_id | int | 菜单分类ID | - |
| brand_id | int | 品牌ID | - |

### 烹饪属性

| 字段名 | 类型 | 业务含义 | 枚举值 |
|--------|------|---------|--------|
| cook_place | int | 炒制方式 | 1=发热仓, 2=微波, 3=无需炒制 |
| need_cook | - | 是否在一体机内 | - |
| craft_code | varchar | 4位工艺码 | cook_place=1 时有效 |
| wave_power | - | 微波功率 | cook_place=2 时有效 |
| wave_time | int | 微波时长(秒) | cook_place=2 时有效 |

### 口味与标签

| 字段名 | 类型 | 业务含义 | 枚举值 |
|--------|------|---------|--------|
| spicy_level | int | 辣度 | 0=不辣, 1=微辣, 2=中辣, 3=特辣 |
| with_peanut_butter | - | 是否加花生酱 | - |
| with_spices | int | 是否搭配调料 | 1=搭配, 2=不搭配 |
| is_suggest | int | 是否推荐商品 | 1=推荐, 0=不推荐 |
| tag_id | int | 标签ID | 1=Top Picks, 2=Most Reordered, 3=New Arrival |
| custom_tag_id | int | 自定义标签ID | - |
| custom_tag_name | varchar | 自定义标签名称 | - |
| is_healthy | int | 是否健康商品 | 1=是, 2=否 |
| nutri_grade | int | 营养等级 | 0=无, 1=A, 2=B, 3=C, 4=D |

### 商业属性

| 字段名 | 类型 | 业务含义 | 枚举值 |
|--------|------|---------|--------|
| source | int | 商品来源 | 1=自建, 2=云商品 |
| is_sale | int | 是否独立销售 | 1=独立销售, 2=搭配销售 |
| is_virtual | int | 是否虚拟商品 | 1=正常商品, 2=虚拟商品 |
| virtual_type | int | 虚拟商品目标用户 | 1=新用户(含未登录), 2=老用户, 3=不限 |
| auto_active | int | 是否自动激活 | 1=是, 2=否 |
| is_external_purchase | - | 是否外采 | - |
| kitchen_costs | int | 厨房成本 | **单位：分**，需 /100 转元 |
| expire_limit | int | 商品有效期(天数) | 保质分类：>30 长保，6~30 中保，≤5 短保 |

## 查询规则

### 必须遵守
- ✅ 作为维表 JOIN 时，ON 条件用 `commodity_id = c.id`
- ✅ 价格字段（price, supply_price, kitchen_costs）单位为**分**，展示时需 `/100`
- ✅ 无 dt 分区，直接 JOIN 即可

### 禁止事项
- ❌ 不要用此表统计销量（应用 dws_order_wide）
- ❌ 不要假设 status=1 的商品才能关联（历史订单可能包含已下架商品）

---

## Few-shot SQL 示例

> ⚠️ 示例中的 `'{日期}'` 等为占位符，实际查询时必须替换为具体日期值。

### 示例1: 查询商品基本信息

```sql
SELECT id, name, commodity_type, cook_place, price/100 AS 售价_元, status
FROM smart_cooker_dws.dws_commodity
WHERE commodity_type = 1  -- 盒菜
  AND status = 1;         -- 在售
```

### 示例2: 作为维表关联订单（最常用）

```sql
SELECT
    c.name AS 商品名称,
    COUNT(DISTINCT o.order_no) AS 订单数,
    ROUND(SUM(o.product_price), 2) AS GMV
FROM smart_cooker_dws.dws_order_wide o
LEFT JOIN smart_cooker_dws.dws_commodity c
    ON o.commodity_id = c.id
WHERE o.dt >= DATE_SUB('{日期}', INTERVAL 7 DAY)
  AND o.country = 'Singapore'
  AND o.commodity_type IN ('1', '2')
GROUP BY c.name
ORDER BY GMV DESC;
```

### 示例3: 作为维表关联指标表

```sql
SELECT
    t.dt,
    c.name AS 商品名称,
    t.target_name,
    t.target_value
FROM smart_cooker_ads.ads_business_target t
LEFT JOIN smart_cooker_dws.dws_commodity c
    ON t.commodity_id = c.id
WHERE t.dt = DATE_SUB('{日期}', INTERVAL 1 DAY)
  AND t.target_name = '{指标名}'
ORDER BY target_value DESC;
```

---

## 常用 WHERE 条件速查

| 场景 | WHERE 条件 |
|------|-----------|
| 盒菜 | `commodity_type = 1` |
| 饮料 | `commodity_type = 5` |
| 甜品 | `commodity_type = 6` |
| 小吃 | `commodity_type = 8` |
| 在售商品 | `status = 1` |
| 微波商品 | `cook_place = 2` |
| 电磁商品 | `cook_place = 1` |
| 免加热商品 | `cook_place = 3` |
| 推荐商品 | `is_suggest = 1` |
| 健康商品 | `is_healthy = 1` |
| 非虚拟商品 | `is_virtual = 1` |
| 长保商品 | `expire_limit > 30` |
| 中保商品 | `expire_limit > 5 AND expire_limit <= 30` |
| 短保商品 | `expire_limit <= 5` |
