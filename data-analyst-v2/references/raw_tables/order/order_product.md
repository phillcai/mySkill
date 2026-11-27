# order_product 订单商品明细

> 库名：`smart_cooker_sg` | 一行 = 一笔订单中的一个商品 | 通过 `order_no` 关联订单主表

## 表基本信息

| 属性 | 值 |
|------|-----|
| 表名 | `smart_cooker_sg.order_product` |
| 数据粒度 | 一行 = 一笔订单的一个商品 |
| 主键 | id |
| JOIN 键 | order_no（关联 order）、id（被 order_product_ext 关联） |

## 核心字段

| 字段名 | 类型 | 说明 | 枚举值 |
|--------|------|------|--------|
| id | int | 商品行ID（被 order_product_ext 引用） | - |
| order_no | varchar(64) | 订单号 | 关联 order.order_no |
| commodity_id | int | 商品ID | 关联 commodity.id / dws_commodity.id |
| commodity_type | tinyint | 商品类型 | 1=盒菜, 2=米饭, 3=调料, 4=餐具, 5=饮料, 6=甜品, 7=打包袋, 8=小吃 |
| commodity_name | varchar(64) | 商品名称 | - |
| product_price | int | 商品原价-分 | - |
| pay_price | int | 商品实付-分（不含税） | - |
| tax_price | int | 分摊税费-分 | - |
| ticket_price | int | 优惠券优惠-分 | - |
| gift_card_price | int | 礼品卡金额-分 | - |
| activity_price | int | 活动优惠-分 | - |
| supply_price | int | 供货价格-分 | - |
| kitchen_costs | int | 厨房成本-分 | - |
| source | tinyint | 来源 | 0=订单, 1=重新炒制 |
| cooker_type | int | 炒制方式 | 1=炒菜机, 2=微波炉, 3=无需炒制 |
| is_wms_out | int | 是否已出库 | 0=未出库, 1=已出库 |
| commodity_expiration_time | varchar(20) | 出库商品过期时间 | - |
| free_type | int | 免费类型 | 1=会员免费, NULL=非免费 |
| has_agreement | int | 是否履约 | - |
| create_time | datetime | 创建时间 | - |

## 常用指标

| 指标 | 业务含义 | 计算方式 |
|------|---------|---------|
| 商品销量 | 某商品在指定时段的销售数量 | `COUNT(*) GROUP BY commodity_id`（需排除退款） |
| 商品营收 | 某商品的实付金额 | `SUM(pay_price)/100`（需排除退款） |
| 品类销量占比 | 各品类销量占总销量的比例 | `GROUP BY commodity_type` |
| 盒菜/饮料/甜品 销量 | 分品类统计 | `WHERE commodity_type IN (1,5,6)` |
| 保质期分布 | 出库商品的剩余保质期天数 | `DATEDIFF(commodity_expiration_time, DATE(create_time))` |
| 会员权益商品数 | 会员免费领取的商品 | `WHERE free_type = 1` |
| 微波/电磁商品占比 | 不同炒制方式的销量比 | `GROUP BY cooker_type` |

## 常用关联

| 关联表 | JOIN 键 | 场景 |
|--------|--------|------|
| order | `order_no = order_no` | 获取订单级信息（时间、渠道、用户） |
| order_product_ext | `id = order_product_id` | 退款标记、活动标记 |
| commodity | `commodity_id = id` | 获取商品详细属性 |
| dws_commodity | `commodity_id = id` | 获取商品名称/类型（维表） |

## Few-shot SQL

### 示例1: 分品类日销量和营收（排除退款）

```sql
WITH paid_products AS (
    SELECT b.commodity_type, b.pay_price, DATE(a.create_time) AS dt
    FROM smart_cooker_sg.`order` a
    INNER JOIN smart_cooker_sg.order_product b ON a.order_no = b.order_no
    LEFT JOIN smart_cooker_sg.order_product_ext c ON b.id = c.order_product_id
    WHERE a.order_mode = 1
      AND a.status IN (7, 8)
      AND a.company_id = 1
      AND DATE(a.create_time) >= '{开始日期}'
      AND DATE(a.create_time) < '{结束日期}'
      AND (c.order_product_id IS NULL OR c.is_refund != 1)
)
SELECT
    dt,
    CASE WHEN commodity_type IN (1,2) THEN '盒菜'
         WHEN commodity_type = 5 THEN '饮料'
         WHEN commodity_type = 6 THEN '甜品'
         WHEN commodity_type = 8 THEN '小吃'
         ELSE '其他' END AS 品类,
    COUNT(*) AS 销量,
    ROUND(SUM(pay_price) / 100, 2) AS 实付_SGD
FROM paid_products
GROUP BY dt, 品类
ORDER BY dt, 品类;
```

### 示例2: TOP 20 热销菜品

```sql
WITH paid_products AS (
    SELECT b.commodity_id, b.commodity_name, b.pay_price
    FROM smart_cooker_sg.`order` a
    INNER JOIN smart_cooker_sg.order_product b ON a.order_no = b.order_no
    LEFT JOIN smart_cooker_sg.order_product_ext c ON b.id = c.order_product_id
    WHERE a.order_mode = 1
      AND a.status IN (7, 8)
      AND b.commodity_type = 1
      AND DATE(a.create_time) >= '{开始日期}'
      AND DATE(a.create_time) < '{结束日期}'
      AND (c.order_product_id IS NULL OR c.is_refund != 1)
)
SELECT
    commodity_name AS 商品名称,
    COUNT(*) AS 销量,
    ROUND(SUM(pay_price) / 100, 2) AS 实付_SGD
FROM paid_products
GROUP BY commodity_name
ORDER BY 销量 DESC
LIMIT 20;
```

### 示例3: 商品保质期与销售的关系

```sql
WITH shelf_life AS (
    SELECT
        DATEDIFF(b.commodity_expiration_time, DATE(a.create_time)) AS remaining_days,
        a.order_no
    FROM smart_cooker_sg.`order` a
    INNER JOIN smart_cooker_sg.order_product b ON a.order_no = b.order_no
    WHERE a.status IN (7, 8)
      AND a.order_mode = 1
      AND b.commodity_type = 1
      AND b.commodity_expiration_time IS NOT NULL
      AND DATE(a.create_time) >= '{开始日期}'
      AND DATE(a.create_time) < '{结束日期}'
)
SELECT
    remaining_days AS 剩余保质期天数,
    COUNT(DISTINCT order_no) AS 订单数,
    ROUND(COUNT(DISTINCT order_no) / SUM(COUNT(DISTINCT order_no)) OVER (), 4) AS 占比
FROM shelf_life
WHERE remaining_days >= 0
GROUP BY remaining_days
ORDER BY remaining_days;
```

## 查询注意事项

- 必须排除退款商品：LEFT JOIN order_product_ext → `(c.order_product_id IS NULL OR c.is_refund != 1)`
- 金额单位为**分**，展示时 `/100`
- `commodity_type` 枚举和 `dws_commodity.commodity_type` 一致
- `commodity_expiration_time` 是 varchar 类型，部分记录可能为空
