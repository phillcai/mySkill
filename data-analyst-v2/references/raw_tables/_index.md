# smart_cooker_sg 底层明细表总览

> **注意**：底层明细层数据**未经审计**，仅在指标表和宽表均未命中时作为补充参考。
> 使用前必须明确告知用户数据风险，获得用户确认后方可查询。

## 路由规则

1. 根据用户问题，先在本索引中定位**业务域**
2. 进入对应业务域的明细 MD，查看表结构和字段说明
3. 组装 SQL 时必须带库名前缀：`smart_cooker_sg.表名`

---

## 一、订单域

> 核心：订单全生命周期（下单、支付、商品、退款、评价） → [订单域详细文档](order/_index.md)

| 表名 | 说明 | 使用频率 | 详细文档 |
|------|------|---------|---------|
| order | 订单主表 | 极高 | [order/order.md](order/order.md) |
| order_product | 订单商品明细 | 极高 | [order/order_product.md](order/order_product.md) |
| order_product_ext | 退款/活动标记 | 高 | [order/order_product_ext.md](order/order_product_ext.md) |
| order_ext | 订单扩展（session/超时赔/预约） | 中 | [order/order_ext.md](order/order_ext.md) |
| order_refund | 退款记录表 | 中 | [order/order_refund.md](order/order_refund.md) |
| order_evaluate_commodity | 评价商品表 | 中 | [order/order_evaluate_commodity.md](order/order_evaluate_commodity.md) |
| order_pay_adyen | Adyen 支付单（含线上） | 中 | [order/order_pay_adyen.md](order/order_pay_adyen.md) |
| order_pay_* / 低频表 | 其他支付渠道、下单快照等 | 低 | [order/_index.md](order/_index.md) |

## 二、用户域

> 核心：用户注册、设备、反馈、推送 → [用户域详细文档](users/_index.md)

| 表名 | 说明 | 使用频率 | 详细文档 |
|------|------|---------|---------|
| users | 用户主表 | 高 | [users/users.md](users/users.md) |
| user_feedback_record / detail | 用户反馈 | 中 | [users/user_feedback.md](users/user_feedback.md) |
| users_device_info | 用户设备信息 | 低 | [users/_index.md](users/_index.md) |
| 其他用户表（16 张） | 推送/弹窗/支付/评价等 | 低 | [users/_index.md](users/_index.md) |

## 三、会员域

> 核心：会员订阅、积分、任务 → [会员域详细文档](member/_index.md)

| 表名 | 说明 | 使用频率 | 详细文档 |
|------|------|---------|---------|
| member_orders | 会员订单表 | 极高 | [member/member_orders.md](member/member_orders.md) |
| member_users | 会员用户表 | 高 | [member/member_users.md](member/member_users.md) |
| member_unsubscription | 会员退订原因 | 高 | [member/member_unsubscription.md](member/member_unsubscription.md) |
| 其他会员表（6 张） | 积分/任务/暂停/配置 | 低 | [member/_index.md](member/_index.md) |

## 四、商品域

> 核心：商品信息、套餐、推荐、菜单、价格策略 → [商品域详细文档](commodity/_index.md)

| 表名 | 说明 | 使用频率 | 详细文档 |
|------|------|---------|---------|
| commodity | 商品库（核心字典表） | 高 | [commodity/commodity.md](commodity/commodity.md) |
| menu_commodity | 菜单商品表（桥接） | 高 | [commodity/menu_commodity.md](commodity/menu_commodity.md) |
| commodity_repurchase_adjusted | 商品复购调整转化表 | 中 | [commodity/commodity_repurchase.md](commodity/commodity_repurchase.md) |
| commodity_extend / image / meal / spices | 商品扩展类表 | 低 | [commodity/_index.md](commodity/_index.md) |
| commodity_recommend / recommend_new | 推荐商品 | 低 | [commodity/_index.md](commodity/_index.md) |
| menu / menu_category / menu_point | 菜单管理表 | 低 | [commodity/_index.md](commodity/_index.md) |
| menu_price_strategy / menu_restriction / price_strategy | 价格策略/限制 | 低 | [commodity/_index.md](commodity/_index.md) |

## 五、点位域

> 核心：点位属性、营业时间、停业、告警、外卖、智能订货 → [点位域详细文档](point/_index.md)

