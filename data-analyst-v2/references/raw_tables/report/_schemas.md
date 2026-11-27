# 报表域 — 表 Schema

## 最新版表 Schema

### report_point_day_v6

> 点位日报V6（最新版），粒度：点位 + 天

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| point_id | int | 点位id | NO | MUL |
| status | int | 状态 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | timestamp | - | NO | - |
| company_id | int | 商户id | NO | - |
| investor_id | int | 投资商id | NO | - |
| day | date | 报告日期 | NO | MUL |
| month | char(7) | 月 | YES | - |
| R1_S | int | 正常销售收入 (自营)-按菜单原始售价计算-（非退款） | NO | - |
| R1_S_paid | int | R1_S中-实付(含税) | NO | - |
| R1_S_box | int | R1_S中-盒菜数 | NO | - |
| R1_S_takeaway | int | r1s的外卖 | NO | - |
| R2_F | int | 正常销售收入 (加盟)-按菜单原始售价计算-（非退款，非补发、非权益商品） | NO | - |
| R2_F_paid | int | R2_F-实付(含税) | NO | - |
| R2_F_pay | int | R2_F-实付(不含税) | YES | - |
| R2_F_box | int | R2_F中-盒菜数 | NO | - |
| R3_P | int | 正常销售供应链收入-按供货价计算-（非退款，非补发、非权益商品） | NO | - |
| R4_P | int | 权益商品收入 (平台)-按实付金额计算-（非退款，仅权益商品） | NO | - |
| R5_S | int | 减：优惠平台分摊 (自营)-平台承担的优惠金额-销售订单（非退款） | NO | - |
| R6_P | int | 减：优惠平台分摊 (加盟)-平台承担的优惠金额-销售订单（非退款，非补发、非权益商品） | NO | - |
| R7_F | int | 减：优惠加盟商分摊 (加盟)-加盟商承担的优惠金额-销售订单（非退款，非补发、非权益商品） | NO | - |
| R8_S | int | 减：优惠加盟商分摊 (自营)-加盟商承担的优惠金额-销售订单（非退款） | NO | - |
| R9_SP | int | Prime会员收入-按点位归属的会员费（净额） | NO | - |
| R10_P | int | 加盟商物流收入 (平台) R2_F中销售盒菜数量 * 0.5 SGD | NO | - |
| R11_P | int | 加盟商软件服务费收入 (平台)-R1_F的实付金额(含税) * 5.5% | NO | - |
| R12_P | int | 设备租赁收入 (平台)-点位扩展配置 | NO | - |
| R13_F | int | 停业补偿收入 (加盟) | NO | - |
| R14_F | int | 补货延迟补偿收入 (加盟) | NO | - |
| R15_P | int | 场地拉电收入 | NO | - |
| R16_P | int | 设备安装收入 | NO | - |
| R17_P | int | 设备移机收入 | NO | - |
| C1_SP | int | 央厨成本-按央厨价计算-销售订单（出库商品） | NO | - |
| C2_F | int | 供货成本 (加盟)-按加盟商供货价计算-销售订单（非退款，非补发、非权益商品） | NO | - |
| C3_SP | int | 货损成本-特定出库模式的央厨成本-出入库流水（D销货出库） | NO | - |
| C4_SP | int | 测试订单成本-按央厨价计算-测试订单（出库商品） | NO | - |
| C5_SP | int | 平台物流成本-按补货次数分摊 | NO | - |
| C6_SP | int | 设备折旧成本 | NO | - |
| C7_SP | int | 平台软件服务成本-R1_S的实付金额(含税) * 4% | NO | - |
| C8_SP | int | 维护成本-按点位分摊 | NO | - |
| C9_SF | int | GTO成本-销售提成 | NO | - |
| C10_F | int | 加盟商物流成本 = R10_P | NO | - |
| C11_F | int | 加盟商软件服务成本 = R11_P | NO | - |
| C12_F | int | 设备租赁成本 = R12_P | NO | - |
| C13_P | int | 停业补偿成本 (平台) = R13_F | NO | - |
| C14_P | int | 补货延迟补偿成本 (平台) = R14_F | NO | - |
| C15_S | int | 场地拉电成本 = R15_P | NO | - |
| C16_S | int | 设备安装成本 = R16_P（默认1000SGD） | NO | - |
| C17_S | int | 设备移机成本 = R17_P（默认1000SGD） | NO | - |
| C18_SF | int | 水电成本-点位扩展配置 | NO | - |
| C19_SF | int | 位置租赁成本-点位扩展配置 | NO | - |
| C20_SF | int | 固定成本-点位扩展配置 | NO | - |
| pay_pos_cost | int | 外卖投放成本 | NO | - |
| C22_S | int | 外卖投放成本 | NO | - |
| restocking_num | int | 当天补货次数 | NO | - |
| peak_failure_time | int | 高峰故障时间（分） | NO | - |
| outstock_num | int | 高峰缺货小时数 | NO | - |
| normal_fault_time | int | 平时故障时间 | NO | - |
| R1_S_other | int | 正常销售收入 (自营)-饮料甜品 | NO | - |
| R1_S_other_paid | int | R1_S_other中-实付(含税) | NO | - |
| R2_F_other | int | 正常销售收入 (加盟)-饮料甜品 | NO | - |
| R2_F_other_paid | int | R2_F_other-实付(含税) | NO | - |
| R3_P_other | int | 正常销售供应链收入-饮料甜品 | NO | - |
| R4_P_other | int | 权益商品收入 (平台)-饮料甜品 | NO | - |
| R5_S_other | int | 优惠平台分摊 (自营)-饮料甜品 | NO | - |
| R6_P_other | int | 优惠平台分摊 (加盟)-饮料甜品 | NO | - |
| R7_F_other | int | 优惠加盟商分摊 (加盟)-饮料甜品 | NO | - |
| R8_S_other | int | 优惠加盟商分摊 (自营)-饮料甜品 | NO | - |
| R11_P_other | int | 加盟商软件服务费收入-饮料甜品 | NO | - |
| C1_SP_other | int | 央厨成本-饮料甜品 | NO | - |
| C2_F_other | int | 供货成本 (加盟)-饮料甜品 | NO | - |
| C3_SP_other | int | 货损成本-饮料甜品 | NO | - |
| C4_SP_other | int | 测试订单成本-饮料甜品 | NO | - |
| C7_SP_other | int | 平台软件服务成本-饮料甜品 | NO | - |
| C11_F_other | int | 加盟商软件服务成本-饮料甜品 | NO | - |
| R18_S | int | 团餐补贴收入 | NO | - |
| C21_SP | int | 设备仓储费用对应的成本 | NO | - |
| outstock_hour | varchar(256) | 缺货小时 | NO | - |
| customer_new | int | 新客订单 | YES | - |
| customer_repeat | int | 老客订单 | YES | - |
| R2_F_paid_nets | int | R2_F_paid中的nets | YES | - |
| R1_S_Paid_CK | int | ck商品实付-不含税 | YES | - |
| R1_S_Paid_OEM | int | oem商品实付-不含税 | YES | - |
| R1_S_Paid_ESG | int | esg商品实付-不含税 | YES | - |
| R1_S_Paid_Drink | int | 饮料商品实付-不含税 | YES | - |
| R1_S_Paid_Dessert | int | 甜品实付-不含税 | YES | - |
| R1_S_Paid_Season | int | 其他 | YES | - |
| R5_S_T | int | 市场推广成本 | YES | - |
| R5_S_E | int | 异常补贴成本 | YES | - |
| R9_SP_T | int | 会员补贴 | YES | - |
| C1_SP_CK | int | 央厨生产商品成本-盒菜（按建议售价60%） | YES | - |
| C1_SP_OEM | int | 自有商品外采成本 | YES | - |
| C1_SP_ESG | int | esg-厨房价格 | YES | - |
| C1_SP_Drink | int | drink-厨房价格 | YES | - |
| C1_SP_Dessert | int | dessert-厨房价格 | YES | - |
| C1_SP_Season | int | 调料-厨房价格 | YES | - |
| C3_SP_T | int | fashDeal 补贴 | YES | - |
| C1_S_takeaway | int | 外卖商品成本 | YES | - |

