# 点位域 — 低频/未使用表 Schema

> 完整字段定义。仅在高频表未命中时参考。

### point_addr

> 点位地址补全

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int unsigned | 主键ID | NO | PRI |
| point_id | int unsigned | 点位ID | NO | MUL |
| point_address | varchar(255) | 点位地址 | NO | - |
| detailed_location | varchar(255) | 点位详细地址 | NO | - |
| create_time | datetime | 创建时间 | NO | - |

### point_business_time

> 点位营业时间

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int unsigned | 主键ID | NO | PRI |
| point_id | bigint unsigned | 点位ID | NO | MUL |
| business_type | tinyint unsigned | 营业类型 0全天营业，1全天不营业，2区间范围 | NO | - |
| week_day | varchar(30) | 周几 | NO | - |
| begin_time | varchar(30) | 开始时间 | NO | - |
| end_time | varchar(30) | 结束时间 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | NO | - |

### point_booked_time_conf

> 点位可预订时间

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int unsigned | 主键ID | NO | PRI |
| point_id | bigint unsigned | 点位ID | NO | MUL |
| week_day | varchar(30) | 周几 | NO | - |
| booked_type | tinyint | 预约类型 0全天可预约，1全天不可预约，2区间范围 | NO | - |
| time_range | varchar(1000) | 时间区间 | NO | - |
| create_time | datetime | 创建时间 | NO | - |

### point_close_log_day

> 点位停业记录按天切割

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| point_id | int | 点位id | NO | MUL |
| status | int | 状态 -1:已删除 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | timestamp | - | NO | - |
| op_type | tinyint | 类型0:设备恢复 1:后台手动暂停,2:设备异常导致的暂停,3:超温停业,4:点餐屏点击暂停,5:打包袋不足,6:运维工具暂停7:心跳(占位),8:有滞留餐盒(占位)9:补货 | NO | - |
| log_id | int | 主log的id | YES | MUL |
| close_reason | tinyint | 关闭原因0:默认 1:补货 2:停电 3:自然灾害 4:假期 5:维护中 6:关店 7:设备异常 8:网络异常 | NO | - |
| recover_time | datetime | 恢复时间 | NO | MUL |
| close_timeout | tinyint | 停业超时 1:超时(停业超过30分钟算超时) | NO | - |
| close_timeout_price | int | 停业超时 赔付分 | NO | - |
| close_second | int | 停业秒 | NO | - |
| peak_minutes | int | 高峰分 | YES | - |
| off_peak_minutes | int | 非高峰分 | YES | - |
| pay_source | int | 赔付原因 1停业, -1delay赔过不赔 | YES | - |
| absolve_second | int | 免赔秒 | YES | - |

### point_close_cancel

> 点位停业取消订单

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| point_id | int | 点位id | NO | MUL |
| status | int | 状态 0待取消 1已取消 | NO | - |
| create_time | datetime | 创建时间 | NO | MUL |
| update_time | timestamp | - | NO | - |
| cancel_time | datetime | 取消时间 | NO | - |
| remark | varchar(256) | 记录 | NO | - |

### point_shutdown_data_log

> 点位停业明细记录

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| day | varchar(11) | 日期 | NO | MUL |
| company_id | int | 商户id | NO | MUL |
| point_id | int | 点位id | NO | MUL |
| reason | varchar(2000) | 停业原因 | NO | - |
| shutdown_time | datetime | 停业时间 | YES | - |
| repair_time | datetime | 修复时间 | YES | - |
| duration | int | 停业时长(秒) | NO | - |
| create_time | datetime | 创建时间 | NO | MUL |
| update_time | datetime | 更新时间 | YES | - |

### point_alarm

> 点位告警记录

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| point_id | int | 点位id | NO | MUL |
| status | int | 状态 1:待处理,2:已下发,3:已处理 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | timestamp | - | NO | - |
| alarm_type | tinyint | 类型 1小票打印机,2喷墨打印机,3打包袋 | NO | - |
| alarm_content | varchar(256) | 预警文案 | NO | - |
| device_id | int | 一体机id | NO | MUL |
| company_id | int | 商户id | NO | - |
| operation_time | datetime | 最后操作时间 | NO | - |

### point_alarm_operation

> 点位告警操作记录

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | - | NO | PRI |
| alarm_id | bigint | 告警id | NO | MUL |
| status | int | 状态 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | timestamp | - | NO | - |
| op_type | tinyint | 类型 1：下发任务，2：处理任务 | NO | - |
| op_id | int | 操作人 | NO | - |
| op_name | varchar(32) | 操作人 | NO | - |

### point_temperature_alarm