| 表名 | 说明 | 使用频率 | 详细文档 |
|------|------|---------|---------|
| point | 点位主表 | 超高(596) | [point/point.md](point/point.md) |
| point_ext | 点位扩展属性 | 高(100) | [point/point_ext.md](point/point_ext.md) |
| point_session_log | 点位 Session 上报 | 中(17) | [point/point_session_log.md](point/point_session_log.md) |
| point_close_log | 点位停业记录 | 低(7) | [point/point_close_log.md](point/point_close_log.md) |
| point_restock_status | 点位补货状态 | 极低(1) | [point/_index.md](point/_index.md) |
| 其他点位表（35+ 张） | 营业时间、告警、外卖、订货等 | 极低(0) | [point/_index.md](point/_index.md) |

## 六、库存域

> 核心：设备库存、门店库存、库存流水 → [库存域详细文档](inventory/_index.md)

| 表名 | 说明 | 使用频率 | 详细文档 |
|------|------|---------|---------|
| inventory_flow | 库存流水记录表 | 超高(43) | [inventory/inventory_flow.md](inventory/inventory_flow.md) |
| inventory_device_shelf | 设备货架库存表 | 高(16) | [inventory/inventory_device_shelf.md](inventory/inventory_device_shelf.md) |
| inventory_point | 门店库存余额表 | 高(13) | [inventory/inventory_point.md](inventory/inventory_point.md) |
| inventory_point_flow | 门店库存流水表 | 低(4) | [inventory/_index.md](inventory/_index.md) |
| inventory_device_package / _bak 表 | 打包袋/备份表 | 未使用(0) | [inventory/_index.md](inventory/_index.md) |

## 七、设备域

> 核心：设备信息、子柜、货道、温度、故障、炒制、升级 → [设备域详细文档](device/_index.md)

| 表名 | 说明 | 使用频率 | 详细文档 |
|------|------|---------|---------|
| ai_device | 智能零售柜主表 | 超高(314) | [device/ai_device.md](device/ai_device.md) |
| ai_device_ext | 设备扩展（电池/SIM/路由器） | 超高(255) | [device/ai_device_ext.md](device/ai_device_ext.md) |
| ai_device_container | 子货柜信息 | 低(9) | [device/_index.md](device/_index.md) |
| device_cook_record | 设备炒制记录 | 低(3) | [device/_index.md](device/_index.md) |
| device_fault_log | 设备故障日志 | 极低(1) | [device/_index.md](device/_index.md) |
| device_error_log | 设备 Ping 异常日志 | 极低(1) | [device/_index.md](device/_index.md) |
| 其他 30+ 张表 | 子柜/货道/屏幕/升级/电机/工艺等 | 极低(0) | [device/_index.md](device/_index.md) |

## 八、央厨/物流域

> 核心：央厨生产、库存、货车配送、分拣 → [央厨/物流域详细文档](logistics/_index.md)

| 表名 | 说明 | 使用频率 | 详细文档 |
|------|------|---------|---------|
| central_kitchen_car | 货车表 | 超高(49) | [logistics/central_kitchen_car.md](logistics/central_kitchen_car.md) |
| central_kitchen_car_task | 货车任务表 | 高(29) | [logistics/central_kitchen_car.md](logistics/central_kitchen_car.md) |
| central_kitchen_expired_stock | 央厨过期库存表 | 高(15) | [logistics/central_kitchen_inventory.md](logistics/central_kitchen_inventory.md) |
| central_kitchen_inventory | 央厨库存表 | 高(8) | [logistics/central_kitchen_inventory.md](logistics/central_kitchen_inventory.md) |
| central_kitchen_production | 央厨生产表 | 高(7) | [logistics/central_kitchen_inventory.md](logistics/central_kitchen_inventory.md) |
| central_kitchen_flow | 央厨流水表 | 高(7) | [logistics/central_kitchen_inventory.md](logistics/central_kitchen_inventory.md) |
| central_kitchen_frame_inventory | 货架库存表 | 高(6) | [logistics/central_kitchen_inventory.md](logistics/central_kitchen_inventory.md) |
| 低频/未使用表（30+ 张） | 仓库/快照/排产/分拣/司机等 | 低/未使用 | [logistics/_index.md](logistics/_index.md) |

## 九、营销域

