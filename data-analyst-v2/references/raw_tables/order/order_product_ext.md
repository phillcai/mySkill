# order_product_ext 订单商品扩展表

> 库名：`smart_cooker_sg` | 一行 = 一个订单商品的扩展信息（退款标记、活动标记、费用分摊）

## 表基本信息

| 属性 | 值 |
|------|-----|
| 表名 | `smart_cooker_sg.order_product_ext` |
| 数据粒度 | 一行 = 一个 order_product 记录的扩展 |
| 主键 | id |
| JOIN 键 | order_product_id（关联 order_product.id） |
| 核心用途 | 退款判断、活动命中、费用分摊（投资商/商户） |

## 核心字段

| 字段名 | 类型 | 说明 | 枚举值 |
|--------|------|------|--------|
| order_product_id | int | 关联 order_product.id | UNI |
| is_refund | tinyint | 是否退款 | 1=已退款, 0/NULL=未退款 |
| activity_id | int | 命中活动ID | 22/23=Flash Deal, 其他见 activity_config |
| activity_price_investor | int | 活动优惠-投资商分摊-分 | - |
| activity_price_company | int | 活动优惠-商户分摊-分 | - |
| fee_price_investor | int | 手续费-投资商分摊-分 | - |
| fee_price_company | int | 手续费-商户分摊-分 | - |
| gift_card_price_investor | int | 礼品卡-投资商分摊-分 | - |
| gift_card_price_company | int | 礼品卡-商户分摊-分 | - |
| ticket_price_investor | int | 优惠券-投资商分摊-分 | - |
| ticket_price_company | int | 优惠券-商户分摊-分 | - |
| base_scores | int | 使用基础积分数 | - |
| member_scores | int | 使用会员积分数 | - |

## 核心用途

### 1. 退款排除（最常用）

几乎所有营收相关查询都需要排除已退款商品。标准模式：

```sql
-- 方式一：LEFT JOIN + IS NULL（排除所有有 ext 记录且退款的商品）
LEFT JOIN smart_cooker_sg.order_product_ext c ON b.id = c.order_product_id
WHERE (c.order_product_id IS NULL OR c.is_refund != 1)

-- 方式二：仅排除退款
LEFT JOIN smart_cooker_sg.order_product_ext c ON b.id = c.order_product_id
WHERE COALESCE(c.is_refund, 0) != 1
```

### 2. Flash Deal 活动筛选

```sql
-- 筛选 Flash Deal 商品（50% 折扣活动）
INNER JOIN smart_cooker_sg.order_product_ext c ON b.id = c.order_product_id
WHERE c.activity_id IN (22, 23)
```

### 3. 费用分摊分析

投资商/商户各自承担的优惠、手续费、礼品卡金额：

```sql
SELECT
    SUM(c.activity_price_investor) / 100 AS 投资商活动分摊,
    SUM(c.activity_price_company) / 100 AS 商户活动分摊,
    SUM(c.fee_price_investor) / 100 AS 投资商手续费,
    SUM(c.gift_card_price_investor) / 100 AS 投资商礼品卡
FROM smart_cooker_sg.order_product_ext c
```

## 常用指标

| 指标 | 业务含义 | 计算方式 |
|------|---------|---------|
| 退款商品数 | 已退款的商品总数 | `COUNT(*) WHERE is_refund = 1` |
| 退款率 | 退款商品数 / 总商品数 | 需关联 order_product 计算 |
| Flash Deal 销量 | Flash Deal 活动的商品销量 | `COUNT(*) WHERE activity_id IN (22,23)` |
| Flash Deal 渗透率 | Flash Deal 商品占总销量的比例 | Flash Deal 销量 / 总销量 |
| 投资商活动补贴总额 | 投资商承担的活动优惠金额 | `SUM(activity_price_investor)/100` |

## Few-shot SQL

### 示例1: 净营收（排除退款）分品类统计

