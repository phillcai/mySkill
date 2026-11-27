# 央厨/物流域 — 低频/未使用表 Schema

> 完整字段定义。仅在高频表未命中时参考。

### central_kitchen_warehouse

> 仓库表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int unsigned | 自增id | NO | PRI |
| name | varchar(256) | 仓库名称 | NO | - |
| warehouse_type | int | 仓库类型 1盒菜调料仓库，2:饮料甜品仓库 | NO | - |
| address | varchar(256) | 仓库地址 | NO | - |
| longitude | float | 经度 | NO | - |
| latitude | float | 纬度 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |

---

### central_kitchen_inventory_snapshot

> 央厨库存每日快照表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int unsigned | 自增id | NO | PRI |
| type | int | 类型 1CK库存 2仓库库存 | NO | - |
| day | date | 日期 | NO | MUL |
| commodity_id | int | 商品id | NO | MUL |
| commodity_type | tinyint | 商品类型 1 盒菜 2 米饭 3 调料 4餐具 5饮料 6甜品 7打包袋 | YES | - |
| commodity_name | varchar(64) | 商品名称 | NO | - |
| production_date | varchar(11) | 生产批次 | NO | MUL |
| expired_date | varchar(11) | 过期时间 | YES | - |
| qty | int | 数量 | NO | - |
| lock_qty | int | 已锁定数量 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |

---

### central_kitchen_production_data

> 实际生产库存表（汇总维度：商品+日期，涵盖生产/入库/销售/过期等全链路数量）

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | 自增id | NO | PRI |
| day | date | 日期 | NO | MUL |
| commodity_id | int | 商品id | NO | MUL |
| production_type | int | 1:ck生产 2:oem采购入库 3:esg采购入库 | NO | - |
| commodity_type | int | 商品类型 | NO | - |
| commodity_name | varchar(64) | 商品名称 | NO | - |
| qty | int | 入库数量 | NO | - |
| buy_qty | int | - | NO | - |
| init_qty | int | 初始库存 | NO | - |
| dispose_qty | int | 销货数量 | NO | - |
| total_price | int | 采购总价(分) | YES | - |
| point_sale_qty | int | 点位销售数量 | NO | - |
| point_real_sale_price | int | 点位实际销售金额 | NO | - |
| point_discount_sale_price | int | 点位商品打折前销售金额 | NO | - |
| point_repair_sale_qty | int | 点位销售补单数量 | NO | - |
| test_qty | int | 测试数量 | NO | - |
| point_shelved_qty | int | 点位上架数量 | NO | - |
| point_shelved_qty_old | int | 点位老系统上架数量 | NO | - |
| point_adjust_qty | int | 点位调平数量 | NO | - |
| point_qty | int | 点位库存 | NO | - |
| point_expired_qty | int | 点位过期数量 | NO | - |
| ck_production_qty | int | 央厨生产数量 | NO | - |
| ck_adjust_qty | int | 央厨调平数据 | NO | - |
| point_transfer_out_qty | int | 点位调拨出库数量 | NO | - |
| car_qty | int | 车辆库存数量 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |

---

### central_kitchen_car_point

> 货车配送点位表（车辆→点位映射）

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int unsigned | 自增id | NO | PRI |
| car_id | int | 车id | NO | - |
| point_id | int | 点位id | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |

---

### central_kitchen_car_tallyman

> 货车司机表（车辆→理货员映射）

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int unsigned | 自增id | NO | PRI |
| car_id | int | 车id | NO | - |
| tallyman_id | int | 理货员id | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |

---

### central_kitchen_car_task_ext

> 任务扩展表（清理时间）

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int unsigned | 自增id | NO | PRI |
| task_id | int | 任务id | NO | UNI |
| begin_clear_time | datetime | 开始清理时间 | YES | - |
| end_clear_time | datetime | 结束清理时间 | YES | - |

---

### central_kitchen_car_point_expired_stock

