# 商品域 — 低频/未使用表 Schema

> 完整字段定义。仅在高频表未命中时参考。

### commodity_extend

> 商品扩展（成分/营养/过敏源信息）

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | ID | NO | PRI |
| commodity_id | int | 商品id | NO | UNI |
| component | varchar(2000) | 成分 | NO | - |
| nutrition | varchar(2000) | 营养 | NO | - |
| allergy | varchar(2000) | 过敏 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 修改时间 | NO | - |
| status | tinyint | - | NO | - |
| allergy_list | varchar(128) | 过敏源 1:花生 2坚果 3乳制品 4鸡蛋 5鱼 6贝类 7小麦 8大豆 9芹菜 10芥末 11芝麻 12亚硫酸盐 | NO | - |
| component_list | varchar(128) | 成分 1芝士 | NO | - |
| nutrition_image | varchar(256) | 营养图 | NO | - |
| raw_image | varchar(256) | 头图URL源图 | NO | - |
| virtual_uv | int | 虚拟商品uv | NO | - |
| virtual_new_customer | smallint | 新客比例 1-100 | NO | - |
| virtual_user_last | tinyint | 用户尾号 0不限 1:奇数 2偶数 | NO | - |
| custom_id | varchar(32) | 自定义ID | NO | - |

---

### commodity_image

> 商品图片表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint unsigned | ID | NO | PRI |
| commodity_id | bigint | 商品ID | NO | MUL |
| file_id | varchar(100) | 文件ID | NO | - |
| url | varchar(200) | 文件地址 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |

---

### commodity_meal

> 套餐商品（meal_id 指向套餐商品的 commodity.id，commodity_id 指向子商品）

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | ID | NO | PRI |
| meal_id | int | 套餐id 对应商品id | NO | MUL |
| commodity_id | int | 商品id | NO | - |
| commodity_name | varchar(256) | 商品名 | NO | - |
| qty | int | 数量 | NO | - |
| price | int | 套餐内单品价格-分 | NO | - |
| thumb_image | varchar(200) | - | NO | - |

---

### commodity_spices

> 商品配置调料关联表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | ID | NO | PRI |
| commodity_id | int | 商品id | NO | MUL |
| with_spices_id | int | 搭配调料id | YES | - |
| num | int | 调料数量 | NO | - |
| create_time | datetime | 创建时间 | NO | - |

---

### commodity_recommend

> 推荐商品（旧版）

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint unsigned | ID | NO | PRI |
| commodity_id | bigint | 商品ID | NO | UNI |
| company_id | int | 商户id | NO | - |
| recommend_commodity_id | varchar(1000) | 推荐商品id | NO | - |
| is_must | int | 是否必须 1:必须 | NO | - |
| status | int | 状态 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 修改时间 | NO | - |

---

### commodity_recommend_new

> 推荐商品（新版，一对一关系）

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint unsigned | ID | NO | PRI |
| commodity_id | bigint | 原始商品ID | NO | MUL |
| company_id | int | 商户id | NO | - |
| recommend_id | bigint | 推荐商品id | NO | - |
| is_must | int | 是否必须 1:必须 | NO | - |
| status | int | 状态 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 修改时间 | NO | - |

---

### commodity_repurchase_adjusted_list

> 商品复购调整转化表 list（按点位、按天的明细版本）

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | ID | NO | PRI |
| commodity_id | int | 商品id | NO | MUL |
| commodity_name | varchar(1000) | 商品名称 | NO | - |
| buy_times | int | 购买次数 | NO | - |
| repurchase_adjusted_conversion_rate | int | 调整转化率 | NO | - |
| exposure_quantity | int | 曝光数量 | NO | - |
| repurchase_rate_7 | int | 7日内复购率（所有）万分比 | NO | - |
| repurchase_rate_30 | int | 30日内复购率（单品）万分比 | NO | - |
| days_on_shelf | int | 上架天数 | NO | - |
| repurchases_num | int | 复购次数 | NO | - |
| repurchases_users | int | 复购人数 | NO | - |
| supply_quantity | int | 供应数量（销售+损耗） | NO | - |
| shelves_num | int | 上架数量 | NO | - |
| price | int | 价格 | YES | - |
| desc | varchar(1000) | 描述 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 修改时间 | NO | - |
| tag_id | int | 商品标签 | NO | - |
| point_id | int | 点位id(-1:全部) | NO | MUL |
| status | int | 状态 | NO | - |
| day | date | 报告日期 | NO | MUL |