---

### report_point_month_v6

> 点位月报V6（最新版），粒度：点位 + 月

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| point_id | int | 点位id | NO | MUL |
| status | int | 状态 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | timestamp | - | NO | - |
| company_id | int | 商户id | NO | - |
| investor_id | int | 投资商id | NO | - |
| month | char(7) | 月 | YES | MUL |
| R1_S | int | 正常销售收入 (自营) | NO | - |
| R1_S_paid | int | R1_S中-实付(含税) | NO | - |
| R1_S_box | int | R1_S中-盒菜数 | NO | - |
| R1_S_takeaway | int | r1s的外卖 | NO | - |
| C1_S_takeaway | int | 外卖商品成本 | YES | - |
| R2_F | int | 正常销售收入 (加盟) | NO | - |
| R2_F_paid | int | R2_F-实付(含税) | NO | - |
| R2_F_pay | int | R2_F-实付(不含税) | YES | - |
| R2_F_box | int | R2_F中-盒菜数 | NO | - |
| R3_P | int | 正常销售供应链收入 | NO | - |
| R4_P | int | 权益商品收入 (平台) | NO | - |
| R5_S | int | 优惠平台分摊 (自营) | NO | - |
| R6_P | int | 优惠平台分摊 (加盟) | NO | - |
| R7_F | int | 优惠加盟商分摊 (加盟) | NO | - |
| R8_S | int | 优惠加盟商分摊 (自营) | NO | - |
| R9_SP | int | Prime会员收入 | NO | - |
| R10_P | int | 加盟商物流收入 (平台) | NO | - |
| R11_P | int | 加盟商软件服务费收入 (平台) | NO | - |
| R12_P | int | 设备租赁收入 (平台) | NO | - |
| R13_F | int | 停业补偿收入 (加盟) | NO | - |
| R14_F | int | 补货延迟补偿收入 (加盟) | NO | - |
| R15_P | int | 场地拉电收入 | NO | - |
| R16_P | int | 设备安装收入 | NO | - |
| R17_P | int | 设备移机收入 | NO | - |
| C1_SP | int | 央厨成本 | NO | - |
| C2_F | int | 供货成本 (加盟) | NO | - |
| C3_SP | int | 货损成本 | NO | - |
| C4_SP | int | 测试订单成本 | NO | - |
| C5_SP | int | 平台物流成本 | NO | - |
| C6_SP | int | 设备折旧成本 | NO | - |
| C7_SP | int | 平台软件服务成本 | NO | - |
| C8_SP | int | 维护成本 | NO | - |
| C9_SF | int | GTO成本-销售提成 | NO | - |
| C10_F | int | 加盟商物流成本 = R10_P | NO | - |
| C11_F | int | 加盟商软件服务成本 = R11_P | NO | - |
| C12_F | int | 设备租赁成本 = R12_P | NO | - |
| C13_P | int | 停业补偿成本 (平台) = R13_F | NO | - |
| C14_P | int | 补货延迟补偿成本 (平台) = R14_F | NO | - |
| C15_S | int | 场地拉电成本 = R15_P | NO | - |
| C16_S | int | 设备安装成本 = R16_P | NO | - |
| C17_S | int | 设备移机成本 = R17_P | NO | - |
| C18_SF | int | 水电成本 | NO | - |
| C19_SF | int | 位置租赁成本 | NO | - |
| C20_SF | int | 固定成本 | NO | - |
| C22_S | int | 外卖投放成本 | NO | - |
| R1_S_other | int | 正常销售收入 (自营)-饮料甜品 | NO | - |
| R1_S_other_paid | int | R1_S_other中-实付(含税) | NO | - |
| R2_F_other | int | 正常销售收入 (加盟)-饮料甜品 | NO | - |
| R2_F_other_paid | int | R2_F_other-实付(含税) | NO | - |
| R3_P_other | int | 正常销售供应链收入-饮料甜品 | NO | - |
| R4_P_other | int | 权益商品收入 (平台)-饮料甜品 | NO | - |
| R5_S_other | int | 优惠平台分摊 (自营)-饮料甜品 | NO | - |
| R6_P_other | int | 优惠平台分摊 (加盟)-饮料甜品 | NO | - |
| R7_F_other | int | 优惠加盟商分摊 (加盟)-饮料甜品 | NO | - |
| R8_S_other | int | 优惠加盟商分摊 (自营)-饮料甜品 | NO | - |
| R11_P_other | int | 加盟商软件服务费收入-饮料甜品 | NO | - |
| C1_SP_other | int | 央厨成本-饮料甜品 | NO | - |
| C2_F_other | int | 供货成本 (加盟)-饮料甜品 | NO | - |
| C3_SP_other | int | 货损成本-饮料甜品 | NO | - |
| C4_SP_other | int | 测试订单成本-饮料甜品 | NO | - |
| C7_SP_other | int | 平台软件服务成本-饮料甜品 | NO | - |
| C11_F_other | int | 加盟商软件服务成本-饮料甜品 | NO | - |
| bd_sales | varchar(32) | BD/Sales | NO | - |
| restocking_num | int | 月补货次数 | YES | - |
| R_S_day | int | 日均收入 | YES | - |
| C_S_day | int | 日均成本 | YES | - |
| R18_S | int | 团餐补贴收入 | NO | - |
| C21_SP | int | 设备仓储费用对应的成本 | NO | - |
| R1_S_Paid_CK | int | ck商品实付-不含税 | YES | - |
| R1_S_Paid_OEM | int | oem商品实付-不含税 | YES | - |
| R1_S_Paid_ESG | int | esg商品实付-不含税 | YES | - |
| R1_S_Paid_Drink | int | 饮料商品实付-不含税 | YES | - |
| R1_S_Paid_Dessert | int | 甜品实付-不含税 | YES | - |
| R1_S_Paid_Season | int | 其他 | YES | - |
| R5_S_T | int | 市场推广成本 | YES | - |
| R5_S_E | int | 异常补贴成本 | YES | - |
| R9_SP_T | int | 会员补贴 | YES | - |
| C1_SP_CK | int | 央厨生产商品成本 | YES | - |
| C1_SP_OEM | int | 自有商品外采成本 | YES | - |
| C1_SP_ESG | int | esg-厨房价格 | YES | - |
| C1_SP_Drink | int | drink-厨房价格 | YES | - |
| C1_SP_Dessert | int | dessert-厨房价格 | YES | - |
| C1_SP_Season | int | 调料-厨房价格 | YES | - |
| C3_SP_T | int | fashDeal 补贴 | YES | - |
| confirm_time | datetime | 确认时间 | NO | - |
| pay_pos_cost | int | pos机成本 | NO | - |

---

### report_point_hour_v4