> 货车点位过期库存表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int unsigned | 自增id | NO | PRI |
| car_id | int | 车id | NO | - |
| point_id | int | 点位id | NO | - |
| commodity_id | int | 商品id | NO | - |
| qty | int | 数量 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |
| expired_type | tinyint | 销货类型 6:过期 7:商品破损 9:其他 | NO | - |
| state | tinyint | 销货状态 1:车上待处理 2央厨处理 | NO | - |

---

### central_kitchen_frame

> 央厨货架表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int unsigned | 自增id | NO | PRI |
| type | int | 货架位置 1：高层架 2:低层架 3：蓝箱，4:分拣推车 5车厢 | NO | - |
| support_car_type | varchar(255) | 支持的车类型 1：大货车 2：小货车 | NO | - |
| postion | int | 货架位置 1：央厨 2：货车 3点位 | NO | - |
| name | varchar(255) | 货架名称 | NO | - |
| shelf_rows | int | 货架行数 | NO | - |
| shelf_col | int | 货架列数 | NO | - |
| shelf_max | int | 货道最大数量 | NO | - |
| state | int | 0：空闲 1：占用 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |

---

### central_kitchen_frame_flow

> 货架流水表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int unsigned | 自增id | NO | PRI |
| task_id | int | 任务id | NO | MUL |
| type | int | 点位类型 1：入库，2：出库到点位推车，3：回库到央厨 4：销货 | NO | - |
| car_id | int | 货车id | NO | MUL |
| frame_id | int | 货架id | NO | MUL |
| shelf_id | int | 货架货道id | NO | - |
| commodity_id | int | 商品id | NO | MUL |
| production_date | varchar(256) | 批次 | NO | MUL |
| qty | int | 数量 | NO | - |
| before_qty | int | 原始数量 | NO | - |
| after_qty | int | 原始数量 | NO | - |
| op_point_id | int | 操作点位id | NO | - |
| admin_id | int | 操作人id | NO | - |
| admin_name | varchar(64) | 操作人name | NO | - |
| remark | varchar(500) | 描述 | NO | - |
| create_time | datetime | 创建时间 | NO | MUL |
| update_time | datetime | 更新时间 | YES | - |

---

### central_kitchen_picking_task

> 央厨分拣任务表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int unsigned | 自增id | NO | PRI |
| picking_no | varchar(11) | 分拣单号 | NO | UNI |
| brief_no | varchar(32) | 方便分拣物料制作的简短号码 | YES | - |
| is_esg | tinyint | 是否ESG 0否 1是 | NO | - |
| shift_number | int | 批次: 第1班 第2班 第3班 | NO | - |
| car_id | int | 货车id | NO | MUL |
| car_type | int | 0: 允许所有，1: 大货车，2: 小货车 | YES | - |
| qty | varchar(11) | 分拣数量 sku/number | NO | - |
| qty_limit | int | 分拣单商品数量限制 | YES | - |
| state | int | 分拣状态: -1已删除 1待分拣 2分拣中 3分拣完成 4装车完成 | NO | - |
| point_id | varchar(1024) | 点位id | NO | - |
| frame_ids | varchar(512) | 分拣的货架id | NO | - |
| ext | text | 目前分拣的商品 | NO | - |
| actual_ext | text | 实际分拣的商品 | NO | - |
| bi_ext | text | BI扩展 | NO | - |
| frame_inventory_info | longtext | 货架库存快照 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |
| canceled_by | int | 取消人 | YES | - |
| canceled_at | datetime | 取消时间 | YES | - |

---

### central_kitchen_driver_location

> 司机位置表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint unsigned | id | NO | PRI |
| type | int | 类型: 1回调, 2上报 | NO | - |
| car_id | int | 车id | NO | MUL |
| tallyman_id | int | 理货员id | NO | MUL |
| task_id | int | 任务id | NO | - |
| pre_task_id | int | 上一个任务id | NO | - |
| picking_no | varchar(32) | 分拣单号 | NO | - |
| longitude | float | 经度 | NO | - |
| latitude | float | 纬度 | NO | - |
| report_time | timestamp | 上报时间 | NO | MUL |
| create_time | datetime | 创建时间 | NO | MUL |
| update_time | datetime | 更新时间 | YES | - |

