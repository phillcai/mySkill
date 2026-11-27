# 营销域 — 低频/未使用表 Schema

> 完整字段定义。仅在高频表未命中时参考。

### gift_card_activity

> 礼品卡活动

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | bigint | PRI |
| status | int | 1:有效，-1:禁用 |
| create_time | timestamp | 创建时间 |
| update_time | timestamp | 更新时间 |
| title | varchar(64) | 标题 |
| card_code | varchar(32) | 礼品卡编号 |
| valid_begin_time | timestamp | 开始有效时间 |
| valid_end_time | timestamp | 最晚有效时间 |
| company_id | int | 商户id |
| point_id | int | 点位id |
| activity_code | varchar(32) | 活动编码 |
| activity_type | int | 1礼品卡 2优惠券 |

### gift_card_config

> 礼品卡基础配置

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | bigint | PRI |
| status | int | 1:有效，-1:禁用 |
| create_time | timestamp | 创建时间 |
| update_time | timestamp | 更新时间 |
| title | varchar(64) | 标题 |
| card_price | int | 礼品卡金额-分 |
| issue_type | int | 发行场景：1:活动免费送、2:指定用户 |
| buy_price | int | 购买金额-分 |
| valid_begin_time | timestamp | 开始有效时间 |
| valid_end_time | timestamp | 最晚有效时间 |
| send_max_num | int | 最多发送数量 |
| one_limit_num | int | 一个用户限领次数 |
| day_limit_num | int | 一个用户一天限领次数 |
| desc | varchar(512) | 使用说明 |
| card_code | varchar(32) | 礼品卡编号（UNI） |
| create_user | int | 创建人 |
| update_user | int | 最后修改人 |
| total_get_num | int | 已经领取数量 |
| total_use_num | int | 已经使用数量 |
| company_id | int | 商户id |
| investor_percent | mediumint | 投资商分摊比例 0-100 |
| icon | varchar(256) | icon图 |

### gift_card_user

> 用户礼品卡表

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | bigint | PRI |
| status | int | 1:未使用，2:已使用，-1:禁用 |
| create_time | timestamp | 创建时间 |
| update_time | timestamp | 更新时间 |
| title | varchar(64) | 标题 |
| card_price | int | 礼品卡原始金额-分 |
| remain_price | int | 礼品卡剩余金额-分 |
| user_id | bigint | 用户id |
| card_code | varchar(32) | 礼品卡编号（对应 config） |
| card_key | varchar(64) | 卡密（UNI） |
| valid_begin_time | timestamp | 开始有效时间 |
| valid_end_time | timestamp | 最晚有效时间 |
| come_from | varchar(64) | 来源 |
| company_id | int | 商户id |
| op_name | varchar(64) | 操作人 |
| card_type | tinyint | 卡类型：1其他渠道领取(税前) 2购买(税后) |

### gift_card_use_order

> 礼品卡使用记录

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | bigint | PRI |
| status | int | 状态 |
| create_time | timestamp | 创建时间 |
| update_time | timestamp | 更新时间 |
| order_no | varchar(64) | 订单号 |
| card_id | bigint | gift_card_user 表 id |
| use_price | int | 使用金额-分 |
| remark | varchar(64) | 备注 |
| user_id | bigint | 用户id |

### activity_invite_config

> 邀请活动配置

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | bigint | PRI |
| status | int | 1:有效，-1:禁用 |
| create_time | timestamp | 创建时间 |
| update_time | timestamp | 更新时间 |
| valid_begin_time | timestamp | 开始有效时间 |
| valid_end_time | timestamp | 最晚有效时间 |
| friend_ticket_conf_id | int | 赠送给被邀请人优惠券id |
| friend_min_paid | int | 被邀请人最低支付 |
| scores | int | 赠送积分 |
| investor_percent | mediumint | 投资商分摊比例 0-100 |
| invite_title | varchar(256) | 邀请标题 |

### activity_week

> 活动周期

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | bigint | PRI |
| status | int | 1:有效，-1:禁用 |
| create_time | timestamp | 创建时间 |
| update_time | timestamp | 更新时间 |
| week_day | varchar(30) | 周几 |
| activity_id | int | 活动id |

### ad_material

> 广告素材

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | int | PRI |
| name | varchar(64) | 名字 |
| status | int | 1上架，2下架 |
| create_time | timestamp | 创建时间 |
| update_time | timestamp | 更新时间 |
| show_screen | int | 投放屏幕 1:广告屏，2:点餐屏 |
| ad_type | int | 广告类型 1:视频，2图片 |
| ad_url | varchar(4000) | 资源url |
| company_id | int | 商户id |
| begin_time | varchar(10) | 播放开始时间 |
| end_time | varchar(10) | 播放结束时间 |
| play_time | varchar(500) | 播放时间 |
| ad_style | int | 广告屏模板 0全屏、1上下分屏 2:头部 3中部 4:教育位 5泳道位 |
| ad_down_url | varchar(4000) | 下屏资源url |
| show_commodity | tinyint | 点位商品 0:不限 1:有甜品 2:有甜品和饮料 |
| join_user | tinyint | 投放用户 0:不限 1:非会员 4:付费会员 |
| user_feature | tinyint | 用户特征 0:不限 1未用第一件免费 ... |
| jump_url | varchar(256) | 跳转链接 |
| raw_image | varchar(4000) | 源图 |
| down_raw_image | varchar(4000) | 下屏资源源图 |
| ad_point | tinyint | 投放点位 1:部分点位 2:排除点位 3:全部点位 |
| ad_show_type | tinyint | 投放日期 0永久 1时间段 |
| ad_show_begin | datetime | 投放开始时间 |
| ad_show_end | datetime | 投放结束时间 |
| sort_value | int | 排序 大的在前 |
| device_model | varchar(200) | 投放设备 1:X1.3 2:X1.3丰巢柜 3:Xmini 4:Xmini双微波 5X1.5 |
| android_version | varchar(200) | 安卓版本 |
| ios_version | varchar(200) | ios版本 |
| join_user_new | varchar(200) | 投放用户(新) 0:不限 1:非会员 4:付费会员 5:过期会员 6未注册 7注册未下单 |
| user_feature_new | varchar(200) | 用户特征(新) |
| drink_allowed | tinyint | 饮料 1:可售 2不可售 |
| dessert_allowed | tinyint | 甜品 1:可售 2不可售 |

### ad_point

> 广告投放点位

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | int | PRI |
| ad_id | int | 广告id |
| point_id | int | 点位id |
| status | int | 状态 |
| create_time | timestamp | 创建时间 |
| update_time | timestamp | 更新时间 |

### ticket_config_point

> 优惠券开通点位表

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | bigint | PRI |
| status | int | 0:有效，1:已使用 |
| create_time | timestamp | 创建时间 |
| update_time | timestamp | 更新时间 |
| ticket_conf_id | bigint | 优惠券配置id |
| point_id | int | 点位id（0=所有点位） |