> 点位小时报V4，粒度：点位 + 订单来源 + 新老客 + 天 + 小时

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| status | int | 状态 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | timestamp | - | NO | - |
| day | date | 报告日期 | NO | MUL |
| hour | int | 小时 | NO | - |
| point_id | int | 点位id | NO | - |
| company_id | int | 商户id | NO | - |
| investor_id | int | 投资商id | NO | - |
| order_source | int | 订单来源 0:小程序 5:点餐屏 8:grab 9:app | NO | - |
| is_new_user | int | 0:老用户 1:新用户 | NO | - |
| order_num | int | 已支付订单数 | NO | - |
| pay_amount | int | 实付收入（含税） | NO | - |
| refund_amount | int | 退款金额 | NO | - |
| product_num | int | 销售商品数（售价>0） | NO | - |
| agreement_order_num | int | 履约订单数 C1+C2+C7 | NO | - |
| agreement_product_num | int | 履约商品数（售价>0） | NO | - |
| agreement_income | int | 履约实付收入（含税） | NO | - |
| add_car_uv | int | 加购uv | NO | - |
| menu_uv | int | 菜单uv | NO | - |
| submit_order_uv | int | 提交订单uv | NO | - |
| finish_pay_uv | int | 完成支付uv | NO | - |

---

### report_point_hour_YYYYMM（按年月分表）

> 点位小时级库存报表，按年月分表存储。表名格式：`smart_cooker_sg.report_point_hour_YYYYMM`（如 `smart_cooker_sg.report_point_hour_202603` = 2026年3月）。
>
> **与 `report_point_hour` 的区别**：`report_point_hour` 是单表，`report_point_hour_YYYYMM` 按月分表，数据量更大、时间跨度更长。两者字段结构相同。
>
> **与 `dws_point_session_log` 的区别**：`dws_point_session_log` 记录的是每次 Session 启动时的点位库存快照；本表记录的是每小时级别的点位库存汇总数据（初始库存/入库/销售出库/其他出库/锁定/剩余），粒度为 **点位 + 商品 + 天 + 小时**。需要小时级库存数据时应使用本表。

#### 分表规则

| 属性 | 值 |
|------|-----|
| 表名模式 | `smart_cooker_sg.report_point_hour_YYYYMM` |
| 分表键 | 年月（YYYYMM），如 202603 |
| 数据粒度 | 一行 = 一个点位 + 一个商品 + 一天 + 一小时 |

#### 字段说明

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | 自增主键 | NO | PRI |
| create_time | datetime | 创建时间 | YES | - |
| update_time | timestamp | 更新时间 | YES | - |
| status | int | 状态 | NO | - |
| point_id | int | 点位ID | NO | - |
| investor_id | int | 投资商ID | NO | - |
| company_id | int | 商户ID | NO | - |
| day | varchar | 报告日期（YYYY-MM-DD） | NO | - |
| hour | int | 小时（0-23） | NO | - |
| initial_stock | int | 该小时初始库存数量 | NO | - |
| putin_stock | int | 该小时入库数量 | NO | - |
| sale_out_stock | int | 该小时销售出库数量 | NO | - |
| other_out_stock | int | 该小时其他出库数量 | NO | - |
| locked_stock | int | 该小时锁定库存数量 | NO | - |
| remain_stock | int | 该小时剩余库存数量 | NO | - |
| commodity_id | int | 商品ID（对应 dws_commodity.id） | NO | - |

#### 查询示例

```sql
-- 查询某点位某天各小时的库存变化
SELECT
    rph.day,
    rph.hour,
    c.name AS 商品名称,
    rph.initial_stock AS 初始库存,
    rph.putin_stock AS 入库,
    rph.sale_out_stock AS 销售出库,
    rph.remain_stock AS 剩余库存
FROM smart_cooker_sg.report_point_hour_202603 rph
LEFT JOIN smart_cooker_dws.dws_commodity c ON rph.commodity_id = c.id
WHERE rph.point_id = {点位ID}
  AND rph.day = '{日期}'
  AND c.commodity_type = 1  -- 仅盒菜
ORDER BY rph.hour, c.name;
```

```sql
-- 跨月查询（UNION ALL）
SELECT * FROM smart_cooker_sg.report_point_hour_202602
WHERE point_id = {点位ID} AND day >= '2026-02-25'
UNION ALL
SELECT * FROM smart_cooker_sg.report_point_hour_202603
WHERE point_id = {点位ID} AND day <= '2026-03-05'
ORDER BY day, hour, commodity_id;
```

---

### report_point_week

> 点位周报，粒度：点位 + 周（周一至周日）

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| point_id | int | 点位id | NO | MUL |
| status | int | 状态 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | timestamp | - | NO | - |
| company_id | int | 商户id | NO | - |
| investor_id | int | 投资商id | NO | MUL |
| agreement_product_amount | int | 总收入(含礼品卡)-分 | NO | - |
| gift_card_amount | int | 礼品卡-分 | NO | - |
| total_cost | int | 总成本-分 | NO | - |
| activity_amount | int | 活动抵扣-分 | NO | - |
| bill_no | varchar(64) | 账单编号 | NO | UNI |
| begin_time | date | 账单开始时间（周一） | NO | MUL |
| end_time | date | 账单结束时间（周日） | NO | - |

---

### report_commodity_day_v5

> 商品销售日报V5（最新版），粒度：点位 + 商品 + 天

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| point_id | int | 点位id | NO | MUL |
| status | int | 状态 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | timestamp | - | NO | - |
| commodity_id | int | 商品id | NO | MUL |
| commodity_name | varchar(128) | 商品名 | NO | - |
| day | date | 日期 | NO | - |
| sale_num | int | 销售数量 | NO | - |
| expire_num | int | 过期数 | YES | - |
| company_id | int | 商户id | NO | - |
| investor_id | int | 投资商id | NO | MUL |
| pay_price | int | 支付金额-分 | NO | - |
| supply_price | int | 供货金额-分 | NO | - |
| menu_price | int | 菜单售价总额（不含税）-分 | NO | - |
| tax_price | int | 税费-分 | NO | - |
| subsidy_price | int | 补贴金额总额（不含税）-分 | NO | - |
| subsidy_tax | int | 补贴金额 + GST 税额的合计-分 | NO | - |
| group_meal_subsidy_price | int | 团餐补贴金额（固定价格活动）-分 | NO | - |

---

### report_commodity_hour_v4

> 销售商品小时报V4，粒度：点位 + 商品 + 订单来源 + 新老客 + 炒制方式 + 天 + 小时

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| status | int | 状态 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | timestamp | - | NO | - |
| day | date | 报告日期 | NO | MUL |
| hour | int | 小时 | NO | - |
| point_id | int | 点位id | NO | - |
| company_id | int | 商户id | NO | - |
| investor_id | int | 投资商id | NO | - |
| order_source | int | 订单来源 0:小程序 5:点餐屏 8:grab 9:app | NO | - |
| is_new_user | int | 0:老用户 1:新用户 | NO | - |
| cook_place | int | 炒制方式 1:发热仓 2:微波 3:无需炒制 | NO | - |
| commodity_id | bigint | 商品ID | NO | MUL |
| commodity_name | varchar(64) | 商品名称 | NO | - |
| reason_type | varchar(64) | 归类 | NO | - |
| amount | int | 数量 | NO | - |
| commodity_type | tinyint | 商品类型 1:盒菜 2:米饭 3:调料 4:餐具 | YES | - |

---

### report_user_pay_log