---

### central_kitchen_driver_time

> 司机耗时表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int unsigned | 自增id | NO | PRI |
| task_id | int | 任务id | NO | MUL |
| car_id | int | 货车id | NO | - |
| state | int | 任务状态，源自各任务表的状态 | NO | - |
| admin_id | int | 操作人id | NO | - |
| admin_name | varchar(64) | 操作人姓名 | NO | - |
| remark | varchar(500) | 备注 | NO | - |
| create_time | datetime | 创建时间 | NO | MUL |
| update_time | datetime | 更新时间 | YES | - |
| event_id | int | 事件 3:到达延误 4上架延误 | NO | - |
| delays_type | int | 延误类型 1:大车限速 2:堵车 3:加油 4:下大雨 5:找停车位 6:登记、换牌 7:跳过点位 8:吃饭 9上厕所 10等开门 11交班 12:设备清理 13:整理车辆 99:其他 | NO | - |
| delays_time | varchar(64) | 延误时间 1-3 | NO | - |
| image | varchar(500) | 图片 | NO | - |
| longitude | float | - | NO | - |
| latitude | float | - | NO | - |

---

### central_kitchen_tallyman_operation

> 理货员操作记录

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint unsigned | id | NO | PRI |
| status | int | 状态 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |
| type | int | 类型：1央厨库存 2仓库库存 3车辆库存 | NO | - |
| op_type | int | 1:上架,2:调平,3:销货 | NO | - |
| tallyman_id | int | 理货员id | NO | MUL |
| content | text | 理货商品 | NO | - |
| car_id | int | 车id | NO | - |
| image_list | varchar(3000) | 图片 | NO | - |
| remark | varchar(250) | 备注 | NO | - |
| reason | varchar(128) | 操作原因 | NO | - |
| reason_type | int | 原因类型1:上错货 2:调整商品货道 3:盘点差异 4调拨出入库 5出库后回库 6:过期 7:商品破损 8:新品下架 9:其他 10:上架 | YES | - |

---

### aps_order_delivery

> 订单排产表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint unsigned | - | NO | PRI |
| date | int | 日期 | NO | MUL |
| point_id | bigint | 点位id | NO | MUL |
| device_id | bigint | 设备id | YES | - |
| order_no | varchar(64) | 订单号 | NO | MUL |
| order_user | varchar(255) | 订单用户 | NO | - |
| order_type | int | 0:小程序订单 1:美团外卖，2:饿了么外卖 3:异常单店员下单 4：店员工作餐 | NO | - |
| op_take_code | varchar(64) | 外卖取餐号 | NO | MUL |
| type | int | 1:待生产 2:待打包 3 已出餐 4 订单取消 | NO | - |
| take_code | varchar(32) | 取餐号 | NO | MUL |
| need_user_cooker | int | 0:订单不需要人工生成 1:需要人工产 | NO | - |
| take_time | datetime | 取餐时间，默认支付成功+10分钟 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | NO | - |

---

### aps_order_delivery_products

> 订单排产商品表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint unsigned | - | NO | PRI |
| delivery_id | bigint | 排产表id | NO | MUL |
| order_no | varchar(64) | 订单号 | NO | MUL |
| sku_id | bigint | 标准商品id | YES | - |
| commodity_id | bigint | 商品id | NO | - |
| commodity_name | varchar(64) | 商品名称 | NO | - |
| commodity_image | varchar(256) | 商品图片 | NO | - |
| num | int | 商品数量 | NO | - |
| cooker_num | int | 已炒制商品数量 | NO | - |
| cooker_type | int | 1炒菜机/2微波炉 | NO | - |
| cooker_status | int | cooker_type:1（1:待炒制 2：炒制中 3：待取餐）cooker_type:2（1：待炒制 3：已炒制） | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | NO | - |

---

### central_kitchen_car_frame

