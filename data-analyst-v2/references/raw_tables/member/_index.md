# 会员域

> 库名：`smart_cooker_sg` | 会员订阅、积分、任务、退订
>
> **底层明细数据，未经审计，仅供参考。**

## 表间关系

```
member_users (会员用户表 — 会员状态/开通时间)
├── member_orders          — user_id，会员订阅订单（首购/续费/取消）
├── member_unsubscription  — user_id，退订原因
├── member_users_scores    — user_id，积分余额
│   └── member_users_scores_record — user_id + order_no，积分流水
├── member_users_task      — user_id，会员任务完成情况
└── member_users_pause_record — user_id，暂停记录

member_company (会员商户配置 — 积分规则/卡价格)
member_point_scores (点位积分汇总)
```

## 核心分析场景

1. **会员续费率**：member_orders 按 subscription_type 区分首购(0)/续费(2)，DATEDIFF 定义续费窗口
2. **会员取消率**：member_unsubscription + member_orders 联动，TIMESTAMPDIFF 计算开通到取消时长
3. **会员数统计**：member_users WHERE status=1 AND subscription_status=1
4. **会员收入**：member_orders WHERE status=1，SUM(amount)/100

## 高/中频表（独立文档）

| 表名 | 说明 | 使用频率 | 详细文档 |
|------|------|---------|---------|
| member_orders | 会员订单表 | 极高（23 文件） | [member_orders.md](member_orders.md) |
| member_users | 会员用户表 | 高（9 文件） | [member_users.md](member_users.md) |
| member_unsubscription | 会员退订原因 | 高（8 文件） | [member_unsubscription.md](member_unsubscription.md) |

## 低频/未使用表

> 完整 schema 见 [_schemas.md](_schemas.md)

| 表名 | 说明 |
|------|------|
| member_users_scores | 会员积分余额表 |
| member_users_scores_record | 会员积分流水 |
| member_users_task | 会员任务表 |
| member_users_pause_record | 会员暂停记录表 |
| member_company | 会员商户配置表 |
| member_point_scores | 点位积分汇总表 |

## 查询规则

- 所有表名必须带库名前缀：`smart_cooker_sg.表名`
- 金额字段单位为**分**，展示时需 `/100`
- `member_orders.status`：0=创建 1=支付完成 2=支付取消，有效订单 status=1
- `member_orders.subscription_type`：0=首购 2=续费，是续费率分析的核心字段
- `member_users.subscription_status`：0=未订阅 1=订阅中 -1=已取消