> 用户支付统计表，粒度：用户 + 天

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | 用户支付log | NO | PRI |
| date | date | 支付时间 | NO | MUL |
| user_id | varchar(64) | 用户id（点餐屏卡号md5） | YES | MUL |
| point_id | int | 首次下单点位 | NO | MUL |
| source | int | 0:app 1:app安卓 2:appIos 3:点餐屏 | YES | - |
| version_code | varchar(20) | 版本号 | YES | - |
| pay_amount | int | 支付金额 | YES | - |
| pay_num | int | 当日支付笔数 | YES | - |
| is_new | int | 1:新客 2:30天内支付用户 3:上月支付用户 4:历史用户 | YES | - |
| first_pay_sub | int | 距离首单天数 | YES | - |
| last_pay_sub | int | 距离上笔订单天数 | YES | - |
| create_time | timestamp | - | NO | - |
| update_time | timestamp | - | NO | - |

---

### report_new_user_pay_log

> 用户新客支付统计表，粒度：用户（一行 = 一个新客的全生命周期统计）

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | 用户支付log | NO | PRI |
| date | date | 首次支付时间 | NO | MUL |
| active_date | date | 首次注册时间 | NO | - |
| user_id | varchar(64) | 用户id（点餐屏卡号md5） | YES | MUL |
| point_id | int | 首次下单点位 | NO | MUL |
| source | int | 0:点餐屏 1:app安卓 2:appIos | YES | - |
| version_code | varchar(20) | 版本号 | YES | - |
| first_pay_amount | int | 首单支付金额 | YES | - |
| first_pay_num | int | 首日订单数 | YES | - |
| first_item_amount | int | 首单订单金额 | YES | - |
| first_discount_price | int | 首单优惠金额 | YES | - |
| total_amount3 | int | 3天内支付金额 | YES | - |
| total_amount7 | int | 4-7天内支付金额 | YES | - |
| total_amount15 | int | 8-15天内支付金额 | YES | - |
| total_amount30 | int | 16-30天内支付金额 | YES | - |
| total_amount60 | int | 31-60天内支付金额 | YES | - |
| total_amount90 | int | 61-90天内支付金额 | YES | - |
| total_num3 | int | 3天内支付笔数 | YES | - |
| total_num7 | int | 4-7天内支付笔数 | YES | - |
| total_num15 | int | 8-15天内支付笔数 | YES | - |
| total_num30 | int | 16-30天内支付笔数 | YES | - |
| total_num60 | int | 21-60天内支付笔数 | YES | - |
| total_num90 | int | 61-90天内支付笔数 | YES | - |
| total_num | int | 总计 | YES | - |
| total_amount | int | 总计金额 | YES | - |
| last_pay_time | date | 最后支付时间 | NO | MUL |
| create_time | timestamp | - | NO | - |
| update_time | timestamp | - | NO | - |

---

### report_user_commodity_pay_log

> 用户购买商品表，粒度：用户 + 商品 + 天

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | 用户支付log | NO | PRI |
| date | date | 购买时间 | NO | MUL |
| user_id | varchar(64) | 用户id（点餐屏卡号md5） | YES | MUL |
| point_id | int | 首次下单点位 | NO | MUL |
| source | int | 0:小程序 1:美团外卖 2:饿了么外卖 3:异常订单 4:员工餐 5:点餐屏 6:doordash 7:uber 8:grab 9:app | YES | - |
| commodity_id | int | 商品id | YES | MUL |
| sale_num | int | 购买数量 | YES | - |
| is_new | int | 1:新购买 2:重复购买 3:其他无用户id | YES | - |
| is_new_user | int | 1:新客 2:老客 3:其他无用户id | YES | - |
| create_time | timestamp | - | NO | - |
| update_time | timestamp | - | NO | - |

---

### report_new_user_commodity_pay_log

> 用户新客商品统计表，粒度：用户 + 商品

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | 用户支付log | NO | PRI |
| date | date | 首次支付时间 | NO | MUL |
| user_id | varchar(64) | 用户id（点餐屏卡号md5） | YES | MUL |
| point_id | int | 首次下单点位 | NO | MUL |
| source | int | 0:点餐屏 1:app安卓 2:appIos | YES | - |
| commodity_id | int | 商品id | YES | MUL |
| first_sale_num | int | 购买数量 | YES | - |
| total_num | int | 总计 | YES | - |
| last_pay_time | date | 最后购买时间 | NO | - |
| create_time | timestamp | - | NO | - |
| update_time | timestamp | - | NO | - |

---

## 历史版本表 Schema

<details>
<summary>report_point_day（初版，51 字段）</summary>

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| point_id | int | 点位id | NO | MUL |
| status | int | 状态 | NO | - |
| day | date | 报告日期 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | timestamp | - | NO | - |
| company_id | int | 商户id | NO | - |
| sale_order_num | int | 销售订单数 | NO | - |
| sale_order_amount | int | 销售订单营业额-分 | NO | - |
| sale_product_num | int | 销售商品数量 | NO | - |
| sale_product_cost | int | 销售商品成本-分 | NO | - |
| sale_profit | int | 销售毛利-分 | NO | - |
| putin_product_num | int | 上架商品数-不含餐具 | NO | - |
| putin_product_cost | int | 上架商品成本-分 | NO | - |
| wms_putin_num | int | 上架库存-包含餐具 | NO | - |
| wms_putin_cost | int | 上架总成本-包含餐具 | NO | - |
| wms_sale_num | int | 销售出库 | NO | - |
| wms_dispose_num | int | 销货出库 | NO | - |
| wms_balance_num | int | 库存调平 | NO | - |
| wms_remain_num | int | 剩余库存 | NO | - |
| refund_order_num | int | 退款订单数 | NO | - |
| refund_amount | int | 退款金额-分 | NO | - |
| investor_id | int | 投资商id | NO | MUL |
| err_order_num | int | 异常订单数 | NO | - |
| err_order_amount | int | 异常订单营业额-分 | NO | - |
| test_order_num | int | 测试订单数 | NO | - |
| test_product_num | int | 测试商品数量 | NO | - |
| test_product_cost | int | 测试商品成本-分 | NO | - |
| sale_bu_product_num | int | 销售商品数量-补单 | NO | - |
| sale_bu_product_cost | int | 销售商品成本-分-补单 | NO | - |
| refund_product_num | int | 退款商品数 | NO | - |
| wms_balance_num_out | int | 库存调平（-） | NO | - |
| wms_replenish_out | int | 补单出库 | NO | - |
| wms_test_out | int | 测试出库 | NO | - |
| agreement_product_amount | int | 履约商品销售额 | NO | - |
| stock_out_cost | int | 临期库存炒制下单出库成本 | NO | - |
| supply_stock_out_cost | int | 投资商临期库存炒制下单出库成本 | NO | - |
| stock_out_num | int | 临期库存炒制下单出库数量 | NO | - |
| wms_dispose_cost | int | 销货出库成本 | NO | - |
| supply_wms_dispose_cost | int | 投资商销货出库成本 | NO | - |
| supply_sale_product_cost | int | 投资商销售商品出库成本 | NO | - |
| supply_putin_product_cost | int | 投资商上架商品成本 | NO | - |
| supply_wms_putin_cost | int | 投资商上架商品成本 | NO | - |
| err_product_num | int | 异常商品数量 | NO | - |
| supply_test_product_cost | int | 投资商测试商品出库成本 | NO | - |
| supply_sale_bu_product_cost | int | 投资商补单商品出库成本 | NO | - |
| inventory_balance_out_cost | int | 盘点出库成本 | NO | - |
| supply_inventory_balance_out_cost | int | 投资商盘点出库成本 | NO | - |
| supply_gift_card_amount | int | 投资商礼品卡-分 | NO | - |
| supply_activity_amount | int | 投资商活动抵扣-分 | NO | - |
| sale_product_box | int | 销售盒菜数量 | YES | - |

