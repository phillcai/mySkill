# 营销域

> 库名：`smart_cooker_sg` | 优惠券、礼品卡、活动、广告、邀请
>
> **底层明细数据，未经审计，仅供参考。**

## 表间关联关系

```
活动系列
activity_config (活动配置)
├── activity_order_log (活动核销日志)   ← ON activity_id = activity_config.id
├── activity_point (活动关联点位)       ← ON activity_id = activity_config.id
├── activity_user (活动指定用户)        ← ON activity_id = activity_config.id
├── activity_week (活动周期)            ← ON activity_id = activity_config.id
├── activity_invite_config (邀请活动配置)
│   └── activity_invite_record (邀请记录) ← ON user_id / friend_id
└── activity_reparation_order / _point  ← 超时赔付（关联 ticket_conf_id）

优惠券系列
ticket_config (优惠券配置)
├── ticket_user (用户优惠券)            ← ON ticket_conf_id = ticket_config.id
└── ticket_config_point (优惠券点位)    ← ON ticket_conf_id = ticket_config.id

礼品卡系列
gift_card_config (礼品卡配置)
├── gift_card_user (用户礼品卡)         ← ON card_code = gift_card_config.card_code
├── gift_card_use_order (礼品卡使用记录) ← ON card_id = gift_card_user.id
└── gift_card_activity (礼品卡活动)     ← ON card_code = gift_card_config.card_code

广告系列
ad_material (广告素材)
└── ad_point (广告投放点位)             ← ON ad_id = ad_material.id
```

## 高/中频表（独立文档）

| 表名 | 说明 | 使用频率 | 详细文档 |
|------|------|---------|---------|
| activity_config | 活动配置 | 高(9) | [activity.md](activity.md) |
| activity_order_log | 活动核销日志 | 高(17) | [activity.md](activity.md) |
| activity_point | 活动关联点位 | 高(8) | [activity.md](activity.md) |
| activity_invite_record | 邀请活动记录 | 高(7) | [activity.md](activity.md) |
| activity_user | 活动指定用户 | 中(4) | [activity.md](activity.md) |
| ticket_user | 用户优惠券 | 中(4) | [ticket.md](ticket.md) |
| ticket_config | 优惠券配置 | 低(1) | [ticket.md](ticket.md) |

## 查询规则

| 场景 | 说明 |
|------|------|
| 表名前缀 | `smart_cooker_sg.表名` |
| 金额单位 | 所有金额字段单位为**分**，展示时 `/100` |
| 有效活动 | `activity_config.status = 1` |
| 有效优惠券 | `ticket_config.status = 0`（注意：ticket 系列 0=有效） |
| 已支付核销 | `activity_order_log.status = 1` |
| 优惠券已使用 | `ticket_user.status = 1`（1=已使用） |
| 时区 | UTC+8 |

---

## 低频/未使用表

> 完整 schema 见 [_schemas.md](_schemas.md)

| 表名 | 说明 |
|------|------|
| gift_card_activity | 礼品卡活动 |
| gift_card_config | 礼品卡基础配置 |
| gift_card_user | 用户礼品卡表 |
| gift_card_use_order | 礼品卡使用记录 |
| activity_invite_config | 邀请活动配置 |
| activity_week | 活动周期 |
| ad_material | 广告素材 |
| ad_point | 广告投放点位 |
| ticket_config_point | 优惠券开通点位表 |