> 货车货架关联表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int unsigned | 自增id | NO | PRI |
| car_id | int | 货车id | NO | MUL |
| frame_id | int | 货架id | NO | - |
| picking_no | varchar(11) | 央厨分拣单号 | NO | - |
| shift_number | int | 批次: 第1班 第2班 第3班 | NO | - |
| state | int | 1:预分拣 2:车上 3:央厨待回库 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |

---

### central_kitchen_car_point_copy

> 货车配送点位表(备份)

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int unsigned | 自增id | NO | PRI |
| car_id | int | 车id | NO | - |
| point_id | int | 点位id | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |

---

### central_kitchen_car_point_new

> 货车配送点位表(新)

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int unsigned | 自增id | NO | PRI |
| car_id | int | 车id | NO | - |
| point_id | int | 点位id | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |

---

### central_kitchen_car_point_log

> 货车配送点位分配记录表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int unsigned | 自增id | NO | PRI |
| car_id | int | 车id | NO | - |
| point_id | int | 点位id | NO | - |
| version | bigint | 分配批次 | NO | - |
| is_restock | int | 是否召回 0:未召回 1:召回 | NO | - |
| restock_time | timestamp | 预计缺货时间 | YES | - |
| is_match | int | 是否匹配 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |

---

### central_kitchen_car_restock_navigation

> 导航顺路补货

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int unsigned | 自增id | NO | PRI |
| car_id | int | 车id | NO | - |
| state | int | 1:进行中 2:完成 | NO | - |
| next_point | int | 下一跳的点位 | NO | - |
| point_list | varchar(200) | 待补货点位列表 | NO | - |
| bak_point_list | text | 重计算时点位列表 | NO | - |
| skip_point_list | varchar(200) | 跳过点位列表 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |

---

### central_kitchen_help_point

> 救援点位

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int unsigned | 自增id | NO | PRI |
| car_id | int | 车id | NO | - |
| urgent_point_id | varchar(100) | 点位id逗号分割 | NO | - |
| urgent_point_cnt | int | 点位数 | NO | - |
| is_free | int | 是否空闲 | NO | - |

---

### central_kitchen_other_task_conf

> 货车其他任务配置表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int unsigned | 自增id | NO | PRI |
| state | int | -1废弃 1:有效 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |
| task_name | varchar(128) | 任务名字 | YES | - |
| task_desc | varchar(2000) | 任务描述 | YES | - |
| task_frequency | tinyint | 1:总1次 2:一天一次 3:一周1次 4:一月1次 | NO | - |
| start_time | datetime | 开始时间 | NO | - |
| end_time | datetime | 结束时间 | YES | - |
| point_ids | text | 绑定点位逗号分割 | NO | - |
| point_type | int | 0:全部点位 1:部分点位 | NO | - |
| op_type | int | 特殊操作 1:更新坐标 2更新点位图片 | YES | - |

---

### central_kitchen_other_task_point

> 货车其他任务点位配置表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int unsigned | 自增id | NO | PRI |
| state | int | -1废弃 1:待处理 2处理中 3完成 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |
| task_conf | int | 任务配置 | NO | MUL |
| point_id | int | 点位id | NO | - |
| start_op | datetime | 开始处理时间 | NO | - |
| finish_op | datetime | 完成处理时间 | NO | - |
| op_id | int | 操作人 | NO | - |
| op_name | varchar(64) | 操作人 | NO | - |

---

### central_kitchen_task_log

> 央厨任务日志表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int unsigned | 自增id | NO | PRI |
| task_type | int | 类型 1:央厨分拣任务 2:车辆分拣任务 | NO | - |
| task_id | int | 任务id | NO | MUL |
| state | int | 任务状态，源自各任务表的状态 | NO | - |
| admin_id | int | 操作人id | NO | - |
| admin_name | varchar(64) | 操作人姓名 | NO | - |
| remark | varchar(500) | 备注 | NO | - |
| create_time | datetime | 创建时间 | NO | MUL |
| update_time | datetime | 更新时间 | YES | - |
| bi_ext | text | bi扩展 | NO | - |
| car_ext | text | 车辆扩展 | NO | - |
| batch_no | varchar(32) | - | YES | - |
| car_id | int | 货车id | NO | - |
| reason | varchar(500) | 原因 | NO | - |
| event_type | int | 事件 0其他，1跳过,2开始分拣,3分拣完成,4开始上架,5上架完成 | NO | - |

