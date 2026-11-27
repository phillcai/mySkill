# 设备域 — 低频/未使用表 Schema

> 完整字段定义。仅在高频表未命中时参考。

### ai_device_container

> 智能零售柜-子货柜信息（9 SQL）

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | - | NO | PRI |
| device_id | int | 智能零售柜id | NO | MUL |
| container_type | int | 子柜类型 1冷柜,3:调料柜 | YES | - |
| status | int | 状态 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | timestamp | - | NO | - |
| container_name | varchar(32) | 子柜名字 | NO | - |

### ai_device_container_shelf

> 子柜-货道配置

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | - | NO | PRI |
| device_id | int | 设备id | NO | - |
| container_id | int | 子柜自增id | NO | MUL |
| shelf_type | int | 货道类型1:大盒 2:小盒 4餐具 3大料 5 中料 6小料 | YES | - |
| shelf_types | varchar(256) | 上架货道规格 1:大盒(Z) 4:餐具(A) 8:花生，辣椒(B) 9:黑汁(C) 10:萝卜(D) 11:鸡胸肉(E) 12:莎莎酱(N) 13:水(F) 14:高瘦饮料(G) 15:高瘦碳酸饮料(H) 16:正常高饮料(I) 17:正常高碳酸饮料(J) 18:红牛(K) 19:甜品(L) 20:大福(M) 21:盒装高廋饮料(O) 22:塑料方饮料(P) 23:大包酱汁(Q) 24:三明治(R) | NO | - |
| shelf_id | int | 货道id(连续) | NO | - |
| channel_num | int | 通道号(1-100 不连续) | NO | - |
| status | int | 货道状态 0可用 1不可用 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | timestamp | - | NO | - |
| lane_type | int | 0:弹簧 1推板 | YES | - |

### ai_device_container_shelf_copy

> 子柜-货道配置(备份)

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | - | NO | PRI |
| device_id | int | 设备id | NO | - |
| container_id | int | 子柜自增id | NO | MUL |
| shelf_type | int | 货道类型1:大盒 2:小盒 4餐具 3大料 5 中料 6小料 | YES | - |
| shelf_id | int | 货道id(连续) | NO | - |
| channel_num | int | 通道号(1-100 不连续) | NO | - |
| status | int | 货道状态 0可用 1不可用 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | timestamp | - | NO | - |

### ai_device_container_temperature

> 智能零售柜-子柜温度记录

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | - | NO | PRI |
| device_id | int | 智能零售柜id | NO | MUL |
| container_type | int | 子柜类型 1冷柜,2:调料柜 | YES | - |
| container_id | int | 子柜id | NO | - |
| status | int | 状态 | NO | - |
| create_time | datetime | 创建时间 | NO | MUL |
| update_time | timestamp | - | NO | - |
| temperature | decimal(10,1) | 温度 | NO | - |
| event_type | tinyint | 事件1:常规 2:开关门，3:上架,4:销货，5:调平 | NO | - |

### ai_device_screen

> 设备点餐屏表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | 自增id | NO | PRI |
| status | int | 0:正常运行，1：调试中 2：维护中 3：临时下线 4：下线（删除） | NO | - |
| bind_time | timestamp | - | YES | - |
| create_time | timestamp | - | NO | - |
| update_time | timestamp | - | NO | - |
| imei | varchar(64) | 设备imei码 | NO | UNI |
| device_id | int | 绑定的一体机设备id | NO | - |
| point_id | int | 点位id | NO | MUL |
| version_code | varchar(50) | 当前版本号 | NO | - |
| screen_id | int | 设备屏幕id | NO | MUL |
| device_key | varchar(32) | 设备密钥 | YES | - |
| screen_type | int | 屏幕1:广告屏，2：点餐屏 | NO | - |
| heartbeat_time | timestamp | 心跳时间 | NO | - |
| is_default | tinyint | 默认绑定设备 | YES | - |

