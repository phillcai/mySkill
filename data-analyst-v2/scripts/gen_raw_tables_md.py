# -*- coding: utf-8 -*-
"""
从 xlsx 元数据生成底层明细表文档
用法: python gen_raw_tables_md.py
"""
import os
import sys

TSV_FILE = 'C:/Users/sc0303/Desktop/sg_metadata.tsv'
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
OUTPUT_DIR = os.path.join(SCRIPT_DIR, '..', 'references', 'raw_tables')

# ========== 表注释映射（从用户提供的 SHOW TABLES 结果） ==========
TABLE_COMMENTS = {
    'activity_config': '活动配置',
    'activity_feedback_config': 'feedback首页配置',
    'activity_feedback_question': 'feedback问题配置',
    'activity_feedback_reply': 'feedback回复',
    'activity_feedback_reply_content': 'feedback回复内容',
    'activity_invite_config': '邀请活动配置',
    'activity_invite_record': '邀请活动记录',
    'activity_order_log': '活动日志',
    'activity_point': '活动点位',
    'activity_reparation_order': '订单参与超时的配置',
    'activity_reparation_point': '超时赔付点位',
    'activity_user': '活动用户',
    'activity_week': '活动周期',
    'ad_material': '广告素材',
    'ad_point': '广告投放点位',
    'admin_ai_template': '智能柜模板表',
    'admin_ai_template_container': '子柜模板表',
    'admin_ai_template_container_shelf': '子柜-货道模板表',
    'admin_config': '后台配置',
    'admin_menu': '后台页面导航',
    'admin_role': '角色权限管理表',
    'admin_user': '后台人员管理',
    'admin_user_brand': '后台品牌商',
    'admin_user_copy': '后台人员管理(备份)',
    'admin_user_investor': '后台投资商',
    'admin_user_investor_commodity': '投资商供应价关系表',
    'admin_user_investor_point': '投资商点位表',
    'admin_user_role': '用户角色关联表',
    'admin_user_tallyman': '理货员',
    'adyen_payments': 'Adyen支付记录',
    'adyen_pos_log': 'Adyen POS日志',
    'ai_device': '智能零售柜',
    'ai_device_container': '智能零售柜-子货柜信息',
    'ai_device_container_shelf': '子柜-货道配置',
    'ai_device_container_shelf_copy': '子柜-货道配置(备份)',
    'ai_device_container_temperature': '智能零售柜-子柜温度记录',
    'ai_device_ext': '设备扩展表',
    'ai_device_light_plan': '智能零售柜节能计划',
    'ai_device_preheat_plan': '智能零售柜预热计划',
    'ai_device_preheat_plan_log': '预热计划执行日志',
    'ai_device_screen': '设备点餐屏表',
    'ai_device_storage_box': '设备-丰巢柜',
    'ai_device_tag': '设备标签',
    'alert_code_title': '预警通知code配置',
    'alert_log': '预警记录',
    'alert_notice_config': '预警通知配置',
    'alert_notice_config_new': '预警通知配置(新)',
    'alert_notice_group': '接收预警通知的用户组',
    'alert_notice_record': '预警通知记录',
    'alert_notice_record_lark': 'Lark预警通知记录',
    'alert_notice_record_new': '预警通知记录(新)',
    'allot_train_log': '天车使用预计log',
    'app_config': 'App首页素材',
    'app_hot_upgrade': 'App热更表',
    'app_hot_upgrade_log': 'App热更记录表',
    'app_upgrage': 'App升级表',
    'aps_order_delivery': '订单排产表',
    'aps_order_delivery_products': '订单排产商品表',
    'aps_order_delvery_status': '排产订单初始化',
    'booked_allot_train_logs': '预约天车使用排单表',
    'booked_info': '预约记录',
    'brand': '品牌表',
    'call_phone_alert_logs': '预警电话记录',
    'car_temperature': '车辆温度记录表',
    'central_kitchen_car': '货车表',
    'central_kitchen_car_frame': '货车货架关联表',
    'central_kitchen_car_point': '货车配送点位表',
    'central_kitchen_car_point_copy': '货车配送点位表(备份)',
    'central_kitchen_car_point_expired_stock': '货车点位过期库存表',
    'central_kitchen_car_point_log': '货车配送点位分配记录表',
    'central_kitchen_car_point_new': '货车配送点位表(新)',
    'central_kitchen_car_restock_navigation': '导航顺路补货',
    'central_kitchen_car_tallyman': '货车司机表',
    'central_kitchen_car_task': '货车任务表',
    'central_kitchen_car_task_ext': '任务扩展表',
    'central_kitchen_driver_location': '司机位置表',
    'central_kitchen_driver_time': '司机耗时表',
    'central_kitchen_expired_stock': '央厨过期库存表',
    'central_kitchen_flow': '央厨流水表',
    'central_kitchen_frame': '央厨货架表',
    'central_kitchen_frame_flow': '货架流水表',
    'central_kitchen_frame_inventory': '货架库存表',
    'central_kitchen_help_point': '救援点位',
    'central_kitchen_inventory': '央厨库存表',
    'central_kitchen_inventory_snapshot': '央厨库存每日快照表',
    'central_kitchen_other_task_conf': '货车其他任务配置表',
    'central_kitchen_other_task_point': '货车其他任务点位配置表',
    'central_kitchen_picking_task': '央厨分拣任务表',
    'central_kitchen_production': '央厨生产表',
    'central_kitchen_production_data': '实际生产库存表',
    'central_kitchen_tallyman_operation': '理货员操作记录',
    'central_kitchen_task_log': '央厨任务日志表',
    'central_kitchen_task_stock_log': '央厨任务库存日志',
    'central_kitchen_warehouse': '仓库表',
    'check_detail': '点检任务明细',
    'check_list': '点检任务列表',
    'check_wiki': '点检手册',
    'chef_craft_dishes': 'X系厨师工艺表',
    'ck_box_commodity_fenjian_log': 'CK点位盒菜商品分拣日志表',
    'commodity': '商品库',
    'commodity_extend': '商品扩展',
    'commodity_image': '商品图片表',
    'commodity_meal': '套餐商品',
    'commodity_recommend': '推荐商品',
    'commodity_recommend_new': '推荐商品-新版',
    'commodity_repurchase_adjusted': '商品复购调整转化表',
    'commodity_repurchase_adjusted_list': '商品复购调整转化表list',
    'commodity_spices': '商品配置调料关联表',
    'commodity_update_log': '商品修改记录',
    'commodity_virtual_events': '虚拟商品事件',
    'commodity_virtual_soldout_users': '虚拟商品售罄',
    'company': '商户表',
    'company_alert_time_conf': '商户运维监控告警时间表',
    'company_fee': '商户手续费表',
    'company_lark_app': '商户Lark应用',
    'cook_firmware': '炒菜工艺谱',
    'customer_assist_log': '客户协助日志',
    'customer_assist_record': '客户协助记录',
    'customer_contact_record': '客户联系记录',
    'device_activate_list': '设备注册记录表',
    'device_cook_record': '设备炒制记录',
    'device_cook_record_log': '设备炒制监控记录',
    'device_cook_record_log_202510': '设备炒制监控记录(202510)',
    'device_error_log': '设备ping异常日志',
    'device_exception_wiki': '设备异常恢复手册',
    'device_fault_log': '设备故障日志',
    'device_fault_wiki': '设备故障手册',
    'device_issue': '设备问题反馈',
    'device_mcu_log': 'MCU日志',
    'device_motor_cate': '设备电机分类',
    'device_motor_config': '设备电机配置',
    'device_mqtt_log': '设备发送MQTT记录表',
    'device_operate_log': '设备操作记录表',
    'device_operation_signaling_log': '设备信令维护日志',
    'device_processing_log': '运维工具处理订单日志',
    'device_router_mapping': '设备路由器关联表',
    'device_test_mcu': '设备喷墨记录',
    'device_total_power': '设备总KW',
    'device_upgrage': '设备升级表',
    'device_upgrage_logs': '设备升级记录表',
    'device_version_list': '设备版本记录表',
    'device_workinfo': '设备当前工作信息',
    'devicex_cook_report_log': '设备上报炒制日志',
    'distance_google_type': '时间定义',
    'driver_schedule': '车辆司机排班表',
    'email_send_log': '邮件发送记录',
    'email_send_schedule': '邮件发送计划',
    'email_template': '邮件模板',
    'event_tracking': '埋点需求表',
    'gift_card_activity': '礼品卡活动',
    'gift_card_config': '礼品卡基础配置',
    'gift_card_use_order': '礼品卡使用记录',
    'gift_card_user': '用户礼品卡表',
    'global_device_cate': '设备分类',
    'global_device_list': '设备列表',
    'global_device_motor_config': '设备电机配置',
    'global_device_motor_version': '设备电机版本',
    'global_device_signal_config': '设备信号配置',
    'global_device_signal_version': '设备信号版本',
    'global_device_version': '设备版本配置',
    'global_translate': '翻译表',
    'grab_delivery_log': 'Grab配送日志',
    'inventory_device_package': '设备打包袋库存表',
    'inventory_device_shelf': '设备库存表',
    'inventory_device_shelf_bak': '设备库存表备份',
    'inventory_flow': '库存流水记录表',
    'inventory_point': '门店库存表',
    'inventory_point_bak': '门店库存表备份',
    'inventory_point_flow': '门店库存流水记录表',
    'investor_point_favorite': '投资商点位收藏表',
    'lark_app': 'Lark应用',
    'lark_approval': 'Lark审批表',
    'lark_department': 'Lark部门表',
    'lark_user': 'Lark用户表',
    'location_intent': '客户点位表',
    'log_admin_operation': '后台用户-理货员操作日志',
    'member_company': '会员商户表',
    'member_orders': '会员订单表',
    'member_point_scores': '点位积分表',
    'member_unsubscription': '会员退订原因',
    'member_users': '会员用户表',
    'member_users_pause_record': '暂停记录表',
    'member_users_scores': '会员积分表',
    'member_users_scores_record': '会员积分流水',
    'member_users_task': '会员任务表',
    'menu': '菜单表',
    'menu_category': '菜单分类表',
    'menu_commodity': '菜单商品表',
    'menu_commodity_copy': '菜单商品表(备份)',
    'menu_point': '点位授权菜单表',
    'menu_price_strategy': '菜单价格策略表',
    'menu_restriction': '菜单销售限制表',
    'nayax_pay_log': 'Nayax支付日志',
    'news': '品牌动态表',
    'order': '订单主表',
    'order_create_product': '订单下单时商品',
    'order_evaluate': '订单评价表',
    'order_evaluate_commodity': '订单评价商品表',
    'order_evaluate_new': '订单评价表(新版)',
    'order_ext': '订单扩展表',
    'order_mqtt_log': 'MQTT发送记录表',
    'order_pay_adyen': 'Adyen支付单信息',
    'order_pay_adyen_online': 'Adyen在线支付单信息',
    'order_pay_ascan': 'Ascan支付单信息',
    'order_pay_ccpp': '2C2P支付单信息',
    'order_pay_logs': '订单信息状态上报',
    'order_pay_nets': 'NETS支付单信息',
    'order_pay_paynow': 'PayNow支付单信息',
    'order_pay_paypal': 'PayPal支付单信息',
    'order_pay_school': '校园卡支付流水',
    'order_pay_stripe': 'Stripe支付单信息',
    'order_pay_ways': '支付方式管理',
    'order_prepay': '订单预支付信息',
    'order_product': '订单商品明细',
    'order_product_ext': '订单商品扩展表',
    'order_refund': '退款记录表',
    'phone_call_log': '电话拨打记录',
    'point': '点位表',
    'point_abnormal_order_data_log': '点位异常订单记录',
    'point_addr': '点位地址补全',
    'point_adyen_store': '点位Adyen对应门店信息记录',
    'point_alarm': '点位告警记录',
    'point_alarm_operation': '点位告警操作记录',
    'point_approval': '点位审批表',
    'point_best_path_log': '点位最优路径',
    'point_booked_time_conf': '点位可预订时间',
    'point_business_time': '点位营业时间',
    'point_close_cancel': '点位停业取消订单',
    'point_close_log': '点位停业记录',
    'point_close_log_day': '点位停业记录按天切割',
    'point_commodity_fenjian_log': '点位商品分拣日志表',
    'point_commodity_inventory_alarm': '点位商品库存预警限制',
    'point_commodity_wait': '点位商品待上架表',
    'point_commodity_wait_logs': '点位商品待上架操作流水表',
    'point_drink_commodity_fenjian_log': '点位饮料商品分拣日志表',
    'point_ext': '点位扩展表',
    'point_google_base': '点位时长记录',
    'point_gto': '点位GTO提成配置表',
    'point_handle_log': '点位处理记录',
    'point_image': '点位图片',
    'point_image_qr': '点位二维码',
    'point_intelligent_ordering': '点位智能订货记录',
    'point_intelligent_ordering_config': '点位智能订货配置',
    'point_intelligent_ordering_config_setting': '点位智能订货配置setting',
    'point_order_mode_log': '点位切换模式日志',
    'point_passport_tallyman': '点位通行证理货员',
    'point_priority_log': '点位优先级计算日志表',
    'point_purchase_plan': '点位分拣计划',
    'point_purchase_plan_detail': '点位商品分拣计划详情',
    'point_recall_log': '召回日志表',
    'point_restock_status': '点位补货状态',
    'point_sale_data_log': '点位销售数据记录',
    'point_session_log': '点位Session上报',
    'point_shutdown_data_log': '点位停业明细记录',
    'point_skip_day': '点位过滤表',
    'point_subsidy_rule': '点位补贴模式',
    'point_takeaway': '点位外卖配置',
    'point_takeaway_businesstime': '外卖点位营业时间表',
    'point_temperature_alarm': '点位温度预警',
    'point_video_config': '点位视频监控配置',
    'point_video_file': '点位监控视频文件',
    'point_video_record': '点位视频监控记录',
    'point_view_stats': '点位浏览量统计',
    'price_strategy': '菜单价格策略表',
    'report_commodity_day': '商品销售日报',
    'report_commodity_day_v2': '商品销售日报v2',
    'report_commodity_day_v5': '商品销售日报v5',
    'report_commodity_hour_v4': '销售商品小时报V4',
    'report_company_month_config': '商户月报配置',
    'report_new_user_commodity_pay_log': '用户新客商品统计表',
    'report_new_user_pay_log': '用户新客支付统计表',
    'report_point_day': '点位日报',
    'report_point_day_230911': '点位日报(旧)',
    'report_point_day_action_v3': '点位UV日报V3',
    'report_point_day_v2': '点位日报V2',
    'report_point_day_v3': '点位日报V3',
    'report_point_day_v4': '点位日报V4',
    'report_point_day_v5': '点位日报V5',
    'report_point_day_v6': '点位日报V6(最新)',
    'report_point_hour': '点位小时报',
    'report_point_hour_v4': '点位小时报V4',
    'report_point_month': '点位月报',
    'report_point_month_config': '点位月报配置',
    'report_point_month_v5': '点位月报V5',
    'report_point_month_v6': '点位月报V6(最新)',
    'report_point_week': '点位周报',
    'report_user_commodity_pay_log': '用户购买商品表',
    'report_user_pay_log': '用户支付统计表',
    'sms_send_log': '短信发送记录',
    'sorting_tasks': '点位分拣任务耗时记录表',
    'sys_dict': '系统字典表',
    'takeaway_grab_account': 'Grab外卖商户品牌账户信息',
    'takeaway_order': '接收外卖订单表',
    'tallyman_operation_record': '理货员操作记录',
    'tallyman_operation_record_detail': '理货员操作记录明细',
    'tallyman_repeat_log': '理货员补单记录',
    'tallyman_storage_log': '设备-丰巢柜-运维操作记录',
    'tallyman_storage_takeout': '设备-丰巢柜-运维取出未履约记录',
    'tallyman_tasks': '理货员任务列表',
    'tallyman_tasks_record': '理货员tasks记录',
    'ticket_config': '优惠券基础配置',
    'ticket_config_point': '优惠券开通点位表',
    'ticket_user': '用户优惠券表',
    'user_adyen_store_pay_log': '用户存卡操作记录',
    'user_ccpp_cards': 'CCPP用户Token表',
    'user_email_config': '用户邮件配置表',
    'user_feedback_detail': '用户反馈内容',
    'user_feedback_record': '用户反馈表',
    'user_payment_info': '用户支付统计表',
    'users': '用户表',
    'users_alert_record': '用户提醒记录',
    'users_device_info': '用户设备信息',
    'users_evaluate': '用户评价表',
    'users_firebase': '用户Firebase表',
    'users_order_point': '用户下过单的点位',
    'users_pop_conf': '用户弹窗配置',
    'users_pop_point': '用户弹窗点位',
    'users_pop_user': '用户弹窗回复',
    'users_push_conf': '用户推送配置',
    'users_push_record': '用户推送记录',
    'users_push_unsubscribe': '用户退订记录',
    'users_search_order_record': '用户搜索订单记录',
    'users_third_account': '用户第三方账户表',
    'yunding_customer_detail': '云盯顾客画像数据表',
    'yunding_customer_flow': '云盯客流数据表',
}