> 点位温度预警

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | - | NO | PRI |
| point_id | int | 点位id | NO | UNI |
| status | int | 状态 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | timestamp | - | NO | - |
| temperature_one | decimal(10,1) | 冷藏柜一的预警温度 | NO | - |
| temperature_two | decimal(10,1) | 冷藏柜二的预警温度 | NO | - |
| alarm_email | varchar(256) | 接收的邮箱 | NO | - |
| temp_limit_one | decimal(10,1) | 冷柜停业温度 | YES | - |
| temp_limit_two | decimal(10,1) | 调料柜停业温度 | YES | - |
| temp_one_repair | decimal(10,1) | 冷柜温度显示修正值 | YES | - |
| temp_two_repair | decimal(10,1) | 冷柜2温度显示修正值 | YES | - |
| temp_limit_one_time | int | 冷柜1 超温时间 | YES | - |
| temp_limit_two_time | int | 冷柜2 超温时间 | YES | - |
| temp_one_status | int | 启动状态1:未启动,2:启动 | NO | - |
| temp_two_status | int | 启动状态1:未启动,2:启动 | NO | - |
| temp_two_show | int | 前台显示状态 1:显示 2:不显示 | YES | - |
| temp_one_show | int | 前台显示状态 1:显示 2:不显示 | YES | - |
| evaporator_one_limit | int | 增发器温度下限 | YES | - |
| evaporator_two_limit | int | 增发器温度下限 | YES | - |
| close_one_status | tinyint | 冷柜停业状态：0正常,1食安停业 | NO | - |
| close_two_status | tinyint | 外部柜停业状态：0正常,1食安停业 | NO | - |
| food_safety_tag | tinyint | 食安标签：0无,1有 | NO | - |
| close_source | varchar(50) | 停业触发来源(告警码) | NO | - |

### point_restock_status

> 点位补货状态

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint unsigned | 主键 | NO | PRI |
| point_id | int | 点位id | NO | UNI |
| last_restock_at | datetime | 上次补货时间 | YES | - |
| last_restock_qty | int | 上次补货数量（盒菜件数，按业务口径） | NO | - |
| last_restock_other_qty | int | 上次补货数量（饮料甜品总件数） | NO | - |
| low_stock_lt8_at | bigint | 盒菜可售 SKU 数 < 8 的首次触发时间 | YES | - |
| low_sku_lt7_at | bigint | 盒菜可售 SKU 数 < 6 的首次触发时间 加盟商缺货口径 | YES | - |
| updated_time | timestamp | - | NO | - |
| created_time | timestamp | - | NO | - |

### point_sale_data_log

> 点位销售数据记录

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| day | varchar(11) | 日期 | NO | MUL |
| company_id | int | 商户id | NO | MUL |
| point_id | int | 点位id | NO | MUL |
| order_num | int | 订单数 | NO | - |
| last_order_num | int | 上周订单数 | NO | - |
| revenue | int | 订单收入(分) | NO | - |
| last_revenue | int | 上周订单收入(分) | NO | - |
| sale_product_num | int | 销售出库商品数 | NO | - |
| sale_main_num | int | 销售出库盒菜数 | NO | - |
| sale_cost | int | 销售出库商品成本(分) | NO | - |
| abnormal_order_num | int | 异常订单数 | NO | - |
| offline_show_uv | int | 点餐屏显示uv | NO | - |
| offline_add_cart | int | 点餐屏加购uv | NO | - |
| offline_conversion_rate | int | 点餐屏转化率 | NO | - |
| app_show_uv | int | app显示uv | NO | - |
| app_add_cart | int | app加购uv | NO | - |
| app_conversion_rate | int | app转化率 | NO | - |
| avg_order_minute | int | 订单平均出餐时间(s) | NO | - |
| max_order_minute | int | 订单最大出餐时间(s) | NO | - |
| main_sku | int | 盒菜sku | NO | - |
| main_stock | int | 盒菜库存 | NO | - |
| dessert_sku | int | 甜品sku | NO | - |
| dessert_stock | int | 甜品库存 | NO | - |
| drink_sku | int | 饮料sku | NO | - |
| drink_stock | int | 饮料库存 | NO | - |
| create_time | datetime | 创建时间 | NO | MUL |
| update_time | datetime | 更新时间 | YES | - |

### point_view_stats

> 点位浏览量统计

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint unsigned | id | NO | PRI |
| point_id | int | 点位id | NO | MUL |
| source | tinyint | 来源 1加盟商app | NO | - |
| page | varchar(32) | 页面: p9 | NO | - |
| os | tinyint | 操作系统 11:android 12:ios | NO | - |
| pv | bigint | 页面浏览量 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |

### point_takeaway

