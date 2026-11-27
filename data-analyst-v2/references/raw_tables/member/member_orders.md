# member_orders — 会员订单表

> 库名：`smart_cooker_sg` | SQL 引用：23 个文件 | 使用频率：极高
>
> **底层明细数据，未经审计，仅供参考。**

## 核心字段

| 字段名 | 类型 | 说明 | 分析用途 |
|--------|------|------|---------|
| id | int | PRI | - |
| user_id | int | 用户 id | 用户维度分析 |
| order_no | varchar(64) | 订单号（UNI） | 订单去重 |
| subscription_type | int | 0:首购 1:客服端 2:续费 3:过期续订 | **续费率分析核心** |
| status | tinyint | 0:创建 1:支付完成 2:支付取消 | 有效订单=1 |
| is_first | tinyint | 1:首次购买 2:续费 | 首购/续费标识（与 subscription_type 互补） |
| member_type | int | 1:月卡 2:季卡 3:半年卡 | 卡类型分析 |
| amount | int | 付款金额（分） | 收入统计，/100 转 SGD |
| pay_time | timestamp | 支付时间 | 时间维度分析 |
| pay_way | int | 支付方式 id | 支付渠道分析 |
| payment_type | int | 支付方式类型 | - |
| company_id | int | 商户 id | 商户维度 |
| point_id | int | 点位 id | 点位维度 |
| member_id | int | 会员类型 id | - |
| source | int | 来源 | 渠道维度 |
| refund_status | int | 0:默认 1:退款中 2:退款成功 -1:退款失败 | 退款分析 |
| refund_name | varchar(64) | 操作人 | - |
| free_commodity | int | 一元会员免单菜价（分） | - |
| create_time | timestamp | 创建时间 | 时间维度 |
| update_time | timestamp | - | - |

## 核心用途

1. **会员续费率**：按 subscription_type 区分首购(0)和续费(2)，用 DATEDIFF 定义续费窗口（M1/M2/M3）
2. **会员收入**：SUM(amount)/100，按 is_first 或 subscription_type 区分首购/续费收入
3. **分点位会员转化**：JOIN point 表，按点位统计首购和续费数量
4. **会员扣款记录**：status=1 表示扣款成功，用于扣款成功率分析
5. **季卡/月卡对比**：按 member_type 分组分析不同卡类型的续费行为

## 常见 JOIN 模式

```
member_orders.user_id = users.id                    -- 用户信息
member_orders.user_id = member_users.user_id        -- 会员状态/开通时间
member_orders.user_id = member_unsubscription.user_id  -- 取消记录
member_orders.point_id = point.id                   -- 点位信息
```

## 关键筛选条件

- **有效订单**：`status = 1`
- **首购订单**：`subscription_type = 0`（或 `is_first = 1`）
- **续费订单**：`subscription_type = 2`（或 `is_first = 2`）
- **月卡**：`member_type = 1`
- **季卡**：`member_type = 2`

## few-shot SQL

### 1. 会员多期续费率（首购 → M1/M2/M3 续费）

```sql
WITH first_buy AS (
  SELECT DATE(create_time) AS dt, user_id
  FROM smart_cooker_sg.member_orders
  WHERE DATE(create_time) >= '{开始日期}'
    AND subscription_type = 0
    AND status = 1
  GROUP BY DATE(create_time), user_id
),
renewals AS (
  SELECT user_id, DATE(create_time) AS dt
  FROM smart_cooker_sg.member_orders
  WHERE DATE(create_time) >= '{开始日期}'
    AND subscription_type = 2
    AND status = 1
  GROUP BY user_id, DATE(create_time)
)
SELECT
  f.dt AS first_buy_date,
  COUNT(DISTINCT f.user_id) AS first_buy_cnt,
  COUNT(DISTINCT CASE WHEN DATEDIFF(r.dt, f.dt) > 0
    AND DATEDIFF(r.dt, f.dt) <= 40 THEN f.user_id END) AS m1_renew_cnt,
  COUNT(DISTINCT CASE WHEN DATEDIFF(r.dt, f.dt) > 40
    AND DATEDIFF(r.dt, f.dt) <= 80 THEN f.user_id END) AS m2_renew_cnt,
  COUNT(DISTINCT CASE WHEN DATEDIFF(r.dt, f.dt) > 80
    AND DATEDIFF(r.dt, f.dt) <= 120 THEN f.user_id END) AS m3_renew_cnt
FROM first_buy f
LEFT JOIN renewals r ON f.user_id = r.user_id
GROUP BY f.dt
ORDER BY f.dt;
```

### 2. 分点位会员开通与取消占比

```sql
WITH opened AS (
  SELECT point_id, COUNT(DISTINCT user_id) AS open_cnt
  FROM smart_cooker_sg.member_orders
  WHERE DATE(create_time) >= '{开始日期}'
    AND DATE(create_time) < CURRENT_DATE
    AND subscription_type = 0
    AND status = 1
  GROUP BY point_id
),
cancelled AS (
  SELECT mo.point_id, COUNT(DISTINCT mu.user_id) AS cancel_cnt
  FROM smart_cooker_sg.member_unsubscription mu
  INNER JOIN smart_cooker_sg.member_orders mo
    ON mu.user_id = mo.user_id
    AND mo.subscription_type = 0
    AND mo.status = 1
  WHERE DATE(mu.create_time) >= '{开始日期}'
  GROUP BY mo.point_id
)
SELECT
  o.point_id,
  o.open_cnt,
  COALESCE(c.cancel_cnt, 0) AS cancel_cnt,
  ROUND(COALESCE(c.cancel_cnt, 0) / o.open_cnt * 100, 2) AS cancel_rate_pct
FROM opened o
LEFT JOIN cancelled c ON o.point_id = c.point_id
ORDER BY cancel_rate_pct DESC;
```

### 3. 会员收入趋势（首购 + 续费）

```sql
SELECT
  DATE(pay_time) AS dt,
  SUM(CASE WHEN subscription_type = 0 THEN amount ELSE 0 END) / 100 AS first_buy_sgd,
  SUM(CASE WHEN subscription_type = 2 THEN amount ELSE 0 END) / 100 AS renew_sgd,
  SUM(amount) / 100 AS total_sgd,
  COUNT(DISTINCT CASE WHEN subscription_type = 0 THEN user_id END) AS first_buy_users,
  COUNT(DISTINCT CASE WHEN subscription_type = 2 THEN user_id END) AS renew_users
FROM smart_cooker_sg.member_orders
WHERE status = 1
  AND DATE(pay_time) >= '{开始日期}'
  AND DATE(pay_time) <= '{结束日期}'
GROUP BY DATE(pay_time)
ORDER BY dt;
```

## 查询注意事项

1. `subscription_type` 和 `is_first` 两套标识互补使用，优先用 `subscription_type` 区分首购(0)/续费(2)
2. 续费率分析需要自己定义 M1/M2/M3 窗口（通常用 DATEDIFF 40/80/120 天）
3. `amount` 单位为**分**，展示时需 `/100`
4. 同一用户可能有多条首购记录（取消后重新开通），分析时注意按时间窗口去重
5. `refund_status = 2` 表示已退款，统计收入时需排除