### ai_device_storage_box

> 设备-丰巢柜

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | 设备id | NO | PRI |
| device_id | int | 智能零售柜id | NO | MUL |
| status | int | 状态 | NO | - |
| create_time | timestamp | - | NO | - |
| update_time | timestamp | - | NO | - |
| shelf_id | int | 货道id | NO | - |
| mapping_code | int | 映射码 | YES | - |
| putin_time | timestamp | 放入时间 | NO | - |
| order_no | varchar(64) | 订单号 | NO | - |

### ai_device_tag

> 设备标签

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int unsigned | - | NO | PRI |
| device_id | int | 设备id | NO | MUL |
| tag_id | int | 标签id | NO | MUL |

### ai_device_light_plan

> 智能零售柜节能计划

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | - | NO | PRI |
| status | int | - | NO | - |
| create_time | timestamp | - | NO | - |
| update_time | timestamp | - | NO | - |
| device_id | int | 设备id | NO | MUL |
| week_day | varchar(30) | 周几 | NO | - |
| begin_time | varchar(30) | 开始时间 | NO | - |
| end_time | varchar(30) | 结束时间 | NO | - |

### ai_device_preheat_plan

> 智能零售柜预热计划

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | - | NO | PRI |
| status | int | - | NO | - |
| create_time | timestamp | - | NO | - |
| update_time | timestamp | - | NO | - |
| device_id | int | 设备id | NO | MUL |
| week_day | varchar(30) | 周几 | NO | - |
| begin_time | varchar(30) | 开始时间 | NO | - |
| end_time | varchar(30) | 结束时间 | NO | - |
| cook_num | tinyint | 炒菜仓数量 | NO | - |

### ai_device_preheat_plan_log

> 预热计划执行日志

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| status | int | 状态：1发送中，2已接收 | NO | - |
| create_time | timestamp | - | NO | - |
| update_time | timestamp | - | NO | - |
| device_id | int | 设备id | NO | MUL |
| plan_time | varchar(30) | 计划时间 | NO | - |
| cook_num | tinyint | 炒菜仓数量 | NO | - |
| cur_day | varchar(16) | 日期 | NO | - |
| send_num | int | 发送次数 | NO | - |

### device_cook_record

> 设备炒制记录（3 SQL）

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint unsigned | id | NO | PRI |
| cook_record_id | varchar(32) | 炒制记录id对应order_product.id | NO | UNI |
| product_id | bigint | 菜品id | NO | - |
| product_name | varchar(255) | 菜品名称 | YES | - |
| device_number | varchar(32) | 虚拟设备编码 | NO | MUL |
| status | int | 炒制状态1:开始炒制,2：炒制完成,3炒制失败 | NO | - |
| create_time | datetime | 创建时间 | NO | MUL |
| update_time | datetime | 更新时间 | YES | - |
| cook_number | tinyint | 炒菜仓 | NO | - |
| begin_time | datetime | 开始炒制时间 | NO | - |
| finish_time | datetime | 完成炒制时间 | NO | - |
| take_out_time | datetime | 取出时间 | NO | - |
| cook_second | int | 炒制时间秒 | NO | - |
| craft_history | varchar(256) | 工艺历史 | NO | - |
| craft_dishes_id | bigint | 工艺id | NO | - |
| craft_dishes_second | int | 工艺时长-秒 | NO | - |
| order_no | varchar(32) | 订单号 | NO | - |
| cooker_type | tinyint | 1:发热仓 2:微波仓 | YES | - |

### device_cook_record_log

> 设备炒制监控记录

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint unsigned | id | NO | PRI |
| cook_record_id | varchar(32) | 炒制记录id对应order_product.id | NO | MUL |
| cook_number | int | 仓位 | NO | - |
| tmpt | int | 上温度 | NO | - |
| tmptr | int | 下温度 | NO | - |
| power | int | 功率 | NO | - |
| state | int | - | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| powerr | int | 下功率 | NO | - |