> 点位外卖配置

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| point_id | int | 点位id | NO | MUL |
| status | int | 状态 | NO | - |
| sync_time | datetime | 菜单同步时间 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | timestamp | - | NO | - |
| platform_type | tinyint | 平台类型 1:doordash,2:uber,3:grab | NO | - |
| store_name | varchar(64) | 外卖门店名称 | NO | - |
| store_id | varchar(64) | 外卖门店内部id | NO | MUL |
| fin_store_id | varchar(60) | Grab Finance Store ID | NO | MUL |
| advertiser_id | varchar(60) | Grab广告主ID | NO | - |
| store_supplied_id | varchar(64) | 外卖门店映射id | YES | - |
| store_key | varchar(64) | 外卖门店key | NO | - |
| developer_id | varchar(128) | 开发者id | NO | - |
| signing_secret | varchar(128) | 签名秘钥 | NO | - |
| menu_id | int | 菜单id menu表id | NO | - |
| store_menu_uuid | varchar(64) | 外卖门店菜单uuid | NO | - |
| store_stock_snapshot | varchar(2000) | grab门店上次更新后的库存快照 | NO | - |
| commission_rate | float | 外卖门店当前平台抽成佣金百分比 | NO | - |

### point_takeaway_businesstime

> 外卖点位营业时间表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | id | NO | PRI |
| store_id | varchar(100) | 外卖门店id | NO | MUL |
| business_type | int | 营业类型 0全天营业，1全天不营业，2区间范围 | NO | - |
| week_day | varchar(20) | 周几 Monday、Tuesday、Wednesday、Thursday、Friday、Saturday、Sunday | NO | - |
| begin_time | varchar(20) | 开始时间 | NO | - |
| end_time | varchar(20) | 结束时间 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | timestamp | 更新时间 | NO | - |

### point_subsidy_rule

> 点位补贴模式

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint unsigned | id | NO | PRI |
| point_id | int | 点位id | NO | UNI |
| subsidy_rule_type | tinyint | 点位类型：1.关联用户礼品卡授信模式 需当月使用完成 2.关联用户礼品卡使用模式 3 活动模式 | NO | - |
| target_value | varchar(255) | 逗号分隔 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |

### point_gto

> 点位GTO提成配置表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint unsigned | id | NO | PRI |
| point_id | int | 点位id | NO | UNI |
| gto_mode | tinyint | 合作模式 1实付金额 2盒菜数量 | NO | - |
| min_amount | int | 最低保证金分 | NO | - |
| box_price | int | 盒菜1盒多少钱 | NO | - |
| amount_tiers | varchar(2000) | 金额分层 | YES | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |

### point_intelligent_ordering

> 点位智能订货记录

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | - | NO | PRI |
| point_id | int | 点位id | NO | MUL |
| ordering_day | int | 预定日期 | NO | MUL |
| commodity_id | int | 商品id | NO | - |
| quantity | int | 预定数量 | NO | - |
| real_quantity | int | 实际预定数量 | NO | - |
| is_new | int | 是否新品 | NO | - |
| create_time | timestamp | - | NO | - |
| update_time | datetime | 更新时间 | YES | - |

### point_intelligent_ordering_config

> 点位智能订货配置

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | - | NO | PRI |
| point_id | int | 点位id | NO | UNI |
| week_order_times | varchar(255) | 订货配置 1,4 周一+周四 | NO | - |
| weather_effects | varchar(255) | key 天气影响 0 正常 1 较差,2 恶劣 value 影响百分比-100到100 | NO | - |
| holiday_effects | varchar(255) | key 假日影响 0 工作日 1 休息日,2 节假日 value 影响百分比-100到100 | NO | - |
| activity_effects | varchar(255) | key 活动影响 0 无 1 小活动,2 重大活动 value 影响百分比-100到100 | NO | - |
| create_time | timestamp | - | NO | - |
| update_time | datetime | 更新时间 | YES | - |

### point_intelligent_ordering_config_setting

> 点位智能订货配置setting

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | - | NO | PRI |
| point_id | int | 点位id | NO | MUL |
| ordering_day | int | 预定日期 | NO | MUL |
| week_day | int | 开始预定周几 0-6 周日到周六 | NO | - |
| ordering_days | int | 预定天数 | NO | - |
| weather_effects | varchar(255) | key:周几 value:天气影响 0 正常 1 较差,2 恶劣 | NO | - |
| holiday_effects | varchar(255) | key:周几 value:假日影响 0 工作日 1 休息日,2 节假日 | NO | - |
| activity_effects | varchar(255) | key:周几 value活动影响 0 无 1 小活动,2 重大活动 | NO | - |
| create_time | timestamp | - | NO | - |
| update_time | datetime | 更新时间 | YES | - |

### point_image

> 点位图片

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| point_id | int | 点位id | NO | MUL |
| status | int | 状态 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | - | NO | - |
| image_type | tinyint | 类型 1普通图片, 2:营业执照 5:取餐无订单默认图 6:补货路线图/视频 | NO | - |
| image_url | varchar(256) | 图片url | NO | - |

