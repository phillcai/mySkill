# 点位域

> 库名：`smart_cooker_sg` | 点位属性、营业时间、停业、告警、外卖、智能订货、补货、路径规划
>
> **底层明细数据，未经审计，仅供参考。**

## 表间关联关系

```
point (点位主表, 596 SQL)
├── point_ext (扩展属性)          ← ON point.id = point_ext.point_id  (1:1)
├── point_close_log (停业记录)    ← ON point.id = point_close_log.point_id
├── point_session_log (Session)   ← ON point.id = point_session_log.point_id
├── point_business_time (营业时间) ← ON point.id = point_business_time.point_id
├── point_alarm (告警记录)        ← ON point.id = point_alarm.point_id
│   └── point_alarm_operation     ← ON point_alarm.id = alarm_id
├── point_takeaway (外卖配置)     ← ON point.id = point_takeaway.point_id
│   └── point_takeaway_businesstime ← ON point_takeaway.store_id = store_id
├── point_close_log_day (停业按天) ← ON point_close_log.id = log_id
├── point_close_cancel (停业取消)  ← ON point.id = point_close_cancel.point_id
├── point_restock_status (补货状态) ← ON point.id = point_restock_status.point_id
├── point_sale_data_log (销售数据) ← ON point.id = point_sale_data_log.point_id
└── ... 其他低频子表              ← ON point.id = *.point_id
```

## 高/中频表（独立文档）

| 表名 | 说明 | 使用频率 | 详细文档 |
|------|------|---------|---------|
| point | 点位主表（最核心） | 超高(596) | [point.md](point.md) |
| point_ext | 点位扩展属性 | 高(100) | [point_ext.md](point_ext.md) |
| point_session_log | 点位 Session 上报 | 中(17) | [point_session_log.md](point_session_log.md) |
| point_close_log | 点位停业记录 | 低(7) | [point_close_log.md](point_close_log.md) |

## 核心查询规则（适用所有点位查询）

| 场景 | WHERE 条件 |
|------|-----------|
| 排除非监控点位 | `is_monitor = 1` |
| 排除测试点位 | `is_test = 0` |
| 仅营业中点位 | `status = 1` |
| 排除已知测试点位 | `id NOT IN (已知测试点位列表)` |
| 金额单位 | 所有金额/成本字段单位为**分**，展示时需 `/100` |

---

## 低频/未使用表

> 完整 schema 见 [_schemas.md](_schemas.md)

| 表名 | 说明 |
|------|------|
| point_addr | 点位地址补全 |
| point_business_time | 点位营业时间 |
| point_booked_time_conf | 点位可预订时间 |
| point_close_log_day | 点位停业记录按天切割 |
| point_close_cancel | 点位停业取消订单 |
| point_shutdown_data_log | 点位停业明细记录 |
| point_alarm | 点位告警记录 |
| point_alarm_operation | 点位告警操作记录 |
| point_temperature_alarm | 点位温度预警 |
| point_restock_status | 点位补货状态 |
| point_sale_data_log | 点位销售数据记录 |
| point_view_stats | 点位浏览量统计 |
| point_takeaway | 点位外卖配置 |
| point_takeaway_businesstime | 外卖点位营业时间表 |
| point_subsidy_rule | 点位补贴模式 |
| point_gto | 点位GTO提成配置表 |
| point_intelligent_ordering | 点位智能订货记录 |
| point_intelligent_ordering_config | 点位智能订货配置 |
| point_intelligent_ordering_config_setting | 点位智能订货配置setting |
| point_image | 点位图片 |
| point_image_qr | 点位二维码 |
| point_commodity_fenjian_log | 点位商品分拣日志表 |
| point_drink_commodity_fenjian_log | 点位饮料商品分拣日志表 |
| point_commodity_inventory_alarm | 点位商品库存预警限制 |
| point_commodity_wait | 点位商品待上架表 |
| point_purchase_plan | 点位分拣计划 |
| point_purchase_plan_detail | 点位商品分拣计划详情 |
| point_order_mode_log | 点位切换模式日志 |
| point_approval | 点位审批表 |
| point_handle_log | 点位处理记录 |
| point_recall_log | 召回日志表 |
| point_abnormal_order_data_log | 点位异常订单记录 |
| point_skip_day | 点位过滤表 |
| point_adyen_store | 点位Adyen对应门店信息记录 |
| point_google_base | 点位时长记录 |
| point_best_path_log | 点位最优路径 |
| point_priority_log | 点位优先级计算日志表 |
| point_passport_tallyman | 点位通行证理货员 |
| point_video_config | 点位视频监控配置 |