### device_fault_log

> 设备故障日志（1 SQL）

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | - | NO | PRI |
| status | int | 0:待处理，1：已处理，-1：已删除 | NO | - |
| create_time | timestamp | - | NO | - |
| update_time | timestamp | - | NO | - |
| fault_code | varchar(32) | 8位故障代码 | NO | - |
| fault_position | varchar(11) | 故障位置 | NO | - |
| device_id | int | 设备id | NO | MUL |
| operation_name | varchar(32) | 操作人 | NO | - |
| operation_time | timestamp | 操作时间 | NO | - |
| remark | varchar(256) | 备注 | NO | - |
| position_list | varchar(5000) | 设备位置商品快照 | NO | - |
| run_param | varchar(5000) | 运行参数 | NO | - |

### device_error_log

> 设备ping异常日志（1 SQL）

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| status | int | 1:待处理，2：已处理，-1：已删除 | NO | - |
| create_time | timestamp | - | NO | MUL |
| update_time | timestamp | - | NO | - |
| error_code | int | 错误码 | NO | - |
| device_id | int | 设备id | NO | MUL |
| operation_name | varchar(32) | 操作人 | NO | - |
| operation_time | timestamp | 操作时间 | NO | - |
| remark | varchar(256) | 备注 | NO | - |
| position_list | varchar(15000) | - | NO | - |
| recover_time | timestamp | 恢复时间 | NO | - |
| point_id | int | 点位id | NO | - |
| version_code | varchar(20) | 取餐屏版本号 | NO | - |
| main_version | varchar(200) | 主控版本 | NO | - |
| hot_version | varchar(200) | 发热仓版本 | NO | - |

### device_total_power

> 设备总KW（1 SQL）

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | - | NO | PRI |
| status | int | - | NO | - |
| create_time | timestamp | - | NO | MUL |
| update_time | timestamp | - | NO | - |
| device_id | int | 设备id | NO | MUL |
| total_power | varchar(32) | 总功率 | NO | - |
| total_wave_power | varchar(32) | 微波电表总功率 | YES | - |

### device_workinfo

> 设备当前工作信息

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | - | NO | PRI |
| status | int | - | NO | - |
| create_time | timestamp | - | NO | - |
| update_time | timestamp | - | NO | - |
| device_id | int | 设备id | NO | MUL |
| position_list | varchar(15000) | 设备位置商品快照 | NO | - |

### device_motor_cate

> 设备电机分类

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | id | NO | PRI |
| cate_title | varchar(64) | 分类名称 | NO | - |
| status | int | 状态 1:启用 2:禁用 | YES | - |
| sort | int | 排序 | YES | - |
| create_time | timestamp | - | NO | - |
| update_time | timestamp | - | NO | - |

### device_motor_config

> 设备电机配置

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | id | NO | PRI |
| cate_id | int | 分组id | NO | MUL |
| title | varchar(64) | 电机名称 | NO | - |
| code_list | varchar(5000) | 电机操作信令 | NO | - |
| instruction_type | int | 对应mcu指令id 5:单控 6双控 | YES | - |
| device_type | int | 设备类型 0:主控 1:发热仓 2:出餐柜 | YES | - |
| device_addr | int | 设备地址0x00 – 0x0f | YES | - |
| control_num | int | - | YES | - |
| repeat_by_device | int | 设备关联0:不关联，1:关联微波仓 | YES | - |
| status | int | 状态 1:启用 2:禁用 | YES | - |
| sort | int | 排序 | YES | - |
| create_time | timestamp | - | NO | - |
| update_time | timestamp | - | NO | - |

### device_operate_log