### point_image_qr

> 点位二维码

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| point_id | int | 点位id | NO | MUL |
| status | int | 状态 1:正常 -1：删除 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | - | NO | - |
| name | varchar(128) | 来源 | NO | - |
| image_url | varchar(256) | 图片url | NO | - |

### point_commodity_fenjian_log

> 点位商品分拣日志表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | ID | NO | PRI |
| req_id | varchar(64) | 请求id | NO | MUL |
| req_task_id | int | 任务id | NO | - |
| req_point_id | int | 请求时的点位id | NO | - |
| req_car_id | int | 请求时的货车id | NO | - |
| current_time | varchar(30) | 当前时间 | NO | - |
| point_device_id | int | 点位货柜id | NO | - |
| point_device_container_id | int | 子货柜-冷柜id | NO | - |
| point_type | int | 点位类型（1: 大点位，3: 中点位，5: 小点位) | NO | - |
| point_max_stock | int | 点位最大库存配置 | NO | - |
| point_open_date | varchar(30) | 点位开业日期 | NO | - |
| point_is_new | int | 是否是新点位（0: 否，1:是） | NO | - |
| point_forecast_5day_cnt | int | 点位5日预测销量数据 | NO | - |
| point_history_5day_avg_cnt | int | 点位5日历史平均销量数据 | NO | - |
| point_is_full_restock | int | 是否全量补货点位（0:否，1:是） | NO | - |
| point_valid_shelf_cnt | int | 点位有效货道数 | NO | - |
| point_remain_stock | int | 点位剩余库存 | NO | - |
| point_remain_sku | int | 点位剩余sku的数量 | NO | - |
| point_amount_theoretical | int | 理想情况算出来的补货量 | NO | - |
| point_sku_theoretical | int | 理想情况算出来的sku数 | NO | - |
| point_amount_real | int | 考虑货道后算出来的补货量 | NO | - |
| point_sku_real | int | 考虑货道后算出来的sku数 | NO | - |
| point_replenish_amount | int | 点位需要补货的数量 | NO | - |
| point_replenish_sku | int | 点位需要补货的sku数量 | NO | - |
| car_sku_detail | longtext | 车上sku详情 | NO | - |
| shelf_allocation_before | longtext | 货道分配前占用详情（货道填平前的理想情况） | NO | - |
| shelf_allocation_after | longtext | 货道分配后占用详情（货道配平后） | NO | - |
| need_shelf_cnt | int | 货道未进行配平前需要的货道数 | NO | - |
| is_reduce_shelf | int | 货道分配过程中是否进行了货道裁剪 | NO | - |
| reduce_shelf_cnt | int | 需要裁剪的货道数 | NO | - |
| commodity_restock_detail | longtext | 商品补货量详情 | NO | - |
| point_restock_type | int | 点位补货类型:1-正常 2-SKU不匹配 3-库存不足 4-低于最小量 5-部分缺货 | NO | - |
| debug_data | longtext | debug日志 | NO | - |
| status | int | 处理结果（1: 成功，2:失败） | NO | - |
| failed_reason | longtext | 当status==2的时候填充 | NO | - |
| create_time | datetime | 创建时间 | NO | MUL |
| update_time | datetime | 修改时间 | NO | - |

### point_drink_commodity_fenjian_log

> 点位饮料商品分拣日志表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | ID | NO | PRI |
| req_id | varchar(64) | 请求id | NO | MUL |
| req_task_id | int | 任务id | NO | - |
| req_sorting_type | int | 分拣类型（0：点位甜品饮料分拣，1：央厨甜品饮料分拣） | NO | - |
| req_point_id | int | 请求时的点位id | NO | MUL |
| req_car_id | int | 请求时的货车id | NO | - |
| req_virtual_car_id | int | 虚拟车id（调料、小吃放到虚拟车上，点位分拣的时候对于调料小吃用这个车id） | NO | - |
| commodity_type | int | 商品类型（5: 饮料，6: 甜品） | NO | - |
| current_time | varchar(30) | 当前时间 | NO | - |
| point_device_id | int | 点位货柜id | NO | - |
| point_device_container_id | int | 子货柜id | NO | - |
| point_type | int | 点位类型（1: 大点位，3: 中点位，5: 小点位) | NO | - |
| point_max_stock | int | 点位最大库存配置 | NO | - |
| point_hours_to_restock | int | 点位从当前时刻到下一次补盒菜的小时数 | NO | - |
| point_forecast_sale | int | 点位预测销量数据 | NO | - |
| point_forecast_replenish_amount | int | 预测的补货量（综合考虑各因素后） | NO | - |
| point_valid_shelf_cnt | int | 点位有效货道数 | NO | - |
| point_remain_stock | int | 点位剩余库存 | NO | - |
| point_remain_sku | int | 点位剩余sku的数量 | NO | - |
| sushi_earliest_out_of_stock_day | int | 寿司最早缺货天数（当commodity_type==8的时候填充，999表示预测期内不会缺货） | NO | - |
| is_need_replenish | int | 点位是否需要补货（0:否，1:是） | NO | - |
| point_amount_real | int | 考虑货道后算出来的补货量 | NO | - |
| point_sku_real | int | 考虑货道后算出来的sku数 | NO | - |
| point_replenish_amount | int | 点位需要补货的数量 | NO | - |
| point_replenish_sku | int | 点位需要补货的sku数量 | NO | - |
| car_sku_detail | longtext | 车上sku详情 | NO | - |
| shelf_allocation_before | longtext | 货道分配前占用详情（货道填平前的理想情况） | NO | - |
| commodity_restock_detail | longtext | 商品补货量详情 | NO | - |
| debug_data | longtext | debug日志 | NO | - |
| status | int | 处理结果（1: 成功，2:失败） | NO | - |
| failed_reason | longtext | 当status==2的时候填充 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 修改时间 | NO | - |

