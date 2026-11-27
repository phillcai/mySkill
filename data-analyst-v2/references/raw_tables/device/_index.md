# 设备域

> 库名：`smart_cooker_sg` | 智能零售柜信息、子柜、货道、温度、屏幕、故障、炒制记录、升级、电机配置
>
> **底层明细数据，未经审计，仅供参考。**

## 表间关联关系

```
ai_device (设备主表, 314 SQL)
├── ai_device_ext (设备扩展)              ← ON ai_device.id = ai_device_ext.device_id  (1:1)
├── ai_device_container (子货柜)          ← ON ai_device.id = ai_device_container.device_id
│   ├── ai_device_container_shelf (货道)  ← ON container.id = shelf.container_id
│   ├── ai_device_container_shelf_copy    ← ON container.id = shelf_copy.container_id  (备份)
│   └── ai_device_container_temperature   ← ON container.id = temperature.container_id
├── ai_device_screen (点餐屏)             ← ON ai_device.id = screen.device_id
├── ai_device_storage_box (丰巢柜)        ← ON ai_device.id = storage_box.device_id
├── ai_device_tag (标签)                  ← ON ai_device.id = tag.device_id
├── ai_device_light_plan (节能计划)       ← ON ai_device.id = light_plan.device_id
├── ai_device_preheat_plan (预热计划)     ← ON ai_device.id = preheat_plan.device_id
│   └── ai_device_preheat_plan_log        ← ON preheat_plan.device_id = log.device_id
├── device_cook_record (炒制记录)         ← ON ai_device.device_number = cook_record.device_number
│   └── device_cook_record_log            ← ON cook_record.cook_record_id = log.cook_record_id
├── device_fault_log (故障日志)           ← ON ai_device.id = fault_log.device_id
├── device_error_log (Ping异常)           ← ON ai_device.id = error_log.device_id
├── device_total_power (总KW)             ← ON ai_device.id = total_power.device_id
├── device_workinfo (工作信息)            ← ON ai_device.id = workinfo.device_id
├── device_operate_log (操作记录)         ← ON ai_device.id = operate_log.device_id
├── device_mqtt_log (MQTT记录)            ← ON ai_device.id = mqtt_log.device_id
├── device_mcu_log (MCU日志)              ← ON ai_device.id = mcu_log.device_id
├── device_router_mapping (路由器关联)    ← ON ai_device.id = router_mapping.device_id
├── device_upgrage (升级表)               ← ON ai_device.id = upgrage.device_id
│   └── device_upgrage_logs               ← ON upgrage.device_id = logs.device_id
├── device_issue (问题反馈)               ← ON ai_device.id = issue.device_id
├── device_processing_log (运维日志)      ← ON ai_device.id = processing_log.device_id
├── device_operation_signaling_log        ← ON ai_device.id = signaling_log.device_id
├── device_test_mcu (喷墨记录)            ← ON ai_device.id = test_mcu.device_id
├── devicex_cook_report_log (上报炒制)    ← ON ai_device.id = report_log.device_id
└── device_version_list / device_activate_list (版本/注册记录)

global_device_* (全局设备配置系列，独立维度表)
├── global_device_cate (设备分类)
├── global_device_list (设备列表)
├── global_device_version (版本配置)
├── global_device_motor_config (电机配置)
│   └── global_device_motor_version (电机版本)
├── global_device_signal_config (信号配置)
│   └── global_device_signal_version (信号版本)

cook_firmware (炒菜工艺谱)
chef_craft_dishes (X系厨师工艺表)
device_motor_cate / device_motor_config (老版电机分类/配置)
```

## 高/中频表（独立文档）

| 表名 | 说明 | 使用频率 | 详细文档 |
|------|------|---------|---------|
| ai_device | 智能零售柜主表（最核心） | 超高(314) | [ai_device.md](ai_device.md) |
| ai_device_ext | 设备扩展（电池/SIM/路由器） | 超高(255) | [ai_device_ext.md](ai_device_ext.md) |

## 核心查询规则（适用所有设备查询）

| 场景 | WHERE 条件 |
|------|-----------|
| 仅 Chill Spark 设备 | `spice_cabinet_type = 5 AND device_type = 8` |
| 仅正常运行设备 | `status = 1` |
| 设备类型筛选 | `device_type = N`（0未知/1X系/2Y系/5Xmini/7X1.5/8饮料机/9果昔） |
| 排除盒菜（Chill Spark 场景） | 搭配商品表 `commodity_type != '1'` |
| 金额单位 | 所有金额字段单位为**分**，展示时需 `/100` |

---

## 低频/未使用表

> 完整 schema 见 [_schemas.md](_schemas.md)

| 表名 | 说明 |
|------|------|
| ai_device_container | 智能零售柜-子货柜信息 |
| ai_device_container_shelf | 子柜-货道配置 |
| ai_device_container_shelf_copy | 子柜-货道配置(备份) |
| ai_device_container_temperature | 智能零售柜-子柜温度记录 |
| ai_device_screen | 设备点餐屏表 |
| ai_device_storage_box | 设备-丰巢柜 |
| ai_device_tag | 设备标签 |
| ai_device_light_plan | 智能零售柜节能计划 |
| ai_device_preheat_plan | 智能零售柜预热计划 |
| ai_device_preheat_plan_log | 预热计划执行日志 |
| device_cook_record | 设备炒制记录 |
| device_cook_record_log | 设备炒制监控记录 |
| device_fault_log | 设备故障日志 |
| device_error_log | 设备ping异常日志 |
| device_total_power | 设备总KW |
| device_workinfo | 设备当前工作信息 |
| device_motor_cate | 设备电机分类 |
| device_motor_config | 设备电机配置 |
| device_operate_log | 设备操作记录表 |
| device_mcu_log | MCU日志 |
| device_mqtt_log | 设备发送MQTT记录表 |
| device_test_mcu | 设备喷墨记录 |
| device_upgrage | 设备升级表 |
| device_upgrage_logs | 设备升级记录表 |
| device_version_list | 设备版本记录表 |
| device_activate_list | 设备注册记录表 |
| device_issue | 设备问题反馈 |
| device_operation_signaling_log | 设备信令维护日志 |
| device_processing_log | 运维工具处理订单日志 |
| device_router_mapping | 设备路由器关联表 |
| devicex_cook_report_log | 设备上报炒制日志 |
| global_device_cate | 设备分类 |
| global_device_list | 设备列表 |
| global_device_motor_config | 设备电机配置 |
| global_device_motor_version | 设备电机版本 |
| global_device_signal_config | 设备信号配置 |
| global_device_signal_version | 设备信号版本 |
| global_device_version | 设备版本配置 |
| cook_firmware | 炒菜工艺谱 |
| chef_craft_dishes | X系厨师工艺表 |
