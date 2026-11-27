# order_refund 退款记录表

> 库名：`smart_cooker_sg` | 一行 = 一笔退款记录 | 通过 `order_no` 关联订单主表

## 表基本信息

| 属性 | 值 |
|------|-----|
| 表名 | `smart_cooker_sg.order_refund` |
| 数据粒度 | 一行 = 一笔退款记录 |
| 主键 | id |
| JOIN 键 | order_no（关联 order）、refund_no（唯一） |
| 核心用途 | 退款方式明细（礼品卡/现金拆分）、退款时间、退款原因分析 |

## 核心字段

| 字段名 | 类型 | 说明 | 枚举值 |
|--------|------|------|--------|
| id | bigint | 主键 | PRI |
| order_no | varchar(64) | 订单号 | 关联 order.order_no |
| refund_no | varchar(64) | 退款编号（唯一） | UNI |
| refund_msg | varchar(128) | 退款原因 | - |
| pay_sn | varchar(128) | 支付设备SN号 | - |
| refund_price | int | 退款总金额-分（含礼品卡部分） | - |
| status | int | 退款状态 | 0=默认, 1=退款中, 2=退款成功, -1=退款失败 |
| create_time | datetime | 创建时间 | - |
| refund_time | datetime | 退款时间 | - |
| point_id | int | 点位ID | 关联 point.id |
| device_id | int | 智能零售柜ID | - |
| refund_gift_card_price | int | 退礼品卡金额-分 | - |
| refund_tax_price | int | 退税费金额-分 | - |
| op_name | varchar(64) | 操作人 | - |
| order_product_ids | varchar(500) | 退款商品唯一ID，多个用逗号分割 | - |
| refund_ticket_title | varchar(255) | 已退优惠券标题 | - |
| refund_scores | int | 已退积分 | - |
| apply_no | varchar(64) | 申请编号 | - |
| apply_price_type | int | 申请类型 | 1=钱, 2=等额优惠券 |

## 核心用途

### 1. 退款方式拆分（礼品卡 vs 现金）

日常退款排除通常使用 `order_product_ext.is_refund`，**不需要**查本表。
本表仅在需要分析退款方式明细时使用：

```sql
SELECT order_no,
       refund_price / 100 AS 退款总额_SGD,
       refund_gift_card_price / 100 AS 退礼品卡_SGD,
       (refund_price - refund_gift_card_price) / 100 AS 退现金_SGD
FROM smart_cooker_sg.order_refund
WHERE status = 2
```

### 2. 异常订单退款比例和退款方式分析

```sql
SELECT date(a.create_time) '日期',
       COUNT(DISTINCT a.order_no) '异常订单数',
       COUNT(DISTINCT b.order_no) / COUNT(DISTINCT a.order_no) '异常订单退款比例',
       COUNT(DISTINCT CASE WHEN refund_gift_card = 1 THEN b.order_no END)
         / COUNT(DISTINCT b.order_no) '退款到礼品卡账户订单占比',
       COUNT(DISTINCT CASE WHEN refund_account = 1 THEN b.order_no END)
         / COUNT(DISTINCT b.order_no) '退款到支付账户订单占比'
FROM (
    SELECT order_no, create_time
    FROM smart_cooker_sg.`order`
    WHERE status IN (-1, -10) AND DATE(create_time) >= '{开始日期}' AND DATE(create_time) < '{结束日期}'
) a
LEFT JOIN (
    SELECT order_no,
           CASE WHEN refund_gift_card_price > 0 THEN 1 ELSE 0 END refund_gift_card,
           CASE WHEN refund_price - refund_gift_card_price > 0 THEN 1 ELSE 0 END refund_account
    FROM smart_cooker_sg.order_refund
    WHERE DATE(create_time) >= '{开始日期}'
) b ON a.order_no = b.order_no
GROUP BY date(a.create_time)
```

## 常用指标

