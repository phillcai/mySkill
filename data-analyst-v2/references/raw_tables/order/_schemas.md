# 订单域 — 低频/未使用表 Schema

> 完整字段定义。仅在高频表未命中时参考。

---

### order_create_product

> 下单时商品快照（记录用户下单时选了哪些商品，不受后续出库变更影响）

| 字段名 | 类型 | 说明 |
|--------|------|------|
| order_no | varchar(64) | 订单号 |
| commodity_id | int | 商品ID |
| commodity_name | varchar(64) | 商品名 |
| qty | int | 下单数量 |
| product_price | int | 商品单价-分 |

### order_prepay

> 预支付信息（微信小程序支付参数，一般不用于数据分析）

### order_pay_* 系列

> 各支付渠道的支付单信息，通过 `order_no` 关联订单主表。主要用于支付成功率、支付失败原因分析。

| 支付表 | 支付渠道 |
|--------|---------|
| order_pay_adyen | Adyen 终端刷卡 |
| order_pay_adyen_online | Adyen 在线支付 |
| order_pay_nets | NETS 支付 |
| order_pay_paynow | PayNow 支付 |
| order_pay_stripe | Stripe 支付 |
| order_pay_ccpp | 2C2P 支付 |
| order_pay_school | 校园卡支付 |