</details>

<details>
<summary>report_point_day_v2（30 字段）</summary>

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| point_id | int | 点位id | NO | MUL |
| status | int | 状态 | NO | - |
| day | date | 报告日期 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | timestamp | - | NO | - |
| company_id | int | 商户id | NO | - |
| investor_id | int | 投资商id | NO | MUL |
| sale_order_num | int | 销售订单数-销售履约商品对应的订单数 | NO | - |
| sale_product_num | int | 销售商品数量-销售履约商品数 | NO | - |
| sale_pay_amount | int | 商品实收金额-第三方支付的金额 | NO | - |
| sale_gift_card_amount | int | 履约商品的礼品卡付款金额 | NO | - |
| sale_ticket_amount | int | 履约商品的优惠券金额 | YES | - |
| total_product_cost | int | 总成本分=销售商品成本+过期成本 | NO | - |
| sale_product_cost | int | 销售商品成本=销售履约商品的投资商供货价 | NO | - |
| expired_product_cost | int | 过期成本=过期销货出库成本+临期炒制出库成本 | NO | - |
| dispose_product_cost | int | 过期销货出库成本 | NO | - |
| impending_product_cost | int | 临期炒制出库成本 | NO | - |
| total_profit | int | 利润=商品销售利润+商户补贴 | NO | - |
| sale_profit | int | 商品销售利润=销售商品数的实付金额-总成本 | NO | - |
| company_subsidy | int | 商户补贴 | NO | - |
| company_activity | int | 折扣活动商户分摊部分 | NO | - |
| company_ticket | int | 优惠券商户分摊部分 | NO | - |
| company_gift_card | int | 礼品卡商户分摊部分 | NO | - |
| supply_activity | int | 折扣活动投资商分摊部分 | NO | - |
| supply_ticket | int | 优惠券投资商分摊部分 | NO | - |
| supply_gift_card | int | 礼品卡投资商分摊部分 | NO | - |
| bill_no | varchar(32) | 账单编号 | NO | - |
| tax_price | int | 税 | YES | - |
| fee_price_investor | int | 支付产生的手续费-分 | NO | - |

</details>

<details>
<summary>report_point_day_v3（39 字段）</summary>

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| point_id | int | 点位id | NO | MUL |
| status | int | 状态 | NO | - |
| day | date | 报告日期 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | timestamp | - | NO | - |
| company_id | int | 商户id | NO | - |
| investor_id | int | 投资商id | NO | - |
| order_num | int | 已支付订单数 | NO | - |
| product_num | int | 销售商品数（售价>0） | NO | - |
| sale_out_product_num | int | 销售出库商品数 C1+C2+C7（售价>0） | NO | - |
| bu_out_product_num | int | 补单出库商品数 C3+C4+C5+C6（售价>0） | NO | - |
| total_income | int | 收入合计:正常收入+异常收入-退款 | NO | - |
| pay_amount | int | 实付营业额（不含税） | NO | - |
| normal_income | int | 正常收入 C1+C2+C7 | NO | - |
| error_income | int | 异常收入 | NO | - |
| refund_amount | int | 退款 | NO | - |
| total_product_cost | int | 商品成本合计 | NO | - |
| sale_out_product_cost | int | 正常出库商品成本 | NO | - |
| bu_out_product_cost | int | 异常出库商品成本 | NO | - |
| test_product_cost | int | 测试成本 | NO | - |
| expired_product_cost | int | 过期成本 | NO | - |
| worn_product_cost | int | 破损及其他成本 | NO | - |
| impending_product_cost | int | 临期炒制成本 | NO | - |
| gross_profit | int | 毛利:收入合计-商品成本合计 | NO | - |
| gift_card_amount | int | 礼品卡消费 | NO | - |
| ticket_amount | int | 优惠券消费 | YES | - |
| activity_amount | int | 折扣活动 | YES | - |
| supply_total_product_cost | int | 投资商成本合计 | NO | - |
| supply_sale_out_product_cost | int | 投资商正常出库商品成本 | NO | - |
| supply_expired_product_cost | int | 过期成本（投资商供货价） | NO | - |
| supply_impending_product_cost | int | 临期炒制成本（投资商供货价） | NO | - |
| supply_gross_profit | int | 投资商毛利 | NO | - |
| company_activity | int | 折扣活动商户分摊部分 | NO | - |
| company_ticket | int | 优惠券商户分摊部分 | NO | - |
| company_gift_card | int | 礼品卡商户分摊部分 | NO | - |
| fee_price_investor | int | 支付产生的手续费-分 | NO | - |
| base_scores | int | 使用基础积分数 | YES | - |
| member_scores | int | 使用会员积分数 | YES | - |

</details>

<details>
<summary>report_point_day_v4（22 字段）</summary>

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| status | int | 状态 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | timestamp | - | NO | - |
| day | date | 报告日期 | NO | MUL |
| point_id | int | 点位id | NO | - |
| company_id | int | 商户id | NO | - |
| investor_id | int | 投资商id | NO | - |
| order_source | int | 订单来源 0:小程序 5:点餐屏 8:grab 9:app | NO | - |
| is_new_user | int | 0:老用户 1:新用户 | NO | - |
| order_num | int | 已支付订单数 | NO | - |
| pay_amount | int | 实付收入（含税） | NO | - |
| refund_amount | int | 退款金额 | NO | - |
| product_num | int | 销售商品数（售价>0） | NO | - |
| agreement_order_num | int | 履约订单数 C1+C2+C7 | NO | - |
| agreement_product_num | int | 履约商品数（售价>0） | NO | - |
| agreement_income | int | 履约实付收入（含税） | NO | - |
| add_car_uv | int | 加购uv | NO | - |
| menu_uv | int | 菜单uv | NO | - |
| submit_order_uv | int | 提交订单uv | NO | - |
| finish_pay_uv | int | 完成支付uv | NO | - |
| error_product_num | int | 异常商品数 | NO | - |

</details>