| 指标 | 业务含义 | 计算方式 |
|------|---------|---------|
| 退款笔数 | 退款成功的记录数 | `COUNT(*) WHERE status = 2` |
| 退款总金额 | 退款成功的总金额 | `SUM(refund_price)/100 WHERE status = 2` |
| 退礼品卡金额 | 退到礼品卡的金额 | `SUM(refund_gift_card_price)/100 WHERE status = 2` |
| 退现金金额 | 退到支付账户的金额 | `SUM(refund_price - refund_gift_card_price)/100 WHERE status = 2` |
| 退税费金额 | 退税费总额 | `SUM(refund_tax_price)/100 WHERE status = 2` |

## 常用关联

| 关联表 | JOIN 键 | 场景 |
|--------|--------|------|
| order | `order_no = order_no` | 获取订单级信息（状态、渠道、用户） |
| point | `point_id = id` | 获取点位名称 |

## Few-shot SQL

### 示例1: 异常订单退款比例和退款方式拆分

```sql
SELECT date(a.create_time) '日期',
       COUNT(DISTINCT a.order_no) '异常订单数',
       COUNT(DISTINCT b.order_no) / COUNT(DISTINCT a.order_no) '异常订单退款比例',
       COUNT(DISTINCT CASE WHEN refund_gift_card = 1 THEN b.order_no END)
         / COUNT(DISTINCT b.order_no) '退款到礼品卡账户订单占比',
       COUNT(DISTINCT CASE WHEN refund_account = 1 THEN b.order_no END)
         / COUNT(DISTINCT b.order_no) '退款到支付账户订单占比'
FROM (
    SELECT order_no, create_time
    FROM smart_cooker_sg.`order`
    WHERE status IN (-1, -10) AND DATE(create_time) >= '{开始日期}' AND DATE(create_time) < '{结束日期}'
) a
LEFT JOIN (
    SELECT order_no,
           CASE WHEN refund_gift_card_price > 0 THEN 1 ELSE 0 END refund_gift_card,
           CASE WHEN refund_price - refund_gift_card_price > 0 THEN 1 ELSE 0 END refund_account
    FROM smart_cooker_sg.order_refund
    WHERE DATE(create_time) >= '{开始日期}'
) b ON a.order_no = b.order_no
GROUP BY date(a.create_time)
```

### 示例2: 每日退款金额趋势（按退款方式拆分）

```sql
SELECT DATE(refund_time) AS dt,
       COUNT(*) AS 退款笔数,
       ROUND(SUM(refund_price) / 100, 2) AS 退款金额_SGD,
       ROUND(SUM(refund_gift_card_price) / 100, 2) AS 退礼品卡金额_SGD,
       ROUND(SUM(refund_tax_price) / 100, 2) AS 退税费_SGD
FROM smart_cooker_sg.order_refund
WHERE status = 2
  AND DATE(refund_time) >= '{开始日期}' AND DATE(refund_time) < '{结束日期}'
GROUP BY DATE(refund_time)
ORDER BY dt;
```

### 示例3: 退款原因分布

```sql
SELECT refund_msg AS 退款原因,
       COUNT(*) AS 退款笔数,
       ROUND(SUM(refund_price) / 100, 2) AS 退款金额_SGD
FROM smart_cooker_sg.order_refund
WHERE status = 2
  AND DATE(create_time) >= '{开始日期}' AND DATE(create_time) < '{结束日期}'
GROUP BY refund_msg
ORDER BY 退款笔数 DESC;
```

## 查询注意事项

- 日常退款排除用 `order_product_ext.is_refund`，**不需要**查 order_refund
- order_refund 仅在需要退款方式明细（礼品卡/现金）、退款时间、退款原因时使用
- 金额单位为**分**，展示时 `/100`
- `status = 2` 表示退款成功，查询退款金额时务必加此条件
- `refund_price` 包含 `refund_gift_card_price`，计算现金退款需 `refund_price - refund_gift_card_price`