---

### central_kitchen_task_stock_log

> 央厨任务库存日志

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int unsigned | 自增id | NO | PRI |
| task_id | int | 任务id | NO | MUL |
| car_id | int | 货车id | NO | - |
| event_id | int | 任务状态 1生成分拣单,2开始分拣,3分拣完成,4开始补货,5上架完成 | NO | - |
| create_time | datetime | 创建时间 | NO | MUL |
| point_ext | text | 点位库存 | NO | - |
| batch_no | varchar(32) | - | YES | - |
| point_id | int | - | YES | - |

---

### aps_order_delvery_status

> 排产订单初始化

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint unsigned | - | NO | PRI |
| order_no | varchar(64) | 订单号 | NO | UNI |
| state | tinyint | - | YES | - |
| create_time | datetime | - | YES | - |

---

### allot_train_log

> 天车使用预计log

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | id | NO | PRI |
| order_product_id | int | 制作商品id | NO | - |
| start_time | timestamp | - | NO | - |
| end_time | timestamp | - | NO | - |
| is_out | int | 0：副柜出冷菜 1：出微波仓，2：进微波仓 3 进发热仓 4:出发热仓 | NO | - |
| order_no | varchar(64) | 计算天车的订单号 | NO | - |
| create_time | timestamp | - | NO | MUL |
| craft_time | int | 工艺时长 | YES | - |
| cooker_type | int | 1:F1 2:微波 3:冷菜 | YES | - |

---

### booked_allot_train_logs

> 预约天车使用排单表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | id | NO | PRI |
| device_id | int | 设备id | NO | MUL |
| booked_date | int unsigned | 预约日期 | NO | MUL |
| booked_time | smallint unsigned | 预约开始时间段每半小时分割 | NO | - |
| order_product_id | int | 制作商品id | NO | MUL |
| order_no | varchar(64) | 计算天车的订单号 | NO | MUL |
| take_package | varchar(64) | 订单包裹号 | NO | - |
| craft_time | int | 工艺时长 | YES | - |
| cooker_type | int | 1:F1 2:微波 3:冷菜 | YES | - |
| is_out | tinyint | 0：冷柜取餐到缓存 1：进微波仓 2：出微波仓到打包 3：出微波仓到暂存 4 进发热仓 5:出发热仓到打包 6:出发热仓到暂存 7:暂存到打包 8:打包到出餐 9:副柜出冷菜 | NO | - |
| op_type | tinyint | 0:冷柜天车 1:副柜天车 2:打包台 | YES | - |
| cale_time | timestamp | 计算时间 | NO | - |
| start_time | timestamp | - | NO | - |
| end_time | timestamp | - | NO | - |
| shelf_id | int | 操作货架id或发热仓号 | NO | - |
| real_start_time | timestamp | - | NO | - |
| real_end_time | timestamp | - | NO | - |
| real_shelf_id | int | 实际操作货架id或发热仓号 | NO | - |
| create_time | timestamp | - | NO | MUL |
| update_time | timestamp | - | NO | - |
| org_end_time | timestamp | 原始结束时间 | YES | - |
| org_start_time | timestamp | 原始开始时间 | YES | - |
| booked_start_time | bigint | 预约制作时间 0:非预约 | YES | - |

---

### car_temperature

> 车辆温度记录表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | ID | NO | PRI |
| car_no | varchar(64) | 车牌号 | NO | MUL |
| imei | varchar(64) | 设备IMEI号 | NO | MUL |
| temperature | decimal(10,1) | 温度 | NO | - |
| time | bigint | 温度记录时间戳 | NO | MUL |
| create_time | timestamp | 创建时间 | NO | MUL |

---

### driver_schedule