> 设备操作记录表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| status | int | 状态 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | timestamp | - | NO | - |
| device_id | int | 设备id | NO | MUL |
| target_type | int | 1-发热仓操作,2-微波仓操作,3-主控,4-app只记录远程,5-丰巢柜,6-暂存位,7-冷副柜暂停/启用,8-冷柜货道,9-调料柜货道,11-内置调料柜货道 12-输码取餐 | NO | - |
| target_value | int | 对应type详见文档 | NO | - |
| op_value | int | 几号仓或货道 | NO | - |
| report_time | datetime | 时间 | NO | - |
| op_name | varchar(32) | 操作人 | NO | - |
| remark | varchar(256) | - | NO | - |

### device_mcu_log

> MCU日志

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | - | NO | PRI |
| status | int | - | NO | - |
| create_time | timestamp | - | NO | - |
| update_time | timestamp | - | NO | - |
| device_id | int | 设备id | NO | MUL |
| run_param | text | 运行参数 | NO | - |

### device_mqtt_log

> 设备发送MQTT记录表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| param | varchar(10000) | 发送内容 | NO | - |
| status | int | 状态 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | timestamp | - | NO | - |
| mqtt_type | varchar(64) | - | NO | - |
| device_id | varchar(32) | 绑定的一体机设备id | NO | MUL |
| admin_name | varchar(64) | - | NO | - |

### device_test_mcu

> 设备喷墨记录

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | id | NO | PRI |
| device_id | int | device_id | NO | MUL |
| event_type | varchar(20) | event_type | NO | - |
| msg_type | varchar(20) | msg_type | NO | - |
| type_id | int | type_id | YES | - |
| create_time | bigint | - | NO | - |
| update_time | bigint | - | NO | - |
| maping_code | int | - | YES | - |
| num | int | - | YES | - |

### device_upgrage

> 设备升级表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint unsigned | ID | NO | PRI |
| type | tinyint(1) | 1 按设备升级 2:全部升级 | NO | - |
| device_id | varchar(50) | 设备id(一体机id或点餐屏id) | NO | MUL |
| device_type | int | 0:自研柜 1:A1-app 2:X1 ,4:新加坡点餐屏 | YES | - |
| app_type | int | 1.apk 2.发热仓固件,3:主控 | YES | - |
| version_code | varchar(256) | 升级后app版本号 | NO | - |
| is_force | tinyint(1) | 是否强制 | NO | - |
| url | varchar(255) | 升级包地址 | NO | - |
| apk_md5 | varchar(32) | 升级包md5值 | NO | - |
| version_id | bigint | 版本id | YES | - |
| address | int | 地址：如发热仓序号 | NO | - |
| state | tinyint(1) | 是否开启 -1失效,1:开启, 2:已完成 3:失败 | NO | - |
| create_time | datetime | 创建时间 | NO | MUL |
| update_time | datetime | 更新时间 | YES | - |
| upgrade_time | datetime | 定时升级时间is_force：2有效 | YES | MUL |

### device_upgrage_logs

> 设备升级记录表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint unsigned | ID | NO | PRI |
| device_id | varchar(50) | 货柜编号 | NO | MUL |
| device_type | int | 设备类型1:A1,2:点餐屏,3:一体机 | YES | - |
| app_type | int | 1:app 2:发热仓固件 | YES | - |
| old_version_code | varchar(256) | 原始版本 | NO | - |
| new_version_code | varchar(256) | 新版本 | NO | - |
| state | tinyint(1) | 1:版本下发成功，2：版本升级成功 3:版本下载成功 | NO | - |
| create_time | datetime | 创建时间 | NO | MUL |
| update_time | datetime | 更新时间 | YES | - |

### device_version_list