### point_commodity_inventory_alarm

> 点位商品库存预警限制

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| point_id | int | 点位id | NO | MUL |
| commodity_id | int | 商品id | NO | - |
| quantity | int | 预警库存数 | NO | - |
| alarm_time | datetime | 最后预警时间 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | timestamp | - | NO | - |

### point_commodity_wait

> 点位商品待上架表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | - | NO | PRI |
| point_id | int | 点位id | NO | MUL |
| commodity_id | int | 商品id | NO | - |
| quantity | int | 商品数 | NO | - |
| create_time | timestamp | - | NO | - |
| update_time | timestamp | - | NO | - |

### point_purchase_plan

> 点位分拣计划

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | - | NO | PRI |
| company_id | int | 商户id | YES | MUL |
| point_id | int | 点位id | NO | MUL |
| plan_day | date | 计划日期 | NO | MUL |
| purchase_goods_num | int | 商品总数 | NO | - |
| status | tinyint | 0:创建 1:上架 | YES | - |
| create_time | timestamp | - | NO | - |
| update_time | timestamp | - | NO | - |

### point_purchase_plan_detail

> 点位商品分拣计划详情

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | - | NO | PRI |
| plan_id | int | - | NO | MUL |
| point_id | int | 点位id | NO | MUL |
| commodity_id | int | 商品id | NO | - |
| quantity | int | 商品数 | NO | - |
| create_time | timestamp | - | NO | - |
| update_time | timestamp | - | NO | - |

### point_order_mode_log

> 点位切换模式日志

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint unsigned | id | NO | PRI |
| point_id | int | 点位id | NO | - |
| status | int | - | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |
| admin_id | int | 操作人id | NO | - |
| admin_name | varchar(64) | 操作人 | NO | - |
| order_mode | int | 订单模式 1:正常模式 2:测试下单模式 | NO | - |

### point_approval

