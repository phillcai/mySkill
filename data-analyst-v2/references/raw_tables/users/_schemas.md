# 用户域 — 低频/未使用表 Schema

> 完整字段定义。仅在高频表未命中时参考。

以下表在 Metabase SQL 库（1185 文件）中引用极少或未被引用，schema 收录于此。

---

### users_device_info

> 用户设备信息（1 个 SQL 引用）

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | bigint | PRI |
| user_id | bigint | 最后绑定的 uid |
| did | varchar(128) | 安卓/iOS 设备唯一 id（UNI） |
| last_login_time | timestamp | 最后登录时间 |
| platform | int | 0:安卓 1:iOS |
| phone_version | varchar(64) | 手机版本 |
| status | tinyint | 状态 |
| create_time | timestamp | - |
| update_time | timestamp | - |

典型用法：按 `did` 分组取最后关联用户，用于设备激活统计。

---

### users_firebase

> 用户 Firebase 推送 Token

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | bigint | PRI |
| user_id | bigint | uid（UNI） |
| firebase_token | varchar(256) | Firebase 用户 token |
| expire_time | bigint | 失效时间戳 |
| status | tinyint | 状态 |
| create_time | timestamp | - |
| update_time | timestamp | - |

---

### users_third_account

> 用户第三方账户（PayPal 等）

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | bigint | PRI |
| user_id | bigint | uid |
| account_type | tinyint | 账户类型 1:PayPal |
| payer_id | varchar(100) | 第三方用户 id |
| email_address | varchar(100) | email |
| name | varchar(128) | name |
| status | tinyint | 1:可用 2:禁用 |
| pay_way | int | 支付方式 id |

---

### users_order_point

> 用户下过单的点位

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | bigint | PRI |
| user_id | bigint | uid |
| point_id | bigint | 点位 id |
| order_time | timestamp | 下单时间 |

---

### users_evaluate

> 用户评价表（订单级评价建议使用 order_evaluate_commodity）

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | bigint | PRI |
| status | int | - |
| create_time | datetime | 创建时间 |
| update_time | timestamp | - |
| content | varchar(2000) | 评价内容 |
| user_id | bigint | 用户 id |

---

### user_email_config

> 用户邮件接收配置

| 字段名 | 类型 | 说明 |
|--------|------|------|
| user_id | int | PRI |
| email_type | tinyint | PRI，1:订单消息 2:促销信息 |
| state | tinyint | 0:已订阅 1:未订阅 |

---

### user_payment_info

> 用户支付汇总统计

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | bigint | PRI |
| user_id | int | UNI |
| last_point_id | int | 最后一次下单点位 |
| first_point_id | int | 首次下单点位 |
| total_amount | int | 总计支付金额（分） |
| total_amount_tax | int | 总计支付税费（分） |
| total_num | int | 总支付订单数 |
| total_amount_month | int | 31 天内支付金额（分） |
| total_num_month | int | 31 天内支付笔数 |
| total_refund | int | 总计退款金额（分） |
| first_pay_time | timestamp | 首次支付时间 |
| last_pay_time | timestamp | 最后支付时间 |
| last_payment_type | varchar(128) | 最后支付方式 |
| last_payment_id | int | 最后支付 id |

---

### users_push_conf

> 推送任务配置

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | bigint | PRI |
| status | int | 1:有效 -1:失效 |
| title | varchar(256) | 任务标题 |
| user_type | int | 用户画像 0:全部用户 |
| subject | varchar(256) | 推送标题 |
| body | varchar(2000) | 推送内容 |
| week | varchar(200) | 周几（all:所有） |
| minute | varchar(16) | 分钟（10:01） |
| send_type | int | 0:全平台 1:email 2:firebase 3:短信 |
| push_type | int | 1:提醒 2:营销 3:权益 |
| event_type | int | 1:定时 2:续费 3:扣款失败 4:取餐后 5:flashDeal |

---

### users_push_record

> 推送发送记录

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | bigint | PRI |
| push_conf_id | int | 配置 id |
| user_id | bigint | 用户 id |
| push_status | int | 1:成功 -1:失败 |
| send_type | tinyint | 1:email 2:firebase 3:短信 |

---

### users_push_unsubscribe

> 推送退订记录

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | bigint | PRI |
| push_conf_id | int | 配置 id |
| user_id | bigint | 用户 id |

---

### users_pop_conf

> 弹窗配置

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | bigint | PRI |
| status | int | 1:有效 -1:失效 |
| title | varchar(256) | 弹窗标题 |
| pop_type | mediumint | 1:新发券 2:券快到期 3:权益快到期 4:甜品未用 |
| expire_day | mediumint | 距到期天数 |
| jump_url | varchar(256) | 跳转 URL |
| valid_begin_time | timestamp | 开始有效时间 |
| valid_end_time | timestamp | 最晚有效时间 |
| join_user | int | 1:全部 2:指定 4:付费会员 5:非付费 6:新用户 |
| point_type | int | 0:全部点位 1:部分点位 |
| pop_num | int | 推送周期 1:永久1次 2:一周1次 3:一月1次 |

---

### users_pop_point

> 弹窗关联点位

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | bigint | PRI |
| point_id | int | 点位 id |
| conf_id | int | 弹窗配置 id |

---

### users_pop_user

> 弹窗用户回复

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | bigint | PRI |
| status | int | 0:未回复 1:已回复 |
| user_id | bigint | 用户 id |
| conf_id | int | 配置 id |
| event_id | int | 事件 id（优惠券/活动） |
| event_type | int | 1:优惠券 3:活动 |
| ack_time | timestamp | 回复时间 |
| pop_day | varchar(32) | 时间 |
| pop_type | int | 弹窗类型 |

---

### users_alert_record

> 用户提醒记录（到货/开业提醒）

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | bigint | PRI |
| point_id | int | 点位 id |
| status | int | 1:待处理 2:已处理 |
| alert_type | tinyint | 1:到货提醒 2:开业提醒 |
| commodity_id | int | 商品 id |
| user_id | int | 用户 id |

---

### users_search_order_record

> 用户搜索订单记录（点餐屏场景）

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | bigint | PRI |
| op_type | tinyint | 1:搜索 2:取走 |
| phone_region | varchar(64) | 手机号区号 |
| phone | varchar(128) | 手机号 |
| request | varchar(4000) | 请求内容 |
| response | varchar(4000) | 响应内容 |
| device_id | int | 设备 id |

---

### user_adyen_store_pay_log

> 用户 Adyen 存卡操作记录

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | bigint | PRI |
| user_id | int | 用户 id |
| pay_token_id | varchar(64) | 存卡 token |
| card_brand | varchar(64) | 卡品牌 |
| card_bin | varchar(64) | 卡号 |
| is_delete | int | 是否删除 |

---

### user_ccpp_cards

> CCPP 用户 Token 表

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | bigint | PRI |
| user_id | bigint | uid |
| customer_token | varchar(500) | token |
| card_last4 | varchar(4) | 卡号后 4 位 |
| card_brand | varchar(20) | 卡品牌 |
| status | tinyint | 1:有效 -1:失效 |
| account_no | varchar(64) | - |
