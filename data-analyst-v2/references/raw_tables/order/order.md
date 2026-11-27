# order 订单主表

> 库名：`smart_cooker_sg` | 一行 = 一笔订单 | 通过 `order_no` 关联所有子表

## 表基本信息

| 属性 | 值 |
|------|-----|
| 表名 | `smart_cooker_sg.order` |
| 数据粒度 | 一行 = 一笔订单 |
| 主键 | order_no（唯一） |
| 数据量级 | 百万级 |
| 时间字段 | create_time（下单时间）、pay_time（支付时间） |

## 核心字段

| 字段名 | 类型 | 说明 | 枚举值 |
|--------|------|------|--------|
| order_no | varchar(64) | 订单号（全局唯一） | - |
| point_id | bigint | 点位ID | 关联 point.id |
| user_id | int | 用户ID | 关联 users.id |
| status | int | 订单状态 | -10=异常处理, -4=超时取消, -3=用户取消, -2=库存不足, -1=异常, 0=待付款, 1=已付款待炒制, 2=炒制中, 7=待取餐, 8=已完成 |
| create_time | datetime | 下单时间 | - |
| pay_time | datetime | 支付时间 | >'2020-01-01' 表示支付成功 |
| source | int | 订单来源 | 5=点餐屏, 8=Grab, 9=App |
| order_mode | int | 订单模式 | 1=正常, 2=测试 |
| total_price | int | 总金额-分 | - |
| discount_price | int | 优惠金额-分 | - |
| pay_price | int | 应付金额-分 | - |
| paid | int | 实付含税总金额-分 | - |
| refund_price | int | 已退金额-分 | - |
| tax_price | int | 税费-分 | - |
| ticket_price | int | 优惠券优惠-分 | - |
| gift_card_price | int | 礼品卡金额-分 | - |
| activity_price | int | 活动优惠-分 | - |
| company_id | int | 商户ID | 1=新加坡主体 |
| investor_id | int | 投资商ID | - |
| is_first_order | int | 是否首单 | 1=首单, 2=非首单 |
| payment_type | tinyint | 支付方式 | 9=Adyen终端, 10=Adyen线上, 12=NETS POS, 13=NETS Card, 14=Ascan 等 |

## 常用指标

| 指标 | 业务含义 | 计算方式 |
|------|---------|---------|
| 订单数 | 某时段内已支付的订单总数 | `COUNT(DISTINCT order_no) WHERE status IN (7,8) AND order_mode=1` |
| GMV | 订单总金额 | `SUM(pay_price)/100` |
| 实付金额 | 用户实际支付金额（含税） | `SUM(paid)/100` |
| 客单价/AOV | 平均每单支付金额 | `SUM(paid)/COUNT(DISTINCT order_no)/100` |
| 退款金额 | 已退款总额 | `SUM(refund_price)/100` |
| 新客订单占比 | 首单订单数 / 总订单数 | `SUM(CASE WHEN is_first_order=1 THEN 1 ELSE 0 END) / COUNT(*)` |
| 渠道订单占比 | App/点餐屏/Grab 各渠道订单占比 | `GROUP BY source` |

## 常用关联

| 关联表 | JOIN 键 | 场景 |
|--------|--------|------|
| order_product | `order_no = order_no` | 获取商品明细（必须） |
| order_ext | `order_no = order_no` | 获取 session_id、预约信息 |
| order_refund | `order_no = order_no` | 退款记录 |
| order_pay_adyen | `order_no = order_no` | 支付详情 |
| point | `point_id = id` | 获取点位名称 |
| users | `user_id = id` | 获取用户信息 |
| member_users | `user_id = user_id` | 判断是否会员 |
| activity_order_log | `order_no = order_no` | 判断参与了哪个活动 |

## Few-shot SQL

### 示例1: 每日订单数和 GMV（分渠道）

```sql
WITH filtered_orders AS (
    SELECT order_no, DATE(create_time) AS dt, source, paid
    FROM smart_cooker_sg.`order`
    WHERE order_mode = 1
      AND status IN (7, 8)
      AND company_id = 1
      AND DATE(create_time) >= '{开始日期}'
      AND DATE(create_time) < '{结束日期}'
)
SELECT
    dt,
    CASE WHEN source = 9 THEN 'App'
         WHEN source = 5 THEN '点餐屏'
         WHEN source = 8 THEN 'Grab'
         ELSE '其他' END AS 渠道,
    COUNT(DISTINCT order_no) AS 订单数,
    ROUND(SUM(paid) / 100, 2) AS 实付金额_SGD
FROM filtered_orders
GROUP BY dt, 渠道
ORDER BY dt, 渠道;
```

### 示例2: 支付漏斗（下单→发起支付→支付成功）

```sql
WITH orders AS (
    SELECT order_no, DATE(create_time) AS dt, pay_time
    FROM smart_cooker_sg.`order`
    WHERE order_mode = 1
      AND pay_price > 0
      AND DATE(create_time) >= '{开始日期}'
      AND DATE(create_time) < '{结束日期}'
),
payments AS (
    SELECT DISTINCT order_no
    FROM smart_cooker_sg.order_pay_adyen
    WHERE DATE(create_time) >= '{开始日期}'
)
SELECT
    o.dt,
    COUNT(DISTINCT o.order_no) AS 产生订单数,
    COUNT(DISTINCT p.order_no) AS 发起支付数,
    COUNT(DISTINCT CASE WHEN o.pay_time > '2020-01-01' THEN o.order_no END) AS 支付成功数,
    ROUND(COUNT(DISTINCT CASE WHEN o.pay_time > '2020-01-01' THEN o.order_no END)
        / NULLIF(COUNT(DISTINCT o.order_no), 0), 4) AS 支付成功率
FROM orders o
LEFT JOIN payments p ON o.order_no = p.order_no
GROUP BY o.dt
ORDER BY o.dt;
```

### 示例3: 新客 vs 老客每日订单数和客单价

```sql
WITH filtered_orders AS (
    SELECT order_no, DATE(create_time) AS dt, is_first_order, paid
    FROM smart_cooker_sg.`order`
    WHERE order_mode = 1
      AND status IN (7, 8)
      AND company_id = 1
      AND source = 9
      AND DATE(create_time) >= '{开始日期}'
      AND DATE(create_time) < '{结束日期}'
)
SELECT
    dt,
    CASE WHEN is_first_order = 1 THEN '新客' ELSE '老客' END AS 用户类型,
    COUNT(DISTINCT order_no) AS 订单数,
    ROUND(SUM(paid) / 100 / NULLIF(COUNT(DISTINCT order_no), 0), 2) AS 客单价_SGD
FROM filtered_orders
GROUP BY dt, 用户类型
ORDER BY dt, 用户类型;
```

## 查询注意事项

- 金额字段单位为**分**，展示时 `/100`
- `pay_time > '2020-01-01'` 判断支付成功（非 NULL 判断）
- 排除测试订单：`order_mode = 1`
- 已支付订单：`status IN (7, 8)`
- 表名需反引号：`` smart_cooker_sg.`order` ``（order 是保留字）
