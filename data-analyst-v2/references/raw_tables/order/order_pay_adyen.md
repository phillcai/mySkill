# order_pay_adyen Adyen 支付单

> 库名：`smart_cooker_sg` | 一行 = 一笔支付请求 | 线下 `order_pay_adyen` + 线上 `order_pay_adyen_online` 几乎总是 UNION ALL 合并使用

## 表基本信息

| 属性 | 值 |
|------|-----|
| 表名 | `smart_cooker_sg.order_pay_adyen`（线下POS）/ `smart_cooker_sg.order_pay_adyen_online`（线上App） |
| 数据粒度 | 一行 = 一笔支付请求记录 |
| 主键 | id |
| JOIN 键 | order_no（关联 order）、poiid（线下关联设备）、psp_reference（线上去重键） |
| 核心用途 | 支付失败率分析、失败原因分类、支付漏斗 |

## 核心字段 — order_pay_adyen（线下POS刷卡）

| 字段名 | 类型 | 说明 | 枚举值 |
|--------|------|------|--------|
| id | bigint | 主键 | PRI |
| order_no | varchar(64) | 订单号 | 关联 order.order_no |
| pay_req | text | 支付请求 | - |
| pay_header | text | 支付请求头 | 可空 |
| pay_resp | text | 支付请求结果 | 'ok' 表示正常拉起POS |
| pay_weekhook | text | 支付回调 | LENGTH=0 表示未收到回调 |
| poiid | varchar(32) | POS设备ID | 关联 ai_device.pay_device |
| service_id | varchar(32) | 请求唯一ID | - |
| create_time | datetime | 创建时间 | - |
| update_time | timestamp | 更新时间 | - |
| status | int | 支付状态 | 0=待支付, 1=完成支付, -1=支付失败, -2=订单已取消 |
| pay_time | datetime | 支付时间 | - |
| pay_way | int | 支付方式ID | 可空 |
| failed_msg | varchar(256) | 错误码 | 'Busy' 表示POS忙 |
| reason | varchar(256) | 失败原因 | DECLINED, NOT_ENOUGH_BALANCE, CARD_EXPIRED, INVALID_PIN, ERROR, ISSUER_UNAVAILABLE 等 |
| psp_reference | varchar(256) | 交易号 | - |
| adyen_user | varchar(256) | Adyen用户 | - |
| payment_account | varchar(64) | Adyen支付账号 | - |

## 核心字段 — order_pay_adyen_online（线上App支付）

| 字段名 | 类型 | 说明 | 枚举值 |
|--------|------|------|--------|
| id | bigint | 主键 | PRI |
| order_no | varchar(64) | 订单号 | 关联 order.order_no |
| payment_type | varchar(20) | 支付类型 | - |
| pay_req | text | 支付请求头 | 可空 |
| pay_resp | text | 支付请求结果 | - |
| pay_weekhook | text | 支付回调 | - |
| psp_reference | varchar(32) | 交易订单ID | 去重键：concat(order_no, psp_reference) |
| create_time | datetime | 创建时间 | - |
| update_time | timestamp | 更新时间 | - |
| status | int | 支付状态 | 0=待支付, 1=完成支付, -1=支付失败, -2=创建订单失败 |
| pay_time | datetime | 支付时间 | - |
| pay_way | int | 支付方式ID | 可空 |
| failed_msg | varchar(256) | 错误码 | - |
| reason | varchar(256) | 失败原因 | - |
| pay_amount | int | 支付金额-分 | - |
| pay_channel | varchar(20) | 支付渠道 | android / ios |
| point_id | int | 点位ID | 关联 point.id |
| user_id | int | 用户ID | - |
| session_id | varchar(64) | 交易sessionID | - |
| brand_code | varchar(32) | 卡类型 | - |
| buy_member | int | 是否购买会员 | - |

## 核心用途

### 1. UNION ALL 合并线下+线上（最常用模式）

几乎所有支付分析查询都需要将两张表 UNION ALL，然后按 `(dt, order_no)` 聚合取 `MAX(status)` 和 `MIN(status)` 判断最终支付结果：