---

### commodity_update_log

> 商品修改记录（字段级变更审计）

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | ID | NO | PRI |
| commodity_id | int | 商品id | NO | MUL |
| create_time | datetime | 创建时间 | NO | MUL |
| field_name | varchar(64) | 字段名 | NO | MUL |
| field_value | varchar(200) | 字段值 | NO | - |
| op_id | int | - | NO | - |

---

### commodity_virtual_events

> 虚拟商品事件（曝光、点击、加购等埋点）

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint unsigned | ID | NO | PRI |
| commodity_id | bigint | 商品ID | NO | - |
| user_id | bigint | userID | NO | - |
| event_id | int | 事件 曝光、点击、加购、提交失败 | NO | - |
| point_id | int | 点位id | NO | MUL |
| create_time | datetime | 创建时间 | NO | MUL |
| did | varchar(64) | 设备号 | NO | - |
| customer_type | tinyint | 用户类型 1:新客 2老客 | NO | - |

---

### commodity_virtual_soldout_users

> 虚拟商品售罄用户记录

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint unsigned | ID | NO | PRI |
| commodity_id | bigint | 商品ID | NO | MUL |
| user_id | bigint | userID | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| did | varchar(64) | 设备号 | NO | MUL |

---

### menu

> 菜单表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint unsigned | ID | NO | PRI |
| company_id | int | 商户id | NO | MUL |
| point_id | int | 点位id | NO | - |
| name | varchar(128) | 菜单名称 | NO | - |
| status | int | 状态 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |
| menu_type | int | 菜单类型 1：普通类型，2：外卖类型 | NO | - |
| halal_type | int | 清真类型 1:InstaChef Halal 2:ESG Halal 3:ESG Non-Halal | NO | - |
| restriction_desc | varchar(1000) | 限制说明 | NO | - |

---

### menu_category

> 菜单分类表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint unsigned | ID | NO | PRI |
| company_id | int | 商户id | NO | MUL |
| name | varchar(50) | 分类名称 | NO | - |
| img_url | varchar(200) | 图标 | NO | - |
| sort | int | 排序数字 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |

---

### menu_point

> 点位授权菜单表（点位与菜单的多对多关系）

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint unsigned | ID | NO | PRI |
| menu_id | bigint | 对应菜单ID | NO | MUL |
| point_id | bigint | 点位ID | NO | MUL |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |

---

### menu_price_strategy

> 菜单价格策略表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint unsigned | ID | NO | PRI |
| menu_id | bigint | 菜单ID | NO | MUL |
| price_strategy_id | bigint | 价格策略ID | NO | MUL |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |

---

### menu_restriction

> 菜单销售限制表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint unsigned | ID | NO | PRI |
| menu_id | bigint | 菜单id | NO | MUL |
| restriction_type | tinyint | 限制类型: 1商品分类 2商品价格 3过敏源 4指定商品 | NO | - |
| restriction_value | text | 限制值 | NO | - |
| status | tinyint(1) | 状态 1:正常 2删除 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |

---

### price_strategy

> 价格策略配置表

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint unsigned | ID | NO | PRI |
| company_id | int | 商户id | NO | - |
| name | varchar(64) | 价格策略名称 | NO | MUL |
| commodity_type | int | 商品类型 1盒菜 2米饭 3调料 4餐具 5饮料 | NO | - |
| price | int | 商品价格(分) 正+ 负- | NO | - |
| status | tinyint(1) | 状态 1:正常 2删除 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |
