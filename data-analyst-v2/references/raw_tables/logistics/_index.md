# 央厨/物流域

> 库名：`smart_cooker_sg` | 央厨生产、库存、货车配送、分拣、排产
>
> **底层明细数据，未经审计，仅供参考。**

## 表间关联关系

```
central_kitchen_car (货车)
├── central_kitchen_car_task (货车任务)          ← ON car_id = car_id
│   ├── central_kitchen_car_task_ext (任务扩展)  ← ON task_id = id
│   └── central_kitchen_task_log (任务日志)      ← ON task_id = task_id
├── central_kitchen_car_point (配送点位)          ← ON car_id = car_id
├── central_kitchen_car_tallyman (货车司机)       ← ON car_id = car_id
├── central_kitchen_car_frame (货架关联)          ← ON car_id = car_id
├── central_kitchen_expired_stock (过期库存)      ← ON car_id = car_id
├── central_kitchen_driver_location (司机位置)    ← ON car_id = car_id
└── central_kitchen_driver_time (司机耗时)        ← ON car_id = car_id (via task)

central_kitchen_inventory (央厨库存)
├── central_kitchen_production (生产记录)         ← ON commodity_id + production_date
├── central_kitchen_flow (央厨流水)               ← ON commodity_id + production_date
├── central_kitchen_frame_inventory (货架库存)    ← ON commodity_id + frame_id
└── central_kitchen_inventory_snapshot (库存快照)  ← ON commodity_id + day

central_kitchen_frame (货架)
├── central_kitchen_frame_inventory (货架库存)    ← ON frame_id = id
└── central_kitchen_frame_flow (货架流水)          ← ON frame_id = frame_id

aps_order_delivery (排产)
└── aps_order_delivery_products (排产商品)        ← ON delivery_id = id
```

## 高/中频表（独立文档）

| 表名 | 说明 | 使用频率 | 详细文档 |
|------|------|---------|---------|
| central_kitchen_car | 货车表 | 超高(49) | [central_kitchen_car.md](central_kitchen_car.md) |
| central_kitchen_car_task | 货车任务表 | 高(29) | [central_kitchen_car.md](central_kitchen_car.md) |
| central_kitchen_expired_stock | 央厨过期库存表 | 高(15) | [central_kitchen_inventory.md](central_kitchen_inventory.md) |
| central_kitchen_inventory | 央厨库存表 | 高(8) | [central_kitchen_inventory.md](central_kitchen_inventory.md) |
| central_kitchen_production | 央厨生产表 | 高(7) | [central_kitchen_inventory.md](central_kitchen_inventory.md) |
| central_kitchen_flow | 央厨流水表 | 高(7) | [central_kitchen_inventory.md](central_kitchen_inventory.md) |
| central_kitchen_frame_inventory | 货架库存表 | 高(6) | [central_kitchen_inventory.md](central_kitchen_inventory.md) |
| car_temperature | 车辆温度记录表 | 未使用(0) | 见本文件下方 |
| driver_schedule | 车辆司机排班表 | 未使用(0) | 见本文件下方 |
| sorting_tasks | 点位分拣任务耗时记录表 | 未使用(0) | 见本文件下方 |
| ck_box_commodity_fenjian_log | CK点位盒菜商品分拣日志表 | 未使用(0) | 见本文件下方 |

---

## 低频/未使用表

> 完整 schema 见 [_schemas.md](_schemas.md)

| 表名 | 说明 |
|------|------|
| central_kitchen_warehouse | 仓库表 |
| central_kitchen_inventory_snapshot | 央厨库存每日快照表 |
| central_kitchen_production_data | 实际生产库存表 |
| central_kitchen_car_point | 货车配送点位表 |
| central_kitchen_car_tallyman | 货车司机表 |
| central_kitchen_car_task_ext | 任务扩展表（清理时间） |
| central_kitchen_car_point_expired_stock | 货车点位过期库存表 |
| central_kitchen_frame | 央厨货架表 |
| central_kitchen_frame_flow | 货架流水表 |
| central_kitchen_picking_task | 央厨分拣任务表 |
| central_kitchen_driver_location | 司机位置表 |
| central_kitchen_driver_time | 司机耗时表 |
| central_kitchen_tallyman_operation | 理货员操作记录 |
| aps_order_delivery | 订单排产表 |
| aps_order_delivery_products | 订单排产商品表 |
| central_kitchen_car_frame | 货车货架关联表 |
| central_kitchen_car_point_copy | 货车配送点位表(备份) |
| central_kitchen_car_point_new | 货车配送点位表(新) |
| central_kitchen_car_point_log | 货车配送点位分配记录表 |
| central_kitchen_car_restock_navigation | 导航顺路补货 |
| central_kitchen_help_point | 救援点位 |
| central_kitchen_other_task_conf | 货车其他任务配置表 |
| central_kitchen_other_task_point | 货车其他任务点位配置表 |
| central_kitchen_task_log | 央厨任务日志表 |
| central_kitchen_task_stock_log | 央厨任务库存日志 |
| aps_order_delvery_status | 排产订单初始化 |
| allot_train_log | 天车使用预计log |
| booked_allot_train_logs | 预约天车使用排单表 |
| car_temperature | 车辆温度记录表 |
| driver_schedule | 车辆司机排班表 |
| sorting_tasks | 点位分拣任务耗时记录表 |
| ck_box_commodity_fenjian_log | CK点位盒菜商品分拣日志表 |
