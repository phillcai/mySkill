# member_unsubscription — 会员退订原因

> 库名：`smart_cooker_sg` | SQL 引用：8 个文件 | 使用频率：高
>
> **底层明细数据，未经审计，仅供参考。**

## 核心字段

| 字段名 | 类型 | 说明 | 分析用途 |
|--------|------|------|---------|
| id | bigint | PRI | - |
| user_id | bigint | 用户 id | 取消用户维度 |
| reason | int | 退订原因 | 流失原因分析 |
| status | tinyint | 状态 | - |
| create_time | timestamp | 取消时间 | 时间维度 |
| update_time | timestamp | - | - |

## 核心用途

1. **会员取消率**：取消用户数 / 同期首购用户数，通常限定 30 天窗口
2. **取消时间分布**：与 member_users.begin_time 做 TIMESTAMPDIFF，分析开通后多久取消
3. **M 龄取消分析**：按首购到取消的月份差分组（M1/M2/M3），计算各期取消率
4. **分点位取消占比**：JOIN member_orders 获取点位信息，按点位统计取消比例

## 常见 JOIN 模式

```
member_unsubscription.user_id = member_users.user_id    -- 开通时间、会员状态
member_unsubscription.user_id = member_orders.user_id   -- 首购/续费订单、点位
```

## few-shot SQL

### 1. 月会员取消率（分 M 龄）

```sql
WITH first_buy AS (
  SELECT DATE(create_time) AS dt, user_id
  FROM smart_cooker_sg.member_orders
  WHERE DATE(create_time) >= '{开始日期}'
    AND subscription_type = 0
    AND status = 1
    AND member_type = 1  -- 月卡
  GROUP BY DATE(create_time), user_id
),
cancels AS (
  SELECT user_id, DATE(create_time) AS cancel_dt
  FROM smart_cooker_sg.member_unsubscription
  WHERE DATE(create_time) >= '{开始日期}'
  GROUP BY user_id, DATE(create_time)
)
SELECT
  f.dt AS first_buy_date,
  COUNT(DISTINCT f.user_id) AS first_buy_cnt,
  COUNT(DISTINCT CASE WHEN DATEDIFF(c.cancel_dt, f.dt) >= 0
    AND DATEDIFF(c.cancel_dt, f.dt) <= 30 THEN f.user_id END) AS m1_cancel_cnt,
  COUNT(DISTINCT CASE WHEN DATEDIFF(c.cancel_dt, f.dt) > 30
    AND DATEDIFF(c.cancel_dt, f.dt) <= 60 THEN f.user_id END) AS m2_cancel_cnt
FROM first_buy f
LEFT JOIN cancels c ON f.user_id = c.user_id
GROUP BY f.dt
ORDER BY f.dt;
```

### 2. 开通当日取消时间分布

```sql
SELECT
  CASE
    WHEN TIMESTAMPDIFF(MINUTE, b.begin_time, a.create_time) <= 5 THEN '5分钟以内'
    WHEN TIMESTAMPDIFF(MINUTE, b.begin_time, a.create_time) <= 30 THEN '5-30分钟'
    WHEN TIMESTAMPDIFF(MINUTE, b.begin_time, a.create_time) <= 60 THEN '30-60分钟'
    ELSE '超过1小时'
  END AS cancel_speed,
  COUNT(DISTINCT a.user_id) AS cnt
FROM smart_cooker_sg.member_unsubscription a
INNER JOIN smart_cooker_sg.member_users b
  ON a.user_id = b.user_id
  AND DATE(a.create_time) = DATE(b.begin_time)
WHERE DATE(a.create_time) >= '{开始日期}'
  AND DATE(a.create_time) <= '{结束日期}'
GROUP BY cancel_speed
ORDER BY cnt DESC;
```

### 3. 退订原因分布

```sql
SELECT
  reason,
  COUNT(*) AS cnt,
  ROUND(COUNT(*) / SUM(COUNT(*)) OVER() * 100, 2) AS pct
FROM smart_cooker_sg.member_unsubscription
WHERE DATE(create_time) >= '{开始日期}'
  AND DATE(create_time) <= '{结束日期}'
GROUP BY reason
ORDER BY cnt DESC;
```

## 查询注意事项

1. 一个用户可能多次取消（取消 → 重新开通 → 再次取消），分析时注意时间窗口去重
2. `reason` 字段为 int 枚举，具体含义需结合业务确认
3. 取消率分析必须与 member_orders 联动：首购用户作为分母，取消用户作为分子
4. 开通当日取消的用户需要 `DATE(a.create_time) = DATE(b.begin_time)` 条件