> 设备版本记录表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint unsigned | ID | NO | PRI |
| app_type | tinyint(1) | 1.apk 2.发热仓固件,3:主控 4:丰巢 5:自研冷食柜主控 | NO | - |
| device_type | int | 0:自研柜 1:A1-app 2:X1 4:点餐屏 | YES | - |
| version_code | varchar(50) | app版本号 | NO | - |
| is_to_all_machines_version | tinyint(1) | 是否推送到所有设备 | YES | - |
| url | varchar(255) | 包地址 | NO | - |
| apk_md5 | varchar(32) | 包md5值 | NO | - |
| content | varchar(3000) | 更新包说明 | YES | - |
| state | tinyint(1) | 是否开启 1:开启 | NO | - |
| create_time | datetime | 创建时间 | NO | MUL |
| update_time | datetime | 更新时间 | YES | - |
| remark | varchar(1000) | 备注 | YES | - |

### device_activate_list

> 设备注册记录表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint unsigned | ID | NO | PRI |
| did | varchar(64) | 安卓id或者ios idfa | NO | MUL |
| platform | tinyint(1) | 1:安卓 2:ios | NO | - |
| device_brand | varchar(64) | 手机品牌 | NO | - |
| device_mode | varchar(64) | 手机型号 | NO | - |
| com_form | varchar(50) | 来源 | NO | MUL |
| com_point | int | 来源点位 | YES | - |
| app_name | varchar(128) | 包名 | NO | - |
| version_code | int | 版本号 | YES | - |
| active_day | date | 注册时间 | NO | MUL |
| active_ip | varchar(64) | 注册ip | NO | - |
| extend | varchar(2000) | 扩展信息 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |

### device_issue

> 设备问题反馈

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint unsigned | id | NO | PRI |
| point_id | int | 点位id | NO | MUL |
| device_id | int | 设备id | NO | MUL |
| issue_type | int | 问题类型 1:冷柜 2:副柜 3:门锁 4:调料\|饮料柜 5:其他 | NO | - |
| issue_desc | varchar(3000) | 问题描述 | NO | - |
| issue_images | text | 问题图片 | YES | - |
| repair_desc | varchar(3000) | 处理说明 | NO | - |
| repair_time | datetime | 处理时间 | YES | MUL |
| repair_uid | int | 处理人 | NO | - |
| repair_images | text | 处理的图片 | YES | - |
| create_uid | int | 创建人 | NO | - |
| state | int | 状态 1:未处理 2:已处理 | NO | - |
| create_time | datetime | 创建时间 | NO | MUL |
| update_time | datetime | 更新时间 | YES | - |

### device_operation_signaling_log

> 设备信令维护日志

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | - | NO | PRI |
| device_id | int | 设备id | NO | MUL |
| req_id | varchar(64) | 下发唯一id | NO | - |
| send_code | varchar(2048) | 下发信令信息btyes转string | NO | - |
| ack_code | varchar(2048) | 收到信令信息 | NO | - |
| status | tinyint | 0 = 未处理 1 = 处理中 2 = 处理完成 3 = 处理失败 | NO | - |
| admin_remark | varchar(256) | 操作描述 | NO | - |
| admin_uid | int | 操作人uid | NO | MUL |
| admin_name | varchar(64) | 操作人 | NO | - |
| create_time | timestamp | - | NO | MUL |
| update_time | timestamp | - | NO | - |

### device_processing_log

> 运维工具处理订单日志

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| status | int | - | NO | - |
| create_time | timestamp | - | NO | - |
| update_time | timestamp | - | NO | - |
| order_product_id | int | 订单商品唯一id | NO | - |
| op_type | int | 操作按钮 1回库,2废弃,3:履约 4:未履约 | NO | - |
| device_id | int | 设备id | NO | MUL |
| operation_name | varchar(32) | 操作人 | NO | - |
| operation_time | timestamp | 操作时间 | NO | - |
| content | varchar(2000) | 订单切片 | NO | - |

### device_router_mapping

> 设备路由器关联表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | - | NO | PRI |
| device_id | int | - | NO | MUL |
| router_type | int | 路由器类型；0：未知，1：旧1.3版本，2:智联千兆 3:智联百兆 4:四信 | NO | - |
| router_sn | varchar(32) | 设备密钥 | YES | - |
| create_time | timestamp | - | NO | - |