> 点位审批表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint unsigned | id | NO | PRI |
| serial_number | varchar(64) | 审批单编号 | NO | MUL |
| approval_type | tinyint | 审批类型 1联合品牌 2自营 3投资商 4餐饮 | NO | - |
| approval_code | varchar(128) | 审批唯一标识 | NO | - |
| instance_id | varchar(128) | 审批实例id | NO | MUL |
| lark_user_id | varchar(64) | 发起审批lark_user_id | NO | - |
| lark_user_name | varchar(32) | bd_sales | NO | - |
| point_id | int | 点位id, 0:未创建点位 | NO | MUL |
| ownership | varchar(128) | 已弃用：所有权 | NO | - |
| menu_type | varchar(128) | 菜单类型 | NO | - |
| machine_type | varchar(128) | 机器类型 | YES | - |
| condiment_cabinet | varchar(128) | 调料柜 | YES | - |
| power_supply | varchar(128) | 电源 | YES | - |
| price_group | varchar(512) | 价格策略 | YES | - |
| location_category | varchar(128) | 点位类型 | YES | - |
| location_name | varchar(128) | 点位名称 | YES | - |
| population_size | varchar(128) | 人口规模 | YES | - |
| location_permission | varchar(128) | 点位许可 | YES | - |
| address | varchar(256) | 地址 | YES | - |
| detailed_location | varchar(255) | 地址详情 | NO | - |
| description | text | 描述 | YES | - |
| operation_hour | varchar(128) | 运营时间 | YES | - |
| food_replenishment_timing | varchar(128) | 食品补货时间 | YES | - |
| location_contact_person | varchar(128) | 点位联系人 | YES | - |
| hp | varchar(64) | 手机号 | YES | - |
| email | varchar(64) | 邮箱 | YES | - |
| rental | varchar(128) | 租金 SGD-新加坡元，显示2位小数 | YES | - |
| utility | varchar(128) | 水电费 SGD-新加坡元，显示2位小数 | YES | - |
| gto_comm | varchar(128) | GTO/Comm 销售提成 | YES | - |
| delivery_installation_date | varchar(32) | 交付和安装日期 | YES | - |
| documents | text | 附件 | YES | - |
| location_video | text | 点位视频 | NO | - |
| remark | varchar(1024) | 备注 | NO | - |
| is_franchisee_selected | tinyint | 投资商是否选择该点位: 1是 0否 | NO | - |
| open_to_franchisee | tinyint | 是否对投资商开放: 1是 0否 | NO | - |
| is_cobrand | tinyint | 是否联合品牌: 1是 0否 | NO | - |
| form_data | text | 原始表单数据 | YES | - |
| location_media | text | 点位图片 | NO | - |
| task_list | text | 审批任务列表 | YES | - |
| reverted | tinyint | 单据是否被撤销 1是 0否 | NO | - |
| status_label | varchar(32) | 状态文本 | NO | - |
| status | int | 状态 -1删除, 1审批中, 2通过, 3拒绝, 4撤回 | NO | - |
| opening_time | varchar(32) | 开业时间 | YES | - |
| start_time | datetime | 审批创建时间 | YES | MUL |
| end_time | datetime | 审批完成时间 | YES | - |
| op_time | datetime | 审批操作时间 | YES | - |
| create_time | datetime | 创建时间 | NO | MUL |
| update_time | datetime | 更新时间 | YES | - |

### point_handle_log

> 点位处理记录

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint unsigned | id | NO | PRI |
| point_id | int | 点位id | NO | MUL |
| device_id | int | 设备id | NO | MUL |
| handle_type | tinyint | 1:上门维修 2:上门技改 3停电 4关店 5不可补货时间 | NO | - |
| handle_value | text | 配置 | YES | - |
| business_id | varchar(255) | 关联的业务id | NO | - |
| op_id | int | 操作人id | NO | - |
| status | int | 状态 1:处理中 2:已完成 | NO | - |
| repair_time | datetime | 修复时间 | YES | - |
| create_time | datetime | 创建时间 | NO | MUL |
| update_time | datetime | 更新时间 | YES | - |

### point_recall_log

> 召回日志表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | ID | NO | PRI |
| req_id | varchar(64) | 请求id | NO | - |
| req_task_id | int | 任务id | NO | MUL |
| req_point_id | int | 请求时的点位id | NO | - |
| req_car_id | int | 请求时的货车id | NO | - |
| req_event_type | int | 事件类型 | NO | - |
| req_car_user_id | int | 货车司机id | NO | - |
| req_long | double | 请求的经度值 | NO | - |
| req_lat | double | 请求的维度 | NO | - |
| req_car_stock | int | 请求时车的库存 | NO | - |
| req_car_sku_cnt | int | 请求时车上的sku数量 | NO | - |
| point_id | int | 点位id | NO | - |
| is_chillspark_point | int | 是否为chillspark point | NO | - |
| point_type | int | 点位类型（1: 大点位，3: 中点位，5: 小点位) | NO | - |
| point_stock | int | 点位库存 | NO | - |
| commodity_type | int | 商品类型（1: 盒菜，5: 饮料，6: 甜品，8:小吃） | NO | - |
| sku_cnt | int | 点位sku剩余数 | NO | - |
| ori_restrictions_data | longtext | 原始的时间窗口数据(json格式) | NO | - |
| restrictions_data | longtext | 合并周六周日时间窗口数据(json格式) | NO | - |
| forecast_data | longtext | 预测数据(json格式) | NO | - |
| initial_replenish_date | varchar(10) | 初始计算的补货日期时间(不考虑时间窗口) | NO | - |
| initial_replenish_hour | int | 初始计算的补货小时(0-23) | NO | - |
| hours_to_initial | int | 从当前时间到初始补货时间的小时间隔 | NO | - |
| middle_replenish_date | varchar(10) | 考虑时间窗口后的实际可用补货日期（不考虑sku的影响） | NO | - |
| middle_replenish_hour | int | 考虑时间窗口后的实际可用补货小时(0-23)（不考虑sku的影响） | NO | - |
| hours_to_middle | int | 考虑时间窗口后的实际可用补货小时(0-23)（不考虑sku的影响） | NO | - |
| final_replenish_date | varchar(10) | 考虑时间窗口后的实际可用补货日期（综合考虑sku和库存） | NO | - |
| final_replenish_hour | int | 考虑时间窗口后的实际可用补货小时(0-23)（综合考虑sku和库存） | NO | - |
| hours_to_final | int | 从当前时间到最终补货时间的小时间隔（综合考虑sku和库存） | NO | - |
| calculation_origin | int | 缺货日期等计算来源（0: 正常计算，1: 循环完预测值后仍不缺货定义的缺货日期） | NO | - |
| recall_type | int | 召回类型（0:不召回, 1:命中sku召回, 2:命中库存召回) | NO | - |
| status | int | 处理结果（1: 成功，2:失败） | NO | - |
| failed_reason | varchar(1000) | 当status==2的时候填充 | NO | - |
| is_filter | int | 是否被优先级排序过滤掉 | NO | - |
| filter_reason | varchar(1000) | 过滤原因 | NO | - |
| debug_data | longtext | 调试信息 | YES | - |
| create_time | datetime | 创建时间 | NO | MUL |
| update_time | datetime | 修改时间 | NO | - |

