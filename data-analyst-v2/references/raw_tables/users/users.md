# users — 用户主表

> 库名：`smart_cooker_sg` | SQL 引用：9 个文件 | 使用频率：高
>
> **底层明细数据，未经审计，仅供参考。**

## 核心字段

| 字段名 | 类型 | 说明 | 分析用途 |
|--------|------|------|---------|
| id | bigint | PRI，用户全域主键 | JOIN 其他表的 user_id |
| phone | varchar(128) | 绑定手机号 | 用户去重/匹配 |
| email | varchar(128) | 登录邮箱 | 用户去重/匹配 |
| source | tinyint | 1:微信小程序 2:手机号注册 | 注册渠道分析 |
| come_from | varchar(32) | 来源（对应 point_image_qr） | 渠道归因，`temporary` 为临时用户 |
| company_id | int | 第一次下单商户 id | 商户维度分析 |
| first_point_id | int | 首次支付点位 | 新客首单归因 |
| last_point_id | int | 最后一次下单点位 | 用户活跃点位 |
| com_point | int | 注册来源点位 id | 注册归因 |
| invite_code | varchar(16) | 邀请码 | 裂变分析 |
| again_register | tinyint | 是否重复注册 | 去重标识 |
| first_payment_type | tinyint | 首次支付渠道 10:Adyen 15:CCPP | 支付渠道分析 |
| version_code | varchar(32) | 用户 App 版本号 | 版本分布 |
| status | tinyint | 1:可用 2:禁用 | 有效用户筛选 |
| create_time | timestamp | 注册时间 | 时间维度分析 |
| update_time | timestamp | 更新时间 | - |

## 其他字段

| 字段名 | 类型 | 说明 |
|--------|------|------|
| openid | varchar(255) | 微信 openid |
| unionid | varchar(255) | 微信 unionid |
| nickname | varchar(100) | 昵称 |
| gender | tinyint | 0:未知 1:男 2:女 |
| province / city / country | varchar(32) | 地理信息（多为空） |
| avatarurl | varchar(255) | 头像 |
| phone_region | varchar(64) | 手机号区号 |
| account | varchar(64) | 账号 |
| password | varchar(64) | 密码（不要输出） |
| remark | varchar(128) | 备注 |
| email_rule | varchar(32) | 邮箱发送规则 1:订单 2:促销 |
| share_time | timestamp | 应用商店评价时间 |
| original_phone | varchar(255) | 原始手机号 |
| first_bind_free | int | 首次绑定活动 -1:不送 0:未送 >0:活动id |

## 核心用途

1. **用户注册分析**：按 `create_time` + `source`/`come_from` 统计注册量和渠道分布
2. **裂变用户质量**：`invite_code` 非空的用户为被邀请用户，关联订单表看转化
3. **新客首单归因**：`first_point_id` + `first_payment_type` 定位新客首单点位和支付渠道
4. **点位用户关联**：`last_point_id` IN (点位列表) 快速筛选特定点位的用户群

## 常见 JOIN 模式

```
users.id = order.user_id              -- 用户-订单关联
users.id = member_orders.user_id      -- 用户-会员订单
users.id = activity_invite_record.invite_uid  -- 裂变邀请
users.last_point_id = point.id        -- 用户活跃点位
```

## 关键筛选条件

- **排除临时用户**：`come_from <> 'temporary'`（或 `come_from != 'temporary'`）
- **有效用户**：`status = 1`
- **注册满 N 天**：`DATEDIFF(CURRENT_DATE, create_time) >= N`

## few-shot SQL

### 1. 裂变用户质量分析（注册满 30 天的被邀请用户下单情况）

```sql
SELECT
  u.id AS user_id,
  u.come_from,
  u.create_time AS register_time,
  COUNT(DISTINCT o.order_no) AS order_cnt,
  SUM(o.pay_amount) / 100 AS total_pay_sgd
FROM smart_cooker_sg.users u
LEFT JOIN smart_cooker_sg.`order` o
  ON u.id = o.user_id
  AND o.status IN (2, 7)
WHERE u.come_from <> 'temporary'
  AND u.invite_code IS NOT NULL
  AND DATEDIFF(CURRENT_DATE, u.create_time) >= 30
  AND u.create_time >= '2024-01-01'
GROUP BY u.id, u.come_from, u.create_time
ORDER BY total_pay_sgd DESC
LIMIT 200;
```

### 2. 按点位筛选用户的会员续费率

```sql
SELECT
  u.id AS user_id,
  u.last_point_id,
  mo.status AS member_status,
  mo.start_time,
  mo.end_time
FROM smart_cooker_sg.users u
INNER JOIN smart_cooker_sg.member_orders mo
  ON u.id = mo.user_id
WHERE u.last_point_id IN (/* 点位 id 列表 */)
  AND u.status = 1
ORDER BY mo.start_time DESC;
```

### 3. 新设备激活用户注册来源分布

```sql
SELECT
  u.source,
  u.come_from,
  COUNT(DISTINCT u.id) AS user_cnt
FROM smart_cooker_sg.users u
INNER JOIN smart_cooker_sg.users_device_info d
  ON u.id = d.user_id
WHERE d.create_time >= DATE_SUB(CURRENT_DATE, INTERVAL 30 DAY)
GROUP BY u.source, u.come_from
ORDER BY user_cnt DESC;
```

## 查询注意事项

1. `password` 字段：**禁止在查询结果中输出**
2. `come_from = 'temporary'`：临时用户，分析有效用户时通常排除
3. `again_register = 1`：重复注册用户，统计新客时注意去重
4. 金额字段不在 users 表中，需 JOIN order 或 user_payment_info
5. 用户手机号（phone）已加密存储，不要用于精确匹配