### devicex_cook_report_log

> 设备上报炒制日志

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| order_no | varchar(64) | 订单号 | NO | MUL |
| device_id | int | 智能零售柜id | NO | MUL |
| order_product_id | int | 炒制商品表id | YES | MUL |
| spu_id | bigint | 标准商品id | YES | - |
| cook_state | int | 0=空闲 1=待取盒 2=冷柜推盒中 3=开始取盒,4=待取走,5= 开始送盒,6= 送盒完成,7= 开始制作,8= 制作完成,9= 开始存盒,10= 存盒完成,11 = 开始打包中,12 = 打包完成 13=开始出餐(到出餐口或存餐柜)，14：放到出餐口，15：存餐完成 16 已取走, 254:设备移除商品, 255:取消制作 | NO | - |
| shelf_type | int | 位置 | NO | - |
| shelf_id | int | 仓位id | NO | - |
| status | int | 执行状态 -1:执行任务失败 0:正常 1:取盒空取（无货）2:取盒掉落货道 | NO | - |
| create_time | datetime | 创建时间 | NO | MUL |
| step | int | 步骤 | YES | - |
| state | int | 具体状态 不同信令不同键xmini通讯文档 | YES | - |
| report_time | datetime | 上报时间 | YES | - |
| device_status | tinyint | 设备状态 | NO | - |

### global_device_cate

> 设备分类

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | id | NO | PRI |
| cate_title | varchar(64) | 分类名称 | NO | - |
| type | int | 0: 其他 1: 冷柜 2:副柜 3:副柜门 4:丰巢柜 6:自研冷食柜 7:果昔机 | YES | - |
| remark | varchar(256) | 备注 | NO | - |
| sort | int | 排序 | YES | - |
| status | int | 状态 1:启用 2:禁用 | YES | - |
| create_time | timestamp | 创建时间 | NO | - |
| update_time | timestamp | 更新时间 | NO | - |

### global_device_list

> 设备列表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint unsigned | ID | NO | PRI |
| device_number | varchar(128) | 分配设备唯一编码 | NO | UNI |
| imei | varchar(128) | 安卓唯一号 | NO | UNI |
| device_version | varchar(50) | 硬件版本号 | NO | - |
| service_env | varchar(16) | 环境编码 | NO | - |
| status | tinyint(1) | - | NO | - |
| create_time | datetime | 创建时间 | NO | MUL |
| update_time | datetime | 更新时间 | YES | - |
| device_id | int | 业务设备id | NO | - |
| drink_tmp_id | int | 外置调料模板id | NO | - |
| self_tmp_id | int | 内置调料模板id | NO | - |

### global_device_motor_config

> 设备电机配置

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | id | NO | PRI |
| cate_id | int | 分类id | NO | MUL |
| title | varchar(64) | 电机名称 | NO | - |
| motor_type | int | 电机类型 0:步进电机 1:货道电机 2:单向直流电机 3:双向直流电机 | YES | - |
| action_type | int | 动作类型 0:点动 1:回原 2:老化 | YES | - |
| device_addr | int | 电机地址(序号) 0x00 – 0xFF | YES | - |
| display | varchar(1024) | 显示: [{"text":"左移","code":1},{"text":"右移","code":2}] | NO | - |
| remark | varchar(256) | 备注 | NO | - |
| type | int | 类型 1:Xmini 2:Xmini双微波 3:X1.3 4:X1.3丰巢柜 5:X1.5 6:自研冷食柜 7:果昔机 | YES | - |
| sort | int | 排序 | YES | - |
| status | int | 状态 1:启用 2:禁用 | YES | - |
| create_time | timestamp | 创建时间 | NO | - |
| update_time | timestamp | 更新时间 | NO | - |

### global_device_motor_version