```sql
-- 标准 UNION ALL 模式
WITH unified_pay AS (
    SELECT DATE(create_time) AS dt, order_no,
           CASE WHEN status <> 1 THEN -1 ELSE status END AS status
    FROM smart_cooker_sg.order_pay_adyen
    WHERE DATE(create_time) >= '{开始日期}' AND DATE(create_time) < '{结束日期}'
    UNION ALL
    SELECT DATE(create_time) AS dt, order_no,
           CASE WHEN status <> 1 THEN -1 ELSE status END AS status
    FROM smart_cooker_sg.order_pay_adyen_online
    WHERE DATE(create_time) >= '{开始日期}' AND DATE(create_time) < '{结束日期}'
),
order_pay_status AS (
    SELECT dt, order_no, MAX(status) AS max_status, MIN(status) AS min_status
    FROM unified_pay
    GROUP BY dt, order_no
)
-- max_status = 1 → 最终支付成功
-- max_status = -1 AND min_status = -1 → 全部失败
```

### 2. 线上支付去重

线上支付有重复回调问题，需按 `concat(order_no, psp_reference)` 去重：

```sql
-- 排除重复回调的线上支付记录
LEFT JOIN (
    SELECT concat(order_no, psp_reference) AS key, COUNT(1), MAX(order_no) order_no
    FROM smart_cooker_sg.order_pay_adyen_online
    WHERE length(psp_reference) > 0
    GROUP BY key HAVING COUNT(1) > 1
) dup ON a.order_no = dup.order_no
WHERE dup.order_no IS NULL
```

### 3. 线下失败原因分类

线下失败需检查多个字段组合判断：

```sql
CASE WHEN pay_resp <> 'ok' OR LENGTH(pay_weekhook) = 0 OR failed_msg = 'Busy'
     THEN '未拉起POS机'
     WHEN reason = 'DECLINED' THEN '交易被拒绝'
     WHEN reason = 'NOT_ENOUGH_BALANCE' THEN '余额不足'
     WHEN reason = 'CARD_EXPIRED' THEN '卡已过期'
     WHEN reason IN ('ERROR', 'ISSUER_UNAVAILABLE') THEN '发卡行不可用'
     ELSE COALESCE(reason, '未知') END AS 失败原因
```

## 常用指标

| 指标 | 业务含义 | 计算方式 |
|------|---------|---------|
| 发起支付订单数 | 有支付记录的订单数 | `COUNT(DISTINCT order_no)`（UNION ALL 后） |
| 支付失败订单数 | 全部支付记录均失败的订单 | `COUNT(DISTINCT order_no) WHERE max_status = -1 AND min_status = -1` |
| 支付失败率 | 失败订单数 / 发起支付订单数 | `支付失败订单数 / NULLIF(发起支付订单数, 0)` |
| 失败原因分布 | 各失败原因的订单占比 | `GROUP BY 失败原因`（线下用 reason + pay_resp 等多字段判断） |
| 责任方归属 | 商户侧 vs 用户侧失败 | 未拉起POS→商户；DECLINED/余额不足→用户 |

## 常用关联

| 关联表 | JOIN 键 | 场景 |
|--------|--------|------|
| order | `order_no = order_no` | 获取订单信息（金额、渠道、状态） |
| ai_device.pay_device | `poiid = poiid`（仅线下） | 关联POS设备到具体点位 |
| point | 通过 pay_device 或 order 间接关联 | 获取点位名称 |

## Few-shot SQL

### 示例1: 支付失败率（线下+线上合并）