# ========== 业务域分组 ==========
DOMAIN_MAP = {
    'order.md': {
        'title': '订单域',
        'desc': '订单全生命周期：下单、支付、商品明细、退款、评价',
        'tables': [
            'order', 'order_product', 'order_product_ext', 'order_ext',
            'order_create_product', 'order_prepay', 'order_refund',
            'order_evaluate', 'order_evaluate_commodity', 'order_evaluate_new',
            'order_pay_ways', 'order_pay_adyen', 'order_pay_adyen_online',
            'order_pay_stripe', 'order_pay_nets', 'order_pay_paynow',
            'order_pay_ccpp', 'order_pay_paypal', 'order_pay_ascan',
            'order_pay_school', 'order_pay_logs', 'order_mqtt_log',
            'takeaway_order',
        ]
    },
    'users.md': {
        'title': '用户域',
        'desc': '用户注册信息、设备信息、反馈、推送、弹窗',
        'tables': [
            'users', 'users_device_info', 'users_firebase', 'users_third_account',
            'users_order_point', 'users_evaluate',
            'user_feedback_record', 'user_feedback_detail',
            'user_email_config', 'user_payment_info',
            'users_push_conf', 'users_push_record', 'users_push_unsubscribe',
            'users_pop_conf', 'users_pop_point', 'users_pop_user',
            'users_alert_record', 'users_search_order_record',
            'user_adyen_store_pay_log', 'user_ccpp_cards',
        ]
    },
    'member.md': {
        'title': '会员域',
        'desc': '会员订阅、积分、任务、退订',
        'tables': [
            'member_users', 'member_orders', 'member_users_scores',
            'member_users_scores_record', 'member_users_task',
            'member_users_pause_record', 'member_unsubscription',
            'member_company', 'member_point_scores',
        ]
    },
    'commodity.md': {
        'title': '商品域',
        'desc': '商品信息、套餐、推荐、菜单、价格策略',
        'tables': [
            'commodity', 'commodity_extend', 'commodity_image',
            'commodity_meal', 'commodity_spices',
            'commodity_recommend', 'commodity_recommend_new',
            'commodity_repurchase_adjusted', 'commodity_repurchase_adjusted_list',
            'commodity_update_log', 'commodity_virtual_events', 'commodity_virtual_soldout_users',
            'menu', 'menu_category', 'menu_commodity',
            'menu_point', 'menu_price_strategy', 'menu_restriction',
            'price_strategy',
        ]
    },
    'point.md': {
        'title': '点位域',
        'desc': '点位属性、营业时间、停业、告警、外卖、智能订货',
        'tables': [
            'point', 'point_ext', 'point_addr',
            'point_business_time', 'point_booked_time_conf',
            'point_close_log', 'point_close_log_day', 'point_close_cancel',
            'point_shutdown_data_log',
            'point_alarm', 'point_alarm_operation',
            'point_temperature_alarm',
            'point_restock_status', 'point_sale_data_log',
            'point_view_stats', 'point_session_log',
            'point_takeaway', 'point_takeaway_businesstime',
            'point_subsidy_rule', 'point_gto',
            'point_intelligent_ordering', 'point_intelligent_ordering_config',
            'point_intelligent_ordering_config_setting',
            'point_image', 'point_image_qr',
            'point_commodity_fenjian_log', 'point_drink_commodity_fenjian_log',
            'point_commodity_inventory_alarm', 'point_commodity_wait',
            'point_purchase_plan', 'point_purchase_plan_detail',
            'point_order_mode_log', 'point_approval',
            'point_handle_log', 'point_recall_log',
            'point_abnormal_order_data_log', 'point_skip_day',
            'point_adyen_store', 'point_google_base',
            'point_best_path_log', 'point_priority_log',
            'point_passport_tallyman', 'point_video_config',
        ]
    },
    'inventory.md': {
        'title': '库存域',
        'desc': '设备库存、门店库存、库存流水',
        'tables': [
            'inventory_device_shelf', 'inventory_point',
            'inventory_flow', 'inventory_point_flow',
            'inventory_device_package',
            'inventory_device_shelf_bak', 'inventory_point_bak',
        ]
    },
    'device.md': {
        'title': '设备域',
        'desc': '智能零售柜信息、子柜、货道、温度、故障、炒制记录',
        'tables': [
            'ai_device', 'ai_device_container', 'ai_device_container_shelf',
            'ai_device_container_shelf_copy', 'ai_device_container_temperature',
            'ai_device_ext', 'ai_device_screen', 'ai_device_storage_box',
            'ai_device_tag', 'ai_device_light_plan',
            'ai_device_preheat_plan', 'ai_device_preheat_plan_log',
            'device_cook_record', 'device_cook_record_log',
            'device_fault_log', 'device_error_log',
            'device_total_power', 'device_workinfo',
            'device_motor_cate', 'device_motor_config',
            'device_operate_log', 'device_mcu_log',
            'device_mqtt_log', 'device_test_mcu',
            'device_upgrage', 'device_upgrage_logs', 'device_version_list',
            'device_activate_list', 'device_issue',
            'device_operation_signaling_log', 'device_processing_log',
            'device_router_mapping', 'devicex_cook_report_log',
            'global_device_cate', 'global_device_list',
            'global_device_motor_config', 'global_device_motor_version',
            'global_device_signal_config', 'global_device_signal_version',
            'global_device_version',
            'cook_firmware', 'chef_craft_dishes',
        ]
    },
    'logistics.md': {
        'title': '央厨/物流域',
        'desc': '央厨生产、库存、货车配送、分拣、排产',
        'tables': [
            'central_kitchen_warehouse', 'central_kitchen_inventory',
            'central_kitchen_inventory_snapshot',
            'central_kitchen_production', 'central_kitchen_production_data',
            'central_kitchen_flow',
            'central_kitchen_picking_task',
            'central_kitchen_car', 'central_kitchen_car_frame',
            'central_kitchen_car_point', 'central_kitchen_car_point_copy',
            'central_kitchen_car_point_new',
            'central_kitchen_car_point_expired_stock',
            'central_kitchen_car_point_log',
            'central_kitchen_car_restock_navigation',
            'central_kitchen_car_tallyman',
            'central_kitchen_car_task', 'central_kitchen_car_task_ext',
            'central_kitchen_driver_location', 'central_kitchen_driver_time',
            'central_kitchen_expired_stock',
            'central_kitchen_frame', 'central_kitchen_frame_flow',
            'central_kitchen_frame_inventory',
            'central_kitchen_help_point',
            'central_kitchen_other_task_conf', 'central_kitchen_other_task_point',
            'central_kitchen_tallyman_operation',
            'central_kitchen_task_log', 'central_kitchen_task_stock_log',
            'aps_order_delivery', 'aps_order_delivery_products',
            'aps_order_delvery_status',
            'allot_train_log', 'booked_allot_train_logs',
            'car_temperature',
            'driver_schedule',
            'sorting_tasks',
            'ck_box_commodity_fenjian_log',
        ]
    },
    'marketing.md': {
        'title': '营销域',
        'desc': '优惠券、礼品卡、活动、广告、邀请',
        'tables': [
            'ticket_config', 'ticket_config_point', 'ticket_user',
            'gift_card_activity', 'gift_card_config', 'gift_card_user', 'gift_card_use_order',
            'activity_config', 'activity_invite_config', 'activity_invite_record',
            'activity_order_log', 'activity_point', 'activity_user',
            'activity_week', 'activity_reparation_order', 'activity_reparation_point',
            'activity_feedback_config', 'activity_feedback_question',
            'activity_feedback_reply', 'activity_feedback_reply_content',
            'ad_material', 'ad_point',
        ]
    },
    'report.md': {
        'title': '报表域（已预聚合）',
        'desc': '系统预聚合的报表数据，覆盖点位日报/月报/小时报、商品销售报、用户支付报等',
        'tables': [
            'report_point_day', 'report_point_day_v2', 'report_point_day_v3',
            'report_point_day_v4', 'report_point_day_v5', 'report_point_day_v6',
            'report_point_day_230911', 'report_point_day_action_v3',
            'report_point_hour', 'report_point_hour_v4',
            'report_point_month', 'report_point_month_v5', 'report_point_month_v6',
            'report_point_month_config', 'report_company_month_config',
            'report_point_week',
            'report_commodity_day', 'report_commodity_day_v2', 'report_commodity_day_v5',
            'report_commodity_hour_v4',
            'report_user_pay_log', 'report_new_user_pay_log',
            'report_user_commodity_pay_log', 'report_new_user_commodity_pay_log',
        ]
    },
}


