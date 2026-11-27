# 订单域

> 库名：`smart_cooker_sg` | 订单全生命周期：下单、支付、商品明细、退款、评价
>
> **底层明细数据，未经审计，仅供参考。**

## 表间关联关系

```
order (订单主表)
├── order_product (商品明细)      ← ON order_no = order_no
│   └── order_product_ext (扩展)  ← ON order_product.id = order_product_id
├── order_ext (订单扩展)           ← ON order_no = order_no
├── order_refund (退款记录)        ← ON order_no = order_no
├── order_evaluate (评价)          ← ON order_no = order_no
│   └── order_evaluate_commodity   ← ON order_no + commodity_id
├── order_prepay (预支付)          ← ON order_no = order_no
├── order_create_product (下单商品) ← ON order_no = order_no
└── order_pay_adyen (支付单)       ← ON order_no = order_no
```

## 高/中频表（独立文档）

| 表名 | 说明 | 使用频率 | 详细文档 |
|------|------|---------|---------|
| order | 订单主表（最核心） | 极高 | [order.md](order.md) |
| order_product | 订单商品明细 | 极高 | [order_product.md](order_product.md) |
| order_product_ext | 退款/活动标记 | 高 | [order_product_ext.md](order_product_ext.md) |
| order_ext | 订单扩展（session_id、预约） | 中 | [order_ext.md](order_ext.md) |
| order_refund | 退款记录 | 中 | [order_refund.md](order_refund.md) |
| order_evaluate_commodity | 评价商品表 | 中 | [order_evaluate_commodity.md](order_evaluate_commodity.md) |
| order_pay_adyen | Adyen 支付单 | 中 | [order_pay_adyen.md](order_pay_adyen.md) |

## 核心筛选条件（适用所有订单查询）

| 场景 | WHERE 条件 |
|------|-----------|
| 正常销售订单 | `order_mode = 1` |
| 有效交易订单（待取+已完成） | `status IN (7, 8)` |
| 排除取消订单 | `status NOT IN (0, -2, -3, -4)` |
| App 渠道 | `source = 9` |
| 点餐屏渠道 | `source = 5` |
| Grab 外卖 | `source = 8` |
| 排除退款商品 | LEFT JOIN order_product_ext → `order_product_id IS NULL` 或 `is_refund != 1` |
| 排除测试订单 | `order_mode = 1` |
| 金额单位 | 所有金额字段单位为**分**，展示时需 `/100` |

## 低频/未使用表

> 完整 schema 见 [_schemas.md](_schemas.md)

| 表名 | 说明 |
|------|------|
| order_create_product | 下单时商品快照 |
| order_prepay | 预支付信息（微信小程序支付参数） |
| order_pay_* 系列 | 各支付渠道的支付单信息 |