```sql
WITH unified_pay AS (
    SELECT DATE(create_time) AS dt, order_no,
           CASE WHEN status <> 1 THEN -1 ELSE status END AS status
    FROM smart_cooker_sg.order_pay_adyen
    WHERE DATE(create_time) >= '{开始日期}' AND DATE(create_time) < '{结束日期}'
    UNION ALL
    SELECT DATE(create_time) AS dt, order_no,
           CASE WHEN status <> 1 THEN -1 ELSE status END AS status
    FROM smart_cooker_sg.order_pay_adyen_online
    WHERE DATE(create_time) >= '{开始日期}' AND DATE(create_time) < '{结束日期}'
),
order_pay_status AS (
    SELECT dt, order_no, MAX(status) AS max_status, MIN(status) AS min_status
    FROM unified_pay
    GROUP BY dt, order_no
)
SELECT a.dt AS 日期,
       COUNT(DISTINCT b.order_no) AS 发起支付订单数,
       COUNT(DISTINCT CASE WHEN b.max_status = -1 AND b.min_status = -1 THEN b.order_no END) AS 支付失败订单数,
       ROUND(COUNT(DISTINCT CASE WHEN b.max_status = -1 AND b.min_status = -1 THEN b.order_no END)
             / NULLIF(COUNT(DISTINCT b.order_no), 0), 4) AS 支付失败率
FROM (
    SELECT order_no, DATE(create_time) AS dt
    FROM smart_cooker_sg.`order`
    WHERE order_mode = 1 AND pay_price > 0
      AND DATE(create_time) >= '{开始日期}' AND DATE(create_time) < '{结束日期}'
) a
LEFT JOIN order_pay_status b ON a.order_no = b.order_no AND a.dt = b.dt
GROUP BY a.dt
ORDER BY a.dt;
```

### 示例2: 线下失败原因分类及责任方归属

```sql
WITH offline_failures AS (
    SELECT order_no,
           CASE WHEN pay_resp <> 'ok' OR LENGTH(pay_weekhook) = 0 OR failed_msg = 'Busy'
                THEN '未拉起POS机'
                WHEN reason = 'DECLINED' THEN '交易被拒绝'
                WHEN reason = 'NOT_ENOUGH_BALANCE' THEN '余额不足'
                WHEN reason = 'CARD_EXPIRED' THEN '卡已过期'
                WHEN reason IN ('ERROR', 'ISSUER_UNAVAILABLE') THEN '发卡行不可用'
                ELSE COALESCE(reason, '未知') END AS 失败原因,
           CASE WHEN pay_resp <> 'ok' OR LENGTH(pay_weekhook) = 0 OR failed_msg = 'Busy'
                THEN '商户'
                WHEN reason IN ('DECLINED', 'NOT_ENOUGH_BALANCE', 'CARD_EXPIRED', 'INVALID_PIN')
                THEN '用户'
                ELSE '其他' END AS 责任方
    FROM smart_cooker_sg.order_pay_adyen
    WHERE status <> 1
      AND DATE(create_time) >= '{开始日期}' AND DATE(create_time) < '{结束日期}'
)
SELECT 失败原因, 责任方, COUNT(DISTINCT order_no) AS 影响订单数
FROM offline_failures
GROUP BY 失败原因, 责任方
ORDER BY 影响订单数 DESC;
```

### 示例3: 线上支付去重后的每日支付成功数

```sql
WITH online_deduped AS (
    SELECT a.order_no, DATE(a.create_time) AS dt, a.status
    FROM smart_cooker_sg.order_pay_adyen_online a
    LEFT JOIN (
        SELECT concat(order_no, psp_reference) AS key, COUNT(1), MAX(order_no) order_no
        FROM smart_cooker_sg.order_pay_adyen_online
        WHERE length(psp_reference) > 0
        GROUP BY key HAVING COUNT(1) > 1
    ) dup ON a.order_no = dup.order_no
    WHERE dup.order_no IS NULL
      AND DATE(a.create_time) >= '{开始日期}' AND DATE(a.create_time) < '{结束日期}'
)
SELECT dt AS 日期,
       COUNT(DISTINCT order_no) AS 线上支付总数,
       COUNT(DISTINCT CASE WHEN status = 1 THEN order_no END) AS 线上支付成功数,
       ROUND(COUNT(DISTINCT CASE WHEN status = 1 THEN order_no END)
             / NULLIF(COUNT(DISTINCT order_no), 0), 4) AS 线上支付成功率
FROM online_deduped
GROUP BY dt
ORDER BY dt;
```

## 查询注意事项

- order_pay_adyen 是线下POS刷卡，order_pay_adyen_online 是线上App支付，两者几乎总是需要 UNION ALL 合并使用
- status = 1 表示支付成功，其余（0, -1, -2）统一视为失败/未完成
- 线上支付有重复回调问题，需要用 `concat(order_no, psp_reference)` 去重
- poiid 可通过 `ai_device.pay_device` 关联到具体点位
- 线下失败分类需检查多个字段：pay_resp, pay_weekhook, failed_msg, reason
- 金额单位为**分**