<details>
<summary>report_point_day_v5（59 字段）</summary>

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| point_id | int | 点位id | NO | MUL |
| status | int | 状态 | NO | - |
| day | date | 报告日期 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | timestamp | - | NO | - |
| company_id | int | 商户id | NO | - |
| investor_id | int | 投资商id | NO | - |
| sale_order_total | int | 销售订单：已支付订单数 | NO | - |
| sale_order_screen | int | 销售订单-点餐屏 | NO | - |
| sale_order_app | int | 销售订单-app | NO | - |
| sale_order_takeaway | int | 销售订单-外卖 | NO | - |
| sale_product_total | int | 已支付订单的商品数（含未出库/异常/权益） | NO | - |
| sale_product_dessert | int | 甜品 | NO | - |
| sale_product_box | int | 盒菜 | NO | - |
| sale_product_rice | int | 米饭 | NO | - |
| sale_product_seasoning | int | 调料 | NO | - |
| sale_product_tableware | int | 餐具 | NO | - |
| sale_product_drink | int | 饮料 | NO | - |
| sale_amount_total | int | 销售额：实收+商户补贴 | NO | - |
| sale_amount_pay | int | 商品实收金额（不含税） | NO | - |
| company_subsidy | int | 商户补贴金额 | NO | - |
| cost_total | int | 总成本=销售商品成本+支付手续费 | NO | - |
| cost_sale | int | 销售商品成本（投资商供货价） | NO | - |
| cost_fee | int | 支付手续费 | NO | - |
| company_activity | int | 折扣活动补贴（商户） | NO | - |
| company_ticket | int | 优惠券补贴（商户） | NO | - |
| company_gift_card | int | 礼品卡补贴（商户） | NO | - |
| company_scores | int | 积分使用补贴（商户） | NO | - |
| sale_product_member | int | 销售商品-权益商品 | NO | - |
| sale_product_refund | int | 销售商品-退款商品 | NO | - |
| sale_amount_app | int | app销售额 | NO | - |
| sale_amount_screen | int | 点餐屏销售额 | NO | - |
| sale_product_app | int | app商品数 | NO | - |
| sale_product_screen | int | 点餐屏商品数 | NO | - |
| nets_amount_pay | int | nets实付金额（不含税）-分 | NO | - |
| adyen_amount_pay | int | adyen实付金额（不含税）-分 | NO | - |
| sale_amount_box | int | 盒菜销售额（不含税） | NO | - |
| sale_amount_drink | int | 饮料销售额（不含税） | NO | - |
| sale_amount_dessert | int | 甜品销售额（不含税） | NO | - |
| sale_amount_other | int | 其他销售额（不含税） | NO | - |
| cost_sale_box | int | 盒菜加盟商供货价 | NO | - |
| cost_sale_drink | int | 饮料加盟商供货价 | NO | - |
| cost_sale_dessert | int | 甜品加盟商供货价 | NO | - |
| cost_sale_other | int | 其他加盟商供货价 | NO | - |
| cost_platform | int | 央厨供货价 | NO | - |
| cost_platform_box | int | 盒菜央厨供货价 | NO | - |
| cost_platform_drink | int | 饮料央厨供货价 | NO | - |
| cost_platform_dessert | int | 甜品央厨供货价 | NO | - |
| cost_platform_other | int | 其他央厨供货价 | NO | - |
| month | char(7) | 月 | YES | - |
| investor_activity | int | 折扣活动补贴（投资商） | NO | - |
| investor_ticket | int | 优惠券补贴（投资商） | NO | - |
| investor_gift_card | int | 礼品卡补贴（投资商） | NO | - |
| investor_scores | int | 积分使用补贴（投资商） | NO | - |
| product_price_box | int | 盒菜菜单价 | NO | - |
| product_price_drink | int | 饮料菜单价 | NO | - |
| product_price_dessert | int | 甜品菜单价 | NO | - |
| product_price_other | int | 其他菜单价 | NO | - |

</details>

<details>
<summary>report_point_day_230911（旧备份，50 字段）</summary>

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| point_id | int | 点位id | NO | MUL |
| status | int | 状态 | NO | - |
| day | date | 报告日期 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | timestamp | - | NO | - |
| company_id | int | 商户id | NO | - |
| sale_order_num | int | 销售订单数 | NO | - |
| sale_order_amount | int | 销售订单营业额-分 | NO | - |
| sale_product_num | int | 销售商品数量 | NO | - |
| sale_product_cost | int | 销售商品成本-分 | NO | - |
| sale_profit | int | 销售毛利-分 | NO | - |
| putin_product_num | int | 上架商品数-不含餐具 | NO | - |
| putin_product_cost | int | 上架商品成本-分 | NO | - |
| wms_putin_num | int | 上架库存-包含餐具 | NO | - |
| wms_putin_cost | int | 上架总成本-包含餐具 | NO | - |
| wms_sale_num | int | 销售出库 | NO | - |
| wms_dispose_num | int | 销货出库 | NO | - |
| wms_balance_num | int | 库存调平 | NO | - |
| wms_remain_num | int | 剩余库存 | NO | - |
| refund_order_num | int | 退款订单数 | NO | - |
| refund_amount | int | 退款金额-分 | NO | - |
| investor_id | int | 投资商id | NO | MUL |
| err_order_num | int | 异常订单数 | NO | - |
| err_order_amount | int | 异常订单营业额-分 | NO | - |
| test_order_num | int | 测试订单数 | NO | - |
| test_product_num | int | 测试商品数量 | NO | - |
| test_product_cost | int | 测试商品成本-分 | NO | - |
| sale_bu_product_num | int | 销售商品数量-补单 | NO | - |
| sale_bu_product_cost | int | 销售商品成本-分-补单 | NO | - |
| refund_product_num | int | 退款商品数 | NO | - |
| wms_balance_num_out | int | 库存调平（-） | NO | - |
| wms_replenish_out | int | 补单出库 | NO | - |
| wms_test_out | int | 测试出库 | NO | - |
| agreement_product_amount | int | 履约商品销售额 | NO | - |
| stock_out_cost | int | 临期库存炒制下单出库成本 | NO | - |
| supply_stock_out_cost | int | 投资商临期库存炒制下单出库成本 | NO | - |
| stock_out_num | int | 临期库存炒制下单出库数量 | NO | - |
| wms_dispose_cost | int | 销货出库成本 | NO | - |
| supply_wms_dispose_cost | int | 投资商销货出库成本 | NO | - |
| supply_sale_product_cost | int | 投资商销售商品出库成本 | NO | - |
| supply_putin_product_cost | int | 投资商上架商品成本 | NO | - |
| supply_wms_putin_cost | int | 投资商上架商品成本 | NO | - |
| err_product_num | int | 异常商品数量 | NO | - |
| supply_test_product_cost | int | 投资商测试商品出库成本 | NO | - |
| supply_sale_bu_product_cost | int | 投资商补单商品出库成本 | NO | - |
| inventory_balance_out_cost | int | 盘点出库成本 | NO | - |
| supply_inventory_balance_out_cost | int | 投资商盘点出库成本 | NO | - |
| supply_gift_card_amount | int | 投资商礼品卡-分 | NO | - |
| supply_activity_amount | int | 投资商活动抵扣-分 | NO | - |

</details>

