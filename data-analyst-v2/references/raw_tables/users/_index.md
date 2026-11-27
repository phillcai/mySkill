# 用户域

> 库名：`smart_cooker_sg` | 用户注册信息、设备信息、反馈、推送、弹窗
>
> **底层明细数据，未经审计，仅供参考。**

## 表间关系

```
users (用户主表)
├── users_device_info        — user_id → users.id
├── users_firebase           — user_id → users.id
├── users_third_account      — user_id → users.id
├── users_order_point        — user_id → users.id
├── users_evaluate           — user_id → users.id
├── user_feedback_record     — user_id → users.id
│   └── user_feedback_detail — user_id + feedback_type 关联
├── user_email_config        — user_id → users.id
├── user_payment_info        — user_id → users.id
├── users_push_conf          — 推送任务配置（不直接关联用户）
│   ├── users_push_record    — push_conf_id + user_id
│   └── users_push_unsubscribe — push_conf_id + user_id
├── users_pop_conf           — 弹窗配置（不直接关联用户）
│   ├── users_pop_point      — conf_id → pop_conf.id
│   └── users_pop_user       — conf_id + user_id
├── users_alert_record       — user_id → users.id
├── users_search_order_record — 按手机号关联
├── user_adyen_store_pay_log — user_id → users.id
└── user_ccpp_cards          — user_id → users.id
```

## 高/中频表（独立文档）

| 表名 | 说明 | 使用频率 | 详细文档 |
|------|------|---------|---------|
| users | 用户主表 | 高 | [users.md](users.md) |
| user_feedback_record / detail | 用户反馈 | 中 | [user_feedback.md](user_feedback.md) |

## 低频/未使用表

> 完整 schema 见 [_schemas.md](_schemas.md)

| 表名 | 说明 |
|------|------|
| users_device_info | 用户设备信息 |
| users_firebase | 用户 Firebase 推送 Token |
| users_third_account | 用户第三方账户（PayPal 等） |
| users_order_point | 用户下过单的点位 |
| users_evaluate | 用户评价表 |
| user_email_config | 用户邮件接收配置 |
| user_payment_info | 用户支付汇总统计 |
| users_push_conf | 推送任务配置 |
| users_push_record | 推送发送记录 |
| users_push_unsubscribe | 推送退订记录 |
| users_pop_conf | 弹窗配置 |
| users_pop_point | 弹窗关联点位 |
| users_pop_user | 弹窗用户回复 |
| users_alert_record | 用户提醒记录（到货/开业） |
| users_search_order_record | 用户搜索订单记录（点餐屏） |
| user_adyen_store_pay_log | 用户 Adyen 存卡操作记录 |
| user_ccpp_cards | CCPP 用户 Token 表 |

## 查询规则

- 所有表名必须带库名前缀：`smart_cooker_sg.表名`
- 底层数据**未经审计**，查询前必须获得用户明确确认
- `users.id` 是全域用户主键，其他用户表通过 `user_id` 关联
- 注意：`users.come_from = 'temporary'` 为临时用户，分析时通常排除
- 金额字段（user_payment_info）单位为**分**，展示时需 `/100`