### point_abnormal_order_data_log

> 点位异常订单记录

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| day | varchar(11) | 日期 | NO | MUL |
| company_id | int | 商户id | NO | MUL |
| point_id | int | 点位id | NO | MUL |
| order_no | varchar(64) | 订单号 | NO | MUL |
| paid | int | 实付总金额(分) | NO | - |
| pay_time | datetime | 支付时间 | NO | - |
| app_receive_time | datetime | app接收时间 | YES | - |
| err_reason | varchar(2000) | 异常原因 | NO | - |
| err_time | datetime | 异常上报时间 | YES | - |
| err_operator_id | int | 异常处理人id | YES | - |
| err_operator_time | datetime | 异常处理时间 | YES | - |
| refund_price | int | 已退金额(分) | NO | - |
| status | int | 订单状态: -1异常, -10异常已处理, -8取消订单 | NO | - |
| remark | varchar(1000) | 备注 | YES | - |
| create_time | datetime | 创建时间 | NO | MUL |
| update_time | datetime | 更新时间 | YES | - |

### point_skip_day

> 点位过滤表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint unsigned | id | NO | PRI |
| point_id | int | 点位id | NO | - |
| date | date | 报告日期 | NO | MUL |
| is_skip | tinyint | 1:数据过滤 | NO | - |
| error_skip | int | 白天停业时间 | NO | - |
| error_skip2 | int | - | YES | - |
| error_sku | int | 库存sku小于6 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |

### point_adyen_store

> 点位Adyen对应门店信息记录

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int unsigned | 主键ID | NO | PRI |
| point_id | int unsigned | 点位ID | NO | MUL |
| merchant_id | varchar(32) | adyen商户号 | NO | - |
| store_id | varchar(32) | 时间区间 | NO | MUL |
| create_time | datetime | 创建时间 | NO | - |

### point_google_base

> 点位时长记录

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | 自增id | NO | PRI |
| status | int | - | NO | - |
| create_time | timestamp | 创建时间 | NO | - |
| update_time | timestamp | 更新时间 | NO | - |
| point_id | int | 点位id,-1:央厨 -2:交班点 | NO | MUL |
| to_point_id | int | 目的地id | NO | - |
| distance | int | 距离m | YES | - |
| duration | int | 时间s | YES | - |
| type | int | 0-7 对应值来源distance_google_type；0:默认 | YES | - |
| version | int | 跑数据时间批次 | YES | - |

### point_best_path_log