> 车辆司机排班表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint unsigned | id | NO | PRI |
| car_id | int | 车辆id | NO | MUL |
| week_day | tinyint | 0~6: 周日~周六 | YES | - |
| shift_number | tinyint | 1:白班 2:夜班 | NO | - |
| tallyman_ids | varchar(128) | 理货员id, 逗号分割 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |

---

### sorting_tasks

> 点位分拣任务耗时记录表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | 任务记录ID | NO | PRI |
| task_id | int | - | YES | - |
| batch_no | varchar(50) | 批次编号 | YES | MUL |
| car_number | varchar(50) | 车牌号 | YES | - |
| point_id | int | 点位编号 | YES | MUL |
| current_point | varchar(255) | 当前点位名称 | YES | - |
| previous_point | varchar(255) | 前一个点位名称 | YES | - |
| previous_point_finish_time | datetime | 前一个点位完成补货（上架）时间 | YES | - |
| interval_minutes | float | 当前点位开始分拣与前一点位完成分拣的间隔时长（分钟） | YES | - |
| distance_to_current_point | float | 前一点位到当前点位的距离 | YES | - |
| navigation_time_to_current_point | float | 导航到当前点位所需时间（分钟） | YES | - |
| sorting_start_time | datetime | 开始分拣时间 | YES | MUL |
| sorting_end_time | datetime | 分拣完成时间 | YES | - |
| sorting_duration_minutes | float | 分拣时长（分钟） | YES | - |
| walking_time_to_point | float | 货车步行至点位所需时长（分钟） | YES | - |
| shelving_finish_time | datetime | 点位完成上架时间 | YES | - |
| shelving_duration_minutes | float | 点位上架所需时长（分钟） | YES | - |
| sorting_efficiency | float | 分拣效率（(分拣时长 + 上架时长) / 盒菜数） | YES | - |
| veg_box_count | int | 盒菜数量 | YES | - |
| veg_sku_count | int | 盒菜SKU数量 | YES | - |
| drink_count | int | 饮料数量 | YES | - |
| drink_sku_count | int | 饮料SKU数量 | YES | - |
| dessert_count | int | 甜品数量 | YES | - |
| dessert_sku_count | int | 甜品SKU数量 | YES | - |
| truck_remaining_sku | int | 分拣前货车剩余SKU数量 | YES | - |
| truck_remaining_veg | int | 分拣前货车剩余盒菜数 | YES | - |
| point_remaining_veg_sku | int | 分拣前点位剩余盒菜SKU数量 | YES | - |
| point_remaining_veg | int | 分拣前点位剩余盒菜数 | YES | - |
| point_remaining_drink_sku | int | 分拣前点位剩余饮料SKU数量 | YES | - |
| point_remaining_drink | int | 分拣前点位剩余饮料数 | YES | - |
| point_remaining_dessert_sku | int | 分拣前点位剩余甜品SKU数量 | YES | - |
| point_remaining_dessert | int | 分拣前点位剩余甜品数 | YES | - |
| bak | int | - | YES | - |
| op_name | varchar(64) | - | YES | - |
| snack_count | int | 小吃数量 | YES | - |
| snack_sku_count | int | 小吃SKU数量 | YES | - |
| point_remaining_snack_sku | int | 分拣前点位剩余小吃SKU | YES | - |
| point_remaining_snack | int | 分拣前点位剩余小吃数 | YES | - |

---

### ck_box_commodity_fenjian_log

> CK点位盒菜商品分拣日志表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | ID | NO | PRI |
| req_id | varchar(64) | 请求id | NO | MUL |
| req_car_id | int | 请求时的货车id | NO | MUL |
| req_car_type | int | 请求的货车类型（1: 大货车，2: 小货车） | NO | - |
| req_qty_limit | int | 补货商品数量限制（0：不限制，其他是限制值） | NO | - |
| current_time | varchar(30) | 当前时间 | NO | - |
| commodity_restock_detail | longtext | 分拣详情 | NO | - |
| debug_data | longtext | debug日志 | NO | - |
| status | int | 处理结果（1: 成功，2:失败） | NO | - |
| failed_reason | longtext | 当status==2的时候填充 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 修改时间 | NO | - |