def main():
    # Read TSV
    rows = []
    with open(TSV_FILE, 'r', encoding='utf-8') as f:
        f.readline()  # skip header
        for line in f:
            parts = line.strip().split('\t')
            if len(parts) >= 4:
                rows.append({
                    'table': parts[0],
                    'column': parts[1],
                    'type': parts[2],
                    'comment': parts[3] if len(parts) > 3 else '',
                    'nullable': parts[4] if len(parts) > 4 else '',
                    'key': parts[5] if len(parts) > 5 else ''
                })

    # Group by table
    table_data = {}
    for r in rows:
        t = r['table']
        if t not in table_data:
            table_data[t] = []
        table_data[t].append(r)

    os.makedirs(OUTPUT_DIR, exist_ok=True)

    # Generate each domain MD
    for filename, config in DOMAIN_MAP.items():
        lines = []
        lines.append(f"# {config['title']}")
        lines.append('')
        lines.append(f"> 库名：`smart_cooker_sg` | {config['desc']}")
        lines.append('>')
        lines.append('> **底层明细数据，未经审计，仅供参考。**')
        lines.append('')

        # Table of contents
        lines.append('## 表清单')
        lines.append('')
        lines.append('| 表名 | 说明 | 字段数 |')
        lines.append('|------|------|--------|')
        for tname in config['tables']:
            if tname in table_data:
                comment = TABLE_COMMENTS.get(tname, '')
                col_count = len(table_data[tname])
                lines.append(f'| [{tname}](#{tname}) | {comment} | {col_count} |')
        lines.append('')
        lines.append('---')
        lines.append('')

        # Each table
        for tname in config['tables']:
            if tname not in table_data:
                continue
            comment = TABLE_COMMENTS.get(tname, '')
            lines.append(f'## {tname}')
            lines.append('')
            if comment:
                lines.append(f'> {comment}')
                lines.append('')
            lines.append('| 字段名 | 类型 | 说明 | 可空 | 键 |')
            lines.append('|--------|------|------|------|-----|')
            for col in table_data[tname]:
                nullable = 'YES' if col['nullable'] == 'YES' else 'NO'
                key = col['key'] if col['key'] else '-'
                ct = col['comment'].replace('|', '\\|') if col['comment'] else '-'
                lines.append(f"| {col['column']} | {col['type']} | {ct} | {nullable} | {key} |")
            lines.append('')
            lines.append('---')
            lines.append('')

        filepath = os.path.join(OUTPUT_DIR, filename)
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write('\n'.join(lines))
        actual = [t for t in config['tables'] if t in table_data]
        print(f'Generated {filename}: {len(actual)} tables')

    # Check uncovered
    covered = set()
    for config in DOMAIN_MAP.values():
        covered.update(config['tables'])
    uncovered = set(table_data.keys()) - covered
    if uncovered:
        print(f'\nUncovered tables ({len(uncovered)}):')
        for t in sorted(uncovered):
            print(f'  {t}: {TABLE_COMMENTS.get(t, "")}')


if __name__ == '__main__':
    main()