<details>
<summary>report_point_day_action_v3（点位UV日报V3，42 字段）</summary>

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| point_id | int | 点位id | NO | MUL |
| status | int | 状态 | NO | - |
| day | date | 报告日期 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | timestamp | - | NO | - |
| company_id | int | 商户id | NO | - |
| investor_id | int | 投资商id | NO | - |
| exception_num | int | 异常次数 | NO | - |
| avg_exception_time | float | 平均异常处理时间 | NO | - |
| max_exception_time | int | 最大异常处理时间 | NO | - |
| err_order_num | int | 异常订单数 | NO | - |
| last_err_order_num | int | 环比上周异常订单数 | NO | - |
| err_product_num | int | 异常商品数 | NO | - |
| err_order_amount | int | 异常订单营业额 | NO | - |
| order_num | int | 下单总数 | NO | - |
| pay_num | int | 订单支付完成数量 | NO | - |
| screen_order_num | int | 点餐屏下单数量 | NO | - |
| app_order_num | int | app下单数量 | NO | - |
| wechat_order_num | int | 小程序下单数量 | NO | - |
| takeaway_order_num | int | 外卖数 | NO | - |
| avg_order_product_num | float | 订单平均商品数量 | NO | - |
| one_box_num | int | 只有1个盒菜的订单数 | NO | - |
| heat_product_num | int | F1商品制作数量 | NO | - |
| microwave_product_num | int | 微波仓商品炒制次数 | NO | - |
| show_uv | int | 菜单显示uv | NO | - |
| add_cart_uv | int | 加购uv | NO | - |
| confirm_order_click_uv | int | 确认订单点击uv | NO | - |
| pay_show_uv | int | 下单成功uv | NO | - |
| diy_call_server_success_uv | int | 支付成功uv | NO | - |
| one_pack_num | int | 只有1个包裹的订单数 | NO | - |
| avg_cook_time | float | 订单平均出餐时间 | NO | - |
| avg_pay_time | float | 订单平均完成支付时间 | NO | - |
| max_cook_time | int | 订单最大出餐时间 | NO | - |
| inventory_total | int | 总库存 | NO | - |
| inventory_sales | int | 销售数量 | NO | - |
| inventory_dispose | int | 销货出库 | NO | - |
| inventory_remain | int | 剩余库存 | NO | - |
| screen_pay_order_num | int | 点餐屏已支付下单数量 | NO | - |
| app_pay_order_num | int | app已支付下单数量 | NO | - |
| wechat_pay_order_num | int | 小程序已支付下单数量 | NO | - |
| takeaway_pay_order_num | int | 外卖已支付数 | NO | - |

</details>

<details>
<summary>report_point_hour（初版，16 字段）</summary>

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| point_id | int | 点位id | NO | MUL |
| status | int | 状态 | NO | - |
| day | date | 报告日期 | NO | MUL |
| create_time | datetime | 创建时间 | NO | - |
| update_time | timestamp | - | NO | - |
| company_id | int | 商户id | NO | - |
| investor_id | int | 投资商id | NO | - |
| hour | int | 小时 | NO | - |
| initial_stock | int | 初始库存 | NO | - |
| putin_stock | int | 入库库存 | NO | - |
| sale_out_stock | int | 销售商品数 | NO | - |
| other_out_stock | int | 其他出库库存 | NO | - |
| locked_stock | int | 锁定库存 | NO | - |
| remain_stock | int | 剩余库存 | NO | - |
| commodity_id | int | 商品id | NO | MUL |

</details>

<details>
<summary>report_point_month（初版，20 字段）</summary>

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| point_id | int | 点位id | NO | MUL |
| status | int | 状态 | NO | - |
| month | char(7) | 报告月份 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | timestamp | - | NO | - |
| company_id | int | 商户id | NO | - |
| investor_id | int | 投资商id | NO | MUL |
| sale_order_amount | int | 销售订单营业额-分 | NO | - |
| refund_amount | int | 退款金额-分 | NO | - |
| wms_putin_cost | int | 上架总成本-包含餐具 | NO | - |
| total_profit | int | 总利润 | NO | - |
| bill_no | varchar(64) | 账单编号 | NO | UNI |
| begin_time | date | 账单开始时间 | NO | - |
| end_time | date | 账单结束时间 | NO | - |
| err_order_amount | int | 异常订单营业额-分 | NO | - |
| agreement_product_amount | int | 总收入(含礼品卡)-分 | NO | - |
| gift_card_amount | int | 礼品卡-分 | NO | - |
| total_cost | int | 总成本-分 | NO | - |
| activity_amount | int | 活动抵扣-分 | NO | - |

</details>

<details>
<summary>report_point_month_v5（79 字段）</summary>

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| point_id | int | 点位id | NO | MUL |
| status | int | 状态 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | timestamp | - | NO | - |
| company_id | int | 商户id | NO | - |
| investor_id | int | 投资商id | NO | - |
| sale_order_total | int | 销售订单：已支付订单数 | NO | - |
| sale_order_screen | int | 销售订单-点餐屏 | NO | - |
| sale_order_app | int | 销售订单-app | NO | - |
| sale_order_takeaway | int | 销售订单-外卖 | NO | - |
| sale_product_total | int | 已支付订单商品数 | NO | - |
| sale_product_dessert | int | 甜品 | NO | - |
| sale_product_box | int | 盒菜 | NO | - |
| sale_product_rice | int | 米饭 | NO | - |
| sale_product_seasoning | int | 调料 | NO | - |
| sale_product_tableware | int | 餐具 | NO | - |
| sale_product_drink | int | 饮料 | NO | - |
| sale_amount_total | int | 销售额：实收+商户补贴 | NO | - |
| sale_amount_pay | int | 商品实收金额（不含税） | NO | - |
| nets_amount_pay | int | nets实付金额（不含税） | NO | - |
| adyen_amount_pay | int | adyen实付金额（不含税） | NO | - |
| company_subsidy | int | 商户补贴金额 | NO | - |
| cost_total | int | 总成本=销售商品成本+支付手续费 | NO | - |
| cost_sale | int | 销售商品成本（投资商供货价） | NO | - |
| cost_fee | int | 收加盟商支付手续费 | NO | - |
| cost_fee_adyen | int | 收加盟商adyen手续费 | NO | - |
| cost_fee_nets | int | 收加盟商nets手续费 | NO | - |
| company_activity | int | 折扣活动补贴（商户） | NO | - |
| company_ticket | int | 优惠券补贴（商户） | NO | - |
| company_gift_card | int | 礼品卡补贴（商户） | NO | - |
| company_scores | int | 积分使用补贴（商户） | NO | - |
| sale_product_member | int | 销售商品-权益商品 | NO | - |
| sale_product_refund | int | 销售商品-退款商品 | NO | - |
| sale_amount_app | int | app销售额 | NO | - |
| sale_amount_screen | int | 点餐屏销售额 | NO | - |
| sale_product_app | int | app商品数 | NO | - |
| sale_product_screen | int | 点餐屏商品数 | NO | - |
| cost_sale_box | int | 盒菜加盟商供货价 | NO | - |
| cost_sale_drink | int | 饮料加盟商供货价 | NO | - |
| cost_sale_dessert | int | 甜品加盟商供货价 | NO | - |
| cost_sale_other | int | 其他加盟商供货价 | NO | - |
| cost_platform | int | 央厨供货价 | NO | - |
| cost_platform_box | int | 盒菜央厨供货价 | NO | - |
| cost_platform_drink | int | 饮料央厨供货价 | NO | - |
| cost_platform_dessert | int | 甜品央厨供货价 | NO | - |
| cost_platform_other | int | 其他央厨供货价 | NO | - |
| month | char(7) | 月 | YES | MUL |
| logistics_revenue | int | 固定物流费 | NO | - |
| rental_revenue | int | 设备租赁收入 | NO | - |
| actual_logistics_cost | int | 实际物流成本 | NO | - |
| machine_depreciation_cost | int | 设备折旧成本 | NO | - |
| maintenance_cost | int | 维护成本 | NO | - |
| gross_total | int | 商户毛利 | NO | - |
| gross_box | int | 商户盒菜毛利 | NO | - |
| gross_drink | int | 商户饮料毛利 | NO | - |
| gross_dessert | int | 商户甜品毛利 | NO | - |
| gross_other | int | 商户其他毛利 | NO | - |
| ad_total | int | a表总收入 | NO | - |
| af_total | int | a表总成本 | NO | - |
| platform_cost_fee | int | 上交平台支付手续费 | NO | - |
| platform_cost_fee_adyen | int | 上交平台adyen手续费 | NO | - |
| platform_cost_fee_nets | int | 上交平台nets手续费 | NO | - |
| sale_amount_box | int | 盒菜销售额（不含税） | NO | - |
| sale_amount_drink | int | 饮料销售额（不含税） | NO | - |
| sale_amount_dessert | int | 甜品销售额（不含税） | NO | - |
| sale_amount_other | int | 其他销售额（不含税） | NO | - |
| sale_commission_cost | int | 销售提成成本 | NO | - |
| utility_cost | int | 水电成本 | NO | - |
| location_leasing_cost | int | 位置租赁成本 | NO | - |
| fiexed_cost | int | 固定成本 | NO | - |
| investor_activity | int | 折扣活动补贴（投资商） | NO | - |
| investor_ticket | int | 优惠券补贴（投资商） | NO | - |
| investor_gift_card | int | 礼品卡补贴（投资商） | NO | - |
| investor_scores | int | 积分使用补贴（投资商） | NO | - |
| product_price_box | int | 盒菜菜单价 | NO | - |
| product_price_drink | int | 饮料菜单价 | NO | - |
| product_price_dessert | int | 甜品菜单价 | NO | - |
| product_price_other | int | 其他菜单价 | NO | - |