> 核心：优惠券、礼品卡、活动、广告、邀请 → [营销域详细文档](marketing/_index.md)

| 表名 | 说明 | 使用频率 | 详细文档 |
|------|------|---------|---------|
| activity_order_log | 活动核销日志 | 高(17) | [marketing/activity.md](marketing/activity.md) |
| activity_config | 活动配置 | 高(9) | [marketing/activity.md](marketing/activity.md) |
| activity_point | 活动关联点位 | 高(8) | [marketing/activity.md](marketing/activity.md) |
| activity_invite_record | 邀请活动记录 | 高(7) | [marketing/activity.md](marketing/activity.md) |
| activity_user | 活动指定用户 | 中(4) | [marketing/activity.md](marketing/activity.md) |
| ticket_user | 用户优惠券 | 中(4) | [marketing/ticket.md](marketing/ticket.md) |
| ticket_config | 优惠券配置 | 低(1) | [marketing/ticket.md](marketing/ticket.md) |
| gift_card_* / ad_* / 低频表 | 礼品卡、广告、活动周期等 | 未使用 | [marketing/_index.md](marketing/_index.md) |

## 十、报表域（已预聚合）

> 系统预聚合的报表数据，在 ads/dws 层未命中时可作为补充 → [报表域详细文档](report/_index.md)

| 表名 | 说明 | 使用频率 | 详细文档 |
|------|------|---------|---------|
| report_point_day_v6 | 点位日报V6（最新） | 低(2) | [report/_index.md](report/_index.md) |
| report_point_month_v6 | 点位月报V6（最新） | 低(3) | [report/_index.md](report/_index.md) |
| report_point_hour_v4 | 点位小时报V4 | 低 | [report/_index.md](report/_index.md) |
| report_point_hour_YYYYMM | 点位小时级库存报表（按年月分表） | 低 | [report/_index.md](report/_index.md) |
| report_point_week | 点位周报 | 低 | [report/_index.md](report/_index.md) |
| report_commodity_day_v5 | 商品销售日报V5（最新） | 低 | [report/_index.md](report/_index.md) |
| report_commodity_hour_v4 | 销售商品小时报V4 | 低 | [report/_index.md](report/_index.md) |
| report_user_pay_log | 用户支付统计表 | 低 | [report/_index.md](report/_index.md) |
| report_new_user_pay_log | 用户新客支付统计表 | 低 | [report/_index.md](report/_index.md) |
| report_user_commodity_pay_log | 用户购买商品表 | 低 | [report/_index.md](report/_index.md) |
| report_new_user_commodity_pay_log | 用户新客商品统计表 | 低 | [report/_index.md](report/_index.md) |
| 历史版本（14 张） | point_day v1-v5, month v1/v5, hour v1, commodity_day v1/v2, 配置表等 | 未使用 | [report/_index.md](report/_index.md) |

## 十一、其他系统表

> 运维/配置类表，一般不直接用于数据分析

| 表名 | 说明 |
|------|------|
| admin_user | 后台人员管理 |
| admin_role | 角色权限管理表 |
| admin_menu | 后台页面导航 |
| company | 商户表 |
| brand | 品牌表 |
| sys_dict | 系统字典表 |
| global_translate | 翻译表 |
| lark_user / lark_department | Lark 用户/部门 |
| app_config | App 首页素材 |
| app_upgrage | App 升级表 |
| email_template | 邮件模板 |
| email_send_log | 邮件发送记录 |
| sms_send_log | 短信发送记录 |
| alert_* | 预警相关表 |
| check_* | 点检任务表 |
| device_upgrage* | 设备升级相关 |
| tallyman_* | 理货员任务相关 |
| event_tracking | 埋点需求表 |
| booked_info | 预约记录 |
| news | 品牌动态表 |
| takeaway_order | 外卖订单表 |
| takeaway_grab_account | Grab 外卖商户账户 |

---

## 查询规则

### 必须遵守
- 所有表名必须带库名前缀：`smart_cooker_sg.表名`
- 底层数据**未经审计**，查询前必须获得用户明确确认
- 大表加 LIMIT，避免全表扫描
- 时间字段注意时区（UTC+8）

### 禁止事项
- 禁止执行 DDL/DML
- 禁止未经用户确认直接查底层表
- 禁止将底层数据作为「准确指标」输出（必须标注「仅供参考」）
