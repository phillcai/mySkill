# 库存域 — 低频/未使用表 Schema

> 完整字段定义。仅在高频表未命中时参考。

### inventory_point_flow

> 门店库存流水记录表（低频，4 文件引用）
> 与 inventory_flow 类似但不含 device_id/shelf_id，门店级汇总粒度

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| company_id | int | 商户ID | NO | MUL |
| point_id | int | 点位id | NO | MUL |
| commodity_id | int | 商品id（0=打包袋） | NO | MUL |
| inventory_type | tinyint(1) | 1出库 2入库 3锁定 | NO | - |
| sub_type | tinyint(1) | 1上架入库 2调平入库 3调平出库 4销货出库 5销售出库 6订单锁定 7订单解锁 8系统校正 9货道锁定 10货道解锁 | NO | - |
| amount | int | 变更数量（>0入库 <0出库） | NO | - |
| lock_amount | int | 锁定库存（>0锁定 <0解锁） | YES | - |
| before_amount | int | 变更前数量 | NO | - |
| after_amount | int | 变更后数量 | NO | - |
| operator_id | int | 操作人唯一标识 | NO | - |
| op_order_no | varchar(64) | 销售出库对应的订单号 | NO | - |
| reason | varchar(255) | 操作原因 | NO | - |
| create_time | datetime | 创建时间 | NO | MUL |

---

### inventory_device_package

> 设备打包袋库存表（未使用，0 文件引用）

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int unsigned | - | NO | PRI |
| device_id | int | 货柜id | NO | UNI |
| amount | int | 打包袋库存（默认80个最多） | NO | - |
| lock_amount | int | 锁定库存 | YES | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |

---

### inventory_device_shelf_bak

> 设备库存表备份（未使用，0 文件引用）
> 结构与 inventory_device_shelf 一致，额外含 `day` 字段标识备份日期

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int unsigned | - | NO | PRI |
| company_id | int | 商户ID | NO | MUL |
| point_id | int | 点位id | NO | MUL |
| device_id | int | 货柜id | NO | - |
| cabinet_id | int | 子柜id | NO | - |
| shelf_id | int | 货道id(连续) | NO | - |
| shelf_type | int | 货道类型 1:大盒 2:小盒 4餐具 3大料 5中料 6小料 | YES | - |
| shelf_types | varchar(256) | 上架货道规格 | NO | - |
| shelf_max | int | 货道能存储的最大数量 | NO | - |
| commodity_id | int | 商品id | NO | MUL |
| amount | int | 货道已存储的商品数量 | NO | - |
| lock_amount | int | 锁定库存 | YES | - |
| shelf_status | int | 货道状态 0可用 1不可用 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |
| tally_times | varchar(255) | 货道上架时间 | YES | - |
| day | char(10) | 备份日期 | YES | MUL |

---

### inventory_point_bak

> 门店库存表备份（未使用，0 文件引用）
> 结构与 inventory_point 一致，额外含 `day` 字段标识备份日期

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int unsigned | - | NO | PRI |
| company_id | int | 商户ID | NO | MUL |
| point_id | int | 点位id | NO | MUL |
| commodity_id | int | 商品id | NO | MUL |
| amount | int | 总库存 | NO | - |
| locked_amount | int | 锁定库存 | NO | - |
| unshelf_amount | int | 待上架一体机库存（仓库库存） | YES | - |
| add_amount_time | datetime | 最后新增库存时间 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |
| day | char(10) | 备份日期 | YES | MUL |