> 设备电机版本

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | id | NO | PRI |
| device_version | varchar(32) | 设备版本 | NO | MUL |
| device_motor_id | int | 设备电机id | NO | - |
| status | int | 状态 1:启用 2:禁用 | YES | - |
| create_time | timestamp | - | NO | - |
| update_time | timestamp | - | NO | - |

### global_device_signal_config

> 设备信号配置

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | id | NO | PRI |
| title | varchar(64) | 信号名称 | NO | MUL |
| motor_id | int | 电机id | NO | MUL |
| cate_id | int | 分类id | NO | - |
| display | varchar(1024) | 显示: [{"code":1,"text":"ON"},{"code":0,"text":"OFF"}] | NO | - |
| byte | int | byte位 | YES | - |
| bit | int | bit位: 0~8 | YES | - |
| sort | int | 排序 | YES | - |
| remark | varchar(256) | 备注 | NO | - |
| type | int | 类型 1:Xmini 2:Xmini双微波 3:X1.3 4:X1.3丰巢柜 5:X1.5 6:自研冷食柜 7:果昔机 | YES | - |
| status | int | 状态 1:启用 2:禁用 | YES | - |
| create_time | timestamp | - | NO | - |
| update_time | timestamp | - | NO | - |

### global_device_signal_version

> 设备信号版本

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | id | NO | PRI |
| device_version | varchar(32) | 设备版本 | NO | MUL |
| device_signal_id | int | 设备信号id | NO | - |
| status | int | 状态 1:启用 2:禁用 | YES | - |
| create_time | timestamp | - | NO | - |
| update_time | timestamp | - | NO | - |

### global_device_version

> 设备版本配置

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint unsigned | ID | NO | PRI |
| device_type | int | 0默认  5:Xmini | YES | - |
| name | varchar(128) | 版本描述 | NO | - |
| device_version | varchar(128) | 硬件版本号 | NO | UNI |
| status | tinyint(1) | 是否开启 1:开启 | NO | - |
| create_time | datetime | 创建时间 | NO | MUL |
| update_time | datetime | 更新时间 | YES | - |
| cook_device_type | tinyint | 炒制设备类型 1发热仓+微波仓 2电磁仓+微波仓 3电磁仓 4发热仓 5微波仓 | NO | - |
| tmp_id | int | 模板id | NO | - |
| drink_tmp_id | int | 饮料机模板id | NO | - |
| remark | varchar(1000) | 备注 | YES | - |

### cook_firmware

> 炒菜工艺谱

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | - | NO | PRI |
| version | varchar(64) | 版本 | NO | MUL |
| create_time | timestamp | - | NO | - |
| update_time | timestamp | - | NO | - |
| url | varchar(256) | 下载链接 | NO | - |
| status | int | 状态 | YES | - |
| device_type | int | 设备类型 7：f1炒菜机 | YES | - |

### chef_craft_dishes

> X系厨师工艺表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | 主键id | NO | PRI |
| craft_dishes_id | bigint | 工艺id | NO | MUL |
| company_id | bigint | 门店id | NO | - |
| name | varchar(30) | 工艺名称 | NO | - |
| cook_type | tinyint | 工艺类型 | YES | - |
| device_type | int | 设备类型 （7\|9\|12 (F1\|K1\|F3)) | NO | - |
| craft_content | varchar(8000) | 工艺内容 | NO | - |
| total_time | int | 工序总耗时 | NO | - |
| remark | varchar(300) | 备注 | NO | - |
| update_time | datetime | 修改时间 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| status | tinyint | 状态 -1 删除 0:正常 | NO | - |
| temperature_type | tinyint | 温度类型1:280/260,2:240/220 | NO | - |
| craft_type | tinyint | 工艺类型（0-电热，1-电磁） | YES | - |
| commodity_cook_type | tinyint | 商品类型选择 1慢炒类,2快炒类,3焖煮类,4煎烤类,5炒焖类 | NO | - |
| craft_version | int | 工艺版本 0:老版(16字节) 1:新版(20字节) | NO | - |