</details>

<details>
<summary>report_point_month_config（点位月报配置，22 字段）</summary>

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| point_id | int | 点位id | NO | MUL |
| month | varchar(10) | 月份:2024-01 | NO | MUL |
| company_id | int | 商户id | NO | - |
| investor_id | int | 投资商id | NO | - |
| nets_fee_rate | float | nets手续费费率 | NO | - |
| adyen_fee_rate | float | adyen手续费费率 | NO | - |
| tax_rate | float | 税率 | NO | - |
| operating_cost | int | 运营成本：设备租赁成本(分/月) | NO | - |
| logistic_cost | int | 物流成本(分/盒菜) | NO | - |
| location_leasing_cost | int | 位置租赁成本(分/月) | NO | - |
| utility_cost | int | 水电成本(分/月) | NO | - |
| sale_commission_cost | int | 销售提成成本(百分比/月) | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |
| machine_depreciation_cost | int | 设备折旧成本 | NO | - |
| fiexed_cost | int | 固定成本 | NO | - |
| real_nets_fee_rate | float | 真实上交nets手续费费率 | NO | - |
| real_adyen_fee_rate | float | 真实上交adyen手续费费率 | NO | - |
| security_deposit | int | 保证金-分 | YES | - |
| utility_cost_type | int | 水电费收费方式 0:固定收费 1:读表收费 | NO | - |
| close_day | date | - | YES | - |

</details>

<details>
<summary>report_company_month_config（商户月报配置，45 字段）</summary>

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| month | varchar(10) | 月份:2024-01 | NO | MUL |
| company_id | int | 商户id | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |
| actual_logistics_cost | int | 实际物流成本 | NO | - |
| maintenance_cost | int | 维护成本 | NO | - |
| restocking_num | int | 总补货次数*100 | YES | - |
| storage_cost | int | 机器仓储成本 | NO | - |
| food_ingredients_cost | int | 食材成本 | NO | - |
| utilities_cost | int | 水电气成本 | NO | - |
| rent_cost | int | 租金成本 | NO | - |
| labor_cost | int | 人工成本 | NO | - |
| packaging_cost | int | 实际月包材成本 | NO | - |
| oem_cost | int | OEM采购金额 | NO | - |
| esg_cost | int | ESG采购金额 | NO | - |
| one_package_price | int | 单个铝箔盒成本 分*100 | NO | - |
| drink_cost | int | 饮料采购成本 | NO | - |
| dessert_cost | int | 甜品采购成本 | NO | - |
| ck_depreciation | int | ck设备折旧成本 | NO | - |
| ck_total_cost | int | ck总成本 | NO | - |
| dessert_utilities_cost | int | 甜品水电成本 | YES | - |
| dessert_cold_room_rent | int | 甜品冷库租金分摊 | YES | - |
| maintenance_rent_cost | int | 仓储成本 机器分摊 | YES | - |
| maintenance_storage_cost_to_ck | int | 仓储成本 ck分摊 | YES | - |
| maintenance_storage_cost_to_drink | int | 仓储成本 饮料分摊 | YES | - |
| cold_room_utilities_cost_to_box | int | - | YES | - |
| box_cold_room_rent | int | - | YES | - |
| actual_truck_rental | int | 物流车辆租金 | YES | - |
| actual_cash_card | int | 物流现金卡 | YES | - |
| actual_diesel_cost | int | 物流柴油费 | YES | - |
| driver_logistic_salary | int | 司机工资 | YES | - |
| driver_overtime | int | 司机加班工资 | YES | - |
| driver_allowance | int | 司机津贴 | YES | - |
| driver_FWL | int | Drivers FWL | YES | - |
| driver_SDL | int | Drivers SDL | YES | - |
| driver_other | int | 物流其他 | YES | - |
| market_promotion_cost | int | 市场推广成本 | YES | - |
| custom_cost | int | 定制成本 | YES | - |
| ck_other | int | ck其他耗材 | YES | - |
| one_restocking_price | int | 单次补货成本 | YES | - |
| one_maintenance_cost | int | 维护成本按天 | YES | - |
| maintenance_day_num | int | 维护天数 | YES | - |
| one_installation_cost | int | 装机成本 | YES | - |
| installation_num | int | 装机台数 | YES | - |

</details>

<details>
<summary>report_commodity_day（初版，26 字段）</summary>

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| point_id | int | 点位id | NO | MUL |
| status | int | 状态 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | timestamp | - | NO | - |
| commodity_id | int | 商品id | NO | MUL |
| commodity_name | varchar(128) | 商品名 | NO | - |
| day | date | 日期 | NO | - |
| sale_num | int | 销售数量 | NO | - |
| company_id | int | 商户id | NO | - |
| investor_id | int | 投资商id | NO | MUL |
| total_storage | int | 总入库数 | YES | - |
| investor_storage | int | 投资商成本入库数 | YES | - |
| platform_storage | int | 非投资商成本入库数 | YES | - |
| investor_out | int | 投资商成本出库数 | YES | - |
| platform_out | int | 商户成本出库数 | YES | - |
| expire_num | int | 过期数 | YES | - |
| total_investor_sale | int | 总收入（按销售价格） | YES | - |
| total_sale | int | 总收入(订单实付金额) | YES | - |
| total_investor_cost | int | 总成本（按供货商成本） | YES | - |
| total_platform_cost | int | 上架入库成本（按基础供货价） | YES | - |
| investor_sale_num | int | 销售履约出库数 | YES | - |
| rest_num | int | 剩余库存数 | YES | - |
| investor_storage_price | int | 投资商成本入库金额 | YES | - |
| total_storage_price | int | 总入库金额 | YES | - |
| fee_price_investor | int | 支付产生的手续费-分 | NO | - |

</details>

<details>
<summary>report_commodity_day_v2（12 字段）</summary>

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint | - | NO | PRI |
| point_id | int | 点位id | NO | MUL |
| status | int | 状态 | NO | - |
| create_time | datetime | 创建时间 | NO | - |
| update_time | timestamp | - | NO | - |
| commodity_id | int | 商品id | NO | MUL |
| commodity_name | varchar(128) | 商品名 | NO | - |
| day | date | 日期 | NO | MUL |
| sale_num | int | 销售数量 | NO | - |
| expire_num | int | 过期数 | YES | - |
| company_id | int | 商户id | NO | - |
| investor_id | int | 投资商id | NO | MUL |

</details>

