# member_users — 会员用户表

> 库名：`smart_cooker_sg` | SQL 引用：9 个文件 | 使用频率：高
>
> **底层明细数据，未经审计，仅供参考。**

## 核心字段

| 字段名 | 类型 | 说明 | 分析用途 |
|--------|------|------|---------|
| id | bigint | PRI | - |
| user_id | bigint | 用户 id（UNI） | JOIN 其他表 |
| status | tinyint | 1:有效 -1:失效 | 有效会员筛选 |
| subscription_status | int | 0:未订阅 1:订阅中 -1:已取消 | 当前订阅状态 |
| begin_time | timestamp | 会员开始时间 | 开通时间分析 |
| expire_time | timestamp | 失效时间 | 到期分析 |
| member_type | int | 1:月卡 2:季卡 3:半年卡 | 卡类型分析 |
| next_member_type | int | 下次卡类型 | 升降级分析 |
| pay_way | int | 订阅使用支付方式 id | 支付渠道 |
| pay_success | int | 支付成功次数 | 续费深度 |
| member_saved_price | int | 省多少钱（分） | 会员价值 |
| pause_status | int | 0:正常 1:即将暂停 2:已暂停 | 暂停分析 |
| pause_num | int | 暂停剩余次数 | - |
| pause_day | int | 暂停剩余天 | - |
| pause_begin_time | timestamp | 暂停开始时间 | - |
| pause_end_time | timestamp | 暂停结束时间 | - |
| merge_member | int | 0:默认 1:合并会员订单 2:一元会员 | 会员来源 |
| free_order_no | varchar(64) | 免单订单号 | - |
| free_order_product_id | int | 免单商品 id | - |
| recurring_detail_reference | varchar(500) | 订阅 token | - |
| next_gift_time | timestamp | 下次赠送礼物时间 | - |
| create_time | timestamp | - | - |
| update_time | timestamp | - | - |

## 核心用途

1. **当前有效会员数**：`status = 1 AND subscription_status = 1` 的 DISTINCT user_id 计数
2. **会员取消时间分析**：`begin_time` 与 `member_unsubscription.create_time` 的 TIMESTAMPDIFF 计算开通到取消时长
3. **会员渗透率**：有效会员数 / 总活跃用户数
4. **暂停会员分析**：`pause_status = 2` 筛选已暂停会员

## 常见 JOIN 模式

```
member_users.user_id = users.id                     -- 用户基础信息
member_users.user_id = member_orders.user_id        -- 会员订单
member_users.user_id = member_unsubscription.user_id -- 取消记录
```

## few-shot SQL

### 1. 当前有效会员数

```sql
SELECT COUNT(DISTINCT user_id) AS valid_member_cnt
FROM smart_cooker_sg.member_users
WHERE status = 1
  AND subscription_status = 1;
```

### 2. 按周统计会员数变化

```sql
SELECT
  YEARWEEK(begin_time, 1) AS yw,
  MIN(DATE(begin_time)) AS week_start,
  COUNT(DISTINCT user_id) AS new_member_cnt
FROM smart_cooker_sg.member_users
WHERE status = 1
  AND DATE(begin_time) >= '{开始日期}'
GROUP BY YEARWEEK(begin_time, 1)
ORDER BY yw;
```

### 3. 当日取消会员 — 开通到取消时间分布

```sql
SELECT
  CASE
    WHEN TIMESTAMPDIFF(MINUTE, b.begin_time, a.create_time) <= 5 THEN '5分钟以内'
    WHEN TIMESTAMPDIFF(MINUTE, b.begin_time, a.create_time) <= 30 THEN '5-30分钟'
    WHEN TIMESTAMPDIFF(MINUTE, b.begin_time, a.create_time) <= 60 THEN '30-60分钟'
    WHEN TIMESTAMPDIFF(MINUTE, b.begin_time, a.create_time) <= 1440 THEN '1-24小时'
    ELSE '超过24小时'
  END AS cancel_speed,
  COUNT(DISTINCT a.user_id) AS cnt
FROM smart_cooker_sg.member_unsubscription a
INNER JOIN smart_cooker_sg.member_users b
  ON a.user_id = b.user_id
  AND DATE(a.create_time) = DATE(b.begin_time)
WHERE DATE(a.create_time) = DATE_SUB(CURRENT_DATE, INTERVAL 1 DAY)
GROUP BY cancel_speed
ORDER BY cnt DESC;
```

## 查询注意事项

1. `status` 和 `subscription_status` 组合使用：`status=1 AND subscription_status=1` 才是当前有效订阅
2. 一个用户只有一条 member_users 记录，取消后重新开通会更新同一条
3. `begin_time` 是最近一次开通时间，不是首次开通时间（首次开通需查 member_orders）
4. `member_saved_price` 单位为**分**，展示时需 `/100`