```sql
WITH paid_products AS (
    SELECT b.commodity_type, b.pay_price
    FROM smart_cooker_sg.`order` a
    INNER JOIN smart_cooker_sg.order_product b ON a.order_no = b.order_no
    LEFT JOIN smart_cooker_sg.order_product_ext c ON b.id = c.order_product_id
    WHERE a.order_mode = 1
      AND a.status NOT IN (0, -2, -3, -4)
      AND (c.order_product_id IS NULL OR c.is_refund != 1)
      AND DATE(a.create_time) >= '{开始日期}'
      AND DATE(a.create_time) < '{结束日期}'
)
SELECT
    CASE WHEN commodity_type IN (1,2) THEN '盒菜'
         WHEN commodity_type = 5 THEN '饮料'
         WHEN commodity_type = 6 THEN '甜品'
         ELSE '其他' END AS 品类,
    COUNT(*) AS 销量,
    ROUND(SUM(pay_price) / 100, 2) AS 净营收_SGD
FROM paid_products
GROUP BY 品类;
```

### 示例2: Flash Deal 每日销量和占比

```sql
WITH daily_sales AS (
    SELECT DATE(a.create_time) AS dt, COUNT(*) AS total_cnt
    FROM smart_cooker_sg.`order` a
    INNER JOIN smart_cooker_sg.order_product b ON a.order_no = b.order_no
    WHERE a.order_mode = 1 AND a.status IN (7, 8)
      AND b.commodity_type = 1
      AND DATE(a.create_time) >= '{开始日期}'
      AND DATE(a.create_time) < '{结束日期}'
    GROUP BY DATE(a.create_time)
),
flash_sales AS (
    SELECT DATE(a.create_time) AS dt, COUNT(*) AS flash_cnt
    FROM smart_cooker_sg.`order` a
    INNER JOIN smart_cooker_sg.order_product b ON a.order_no = b.order_no
    INNER JOIN smart_cooker_sg.order_product_ext c ON b.id = c.order_product_id
    WHERE a.order_mode = 1 AND a.status IN (7, 8)
      AND b.commodity_type = 1
      AND c.activity_id IN (22, 23)
      AND DATE(a.create_time) >= '{开始日期}'
      AND DATE(a.create_time) < '{结束日期}'
    GROUP BY DATE(a.create_time)
)
SELECT
    d.dt,
    d.total_cnt AS 总盒菜销量,
    COALESCE(f.flash_cnt, 0) AS FlashDeal销量,
    ROUND(COALESCE(f.flash_cnt, 0) / NULLIF(d.total_cnt, 0), 4) AS FlashDeal占比
FROM daily_sales d
LEFT JOIN flash_sales f ON d.dt = f.dt
ORDER BY d.dt;
```

### 示例3: 退款率趋势

```sql
WITH product_stats AS (
    SELECT
        DATE(a.create_time) AS dt,
        COUNT(*) AS total_products,
        SUM(CASE WHEN c.is_refund = 1 THEN 1 ELSE 0 END) AS refunded_products
    FROM smart_cooker_sg.`order` a
    INNER JOIN smart_cooker_sg.order_product b ON a.order_no = b.order_no
    LEFT JOIN smart_cooker_sg.order_product_ext c ON b.id = c.order_product_id
    WHERE a.order_mode = 1
      AND a.status IN (7, 8)
      AND DATE(a.create_time) >= '{开始日期}'
      AND DATE(a.create_time) < '{结束日期}'
    GROUP BY DATE(a.create_time)
)
SELECT
    dt,
    total_products AS 总商品数,
    refunded_products AS 退款商品数,
    ROUND(refunded_products / NULLIF(total_products, 0), 4) AS 退款率
FROM product_stats
ORDER BY dt;
```

## 查询注意事项

- `order_product_ext` 不是每条 order_product 都有记录，用 LEFT JOIN
- 退款排除是**最关键的规则**——几乎所有营收查询都需要
- `activity_id` 含义需查 `activity_config` 表确认，22/23 是 Flash Deal
- 金额单位为**分**