> 点位最优路径

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | ID | NO | PRI |
| req_id | varchar(64) | 请求id | NO | MUL |
| req_task_id | int | 任务id | NO | - |
| req_point_id | int | 请求时的点位id | NO | - |
| req_car_id | int | 请求时的货车id | NO | - |
| req_event_type | int | 事件类型 | NO | - |
| req_car_user_id | int | 货车司机id | NO | - |
| req_long | double | 请求的经度值 | NO | - |
| req_lat | double | 请求的维度 | NO | - |
| req_car_stock | int | 请求时车的库存 | NO | - |
| req_car_sku_cnt | int | 请求时车上的sku数量 | NO | - |
| current_time | varchar(30) | 当前时间 | NO | - |
| depart_duration | int | 出发点耗时 | NO | - |
| depart_time | varchar(30) | 出发时间（等于current_time + depart_duration） | NO | - |
| path_end_time | varchar(30) | 路径结束时间 | NO | - |
| path | varchar(128) | 路径 | NO | - |
| real_path | varchar(128) | 真实路径 | NO | - |
| path_sale_loss | double | 路径总销量损失 | NO | - |
| path_duration | int | 路径总耗时（秒） | NO | - |
| path_distance | int | 路径总距离（米） | NO | - |
| path_to_point_id | int | 该路径最终要去的点位id（算出来的路径中首个没有跳过的点位） | NO | - |
| point_id | int | 点位id | NO | - |
| point_type | int | 点位类型（1: 大点位，3: 中点位，5: 小点位) | NO | - |
| path_commodity_type | int | 路径规划选用的商品类型（1: 盒菜，5: 饮料，6: 甜品，8:小吃） | NO | - |
| pre_point_id | int | 上个点位id | NO | - |
| point_sort | int | 点位排序（越小的越靠前） | NO | - |
| point_forecast_data | text | 点位预测数据(json格式) | NO | - |
| point_restrictions_data | text | 点位限制数据 | NO | - |
| point_stock_out_time | varchar(30) | 点位开始缺货的时间 | NO | - |
| point_hour_to_final | int | 从当前时间开始到点位开始缺货的小时数 | NO | - |
| point_base_duration | int | 从上个点位到当前点位耗时（秒） | NO | - |
| point_duration | int | 从上个点位到当前点位耗时（秒）乘以系数后的值 | NO | - |
| point_distance | int | 从上个点位到当前点位距离（米） | NO | - |
| point_arrival_time | varchar(30) | 点位到达时间 | NO | - |
| point_depart_time | varchar(30) | 点位出发时间 | NO | - |
| point_replenish_duration | double | 点位的补货时长 | NO | - |
| point_need_replenish_amount | int | 点位需要的补货量 | NO | - |
| point_stock | int | 点位库存 | NO | - |
| point_sku_cnt | int | 点位sku的数量 | NO | - |
| point_sale_loss | double | 点位销量损失 | NO | - |
| is_replenished | int | 是否执行了补货（0:否，1:是） | NO | - |
| car_stock_before | int | 操作前货车库存 | NO | - |
| car_stock_after | int | 操作后货车库存 | NO | - |
| point_skip_type | int | 点位跳过类型（0: 未跳过，1: 不在时间窗口跳过，2: 最小补货量小于阈值跳过） | NO | - |
| debug_data | longtext | debug日志 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 修改时间 | NO | - |

### point_priority_log

> 点位优先级计算日志表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | ID | NO | PRI |
| recall_log_id | bigint | 召回日志id | NO | - |
| req_id | varchar(64) | 请求id | NO | - |
| req_task_id | int | 任务id | NO | - |
| req_point_id | int | 请求时的点位id | NO | - |
| req_car_id | int | 请求时的货车id | NO | - |
| req_event_type | int | 事件类型 | NO | - |
| req_car_user_id | int | 货车司机id | NO | - |
| req_long | double | 请求的经度值 | NO | - |
| req_lat | double | 请求的维度 | NO | - |
| req_car_stock | int | 请求时车的库存 | NO | - |
| req_car_sku_cnt | int | 请求时车上的sku数量 | NO | - |
| point_id | int | 点位id | NO | MUL |
| path_commodity_type | int | 路径规划选用的商品类型（1: 盒菜，5: 饮料，6: 甜品，8:小吃） | NO | - |
| final_replenish_date | varchar(10) | 考虑时间窗口后的实际可用补货日期（综合考虑sku和库存） | NO | - |
| final_replenish_hour | int | 考虑时间窗口后的实际可用补货小时(0-23)（综合考虑sku和库存） | NO | - |
| hours_to_final | int | 从当前时间到最终补货时间的小时间隔（综合考虑sku和库存） | NO | - |
| point_type | int | 点位类型 1：大 3：中 5：小 | NO | - |
| priority | decimal(8,4) | 点位优先级数 | NO | - |
| detail | longtext | 详细数据(json格式) | NO | - |
| status | int | 处理结果（1: 成功，2:失败） | NO | - |
| failed_reason | varchar(1000) | 当status==2的时候填充 | NO | - |
| debug_data | longtext | 调试信息 | YES | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 修改时间 | NO | - |

### point_passport_tallyman

> 点位通行证理货员

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint unsigned | id | NO | PRI |
| point_id | int | 点位id | NO | MUL |
| tallyman_id | int | 理货员id | NO | MUL |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |

### point_video_config

> 点位视频监控配置

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | id | NO | PRI |
| title | varchar(64) | 标题 | NO | - |
| type | int | 类型：1冷柜 2副柜 3调料柜 4外部 5丰巢柜 | NO | - |
| point_id | int | 点位id | NO | MUL |
| company_id | int | 商户id | NO | MUL |
| device_serial | varchar(128) | 萤石设备序列号 | NO | - |
| password | varchar(128) | 视频加密密码 | NO | - |
| status | int | 状态 1:启用 2:禁用 | YES | - |
| create_time | timestamp | 创建时间 | NO | - |
| update_time | timestamp | 更新时间 | NO | - |
