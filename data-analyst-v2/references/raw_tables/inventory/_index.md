# 库存域

> 库名：`smart_cooker_sg` | 设备库存、门店库存、库存流水
>
> **底层明细数据，未经审计，仅供参考。**

## 表间关联关系

```
inventory_point (门店库存余额)
├── inventory_flow (库存流水日志)       ← ON point_id + commodity_id
│   └── 记录每一次出入库/锁定操作
└── inventory_point_flow (门店库存流水) ← ON point_id + commodity_id
    └── 门店级汇总流水（低频）

inventory_device_shelf (设备货架库存)
└── 按 point_id + device_id + shelf_id 定位到具体货道
    └── inventory_flow 可按 device_id + shelf_id 关联到货道级流水
```

**关键公式**：
- 设备可用库存 = `amount - lock_amount`（inventory_device_shelf）
- 门店可用库存 = `ABS(amount) - ABS(locked_amount)`（inventory_point）

## 高/中频表（独立文档）

| 表名 | 说明 | 使用频率 | 详细文档 |
|------|------|---------|---------|
| inventory_flow | 库存流水记录表 | 超高(43) | [inventory_flow.md](inventory_flow.md) |
| inventory_device_shelf | 设备货架库存表 | 高(16) | [inventory_device_shelf.md](inventory_device_shelf.md) |
| inventory_point | 门店库存余额表 | 高(13) | [inventory_point.md](inventory_point.md) |

## 核心筛选条件（适用所有库存查询）

| 场景 | 条件 |
|------|------|
| 仅入库 | `inventory_type = 2` |
| 仅出库 | `inventory_type = 1` |
| 补货流水 | `inventory_type = 2 AND reason_type = '10'` |
| 损耗流水 | `reason_type IN (6, 7)` — 过期 + 破损 |
| 排除锁定操作 | `inventory_type != 3` |
| 可用货架库存 | `amount - lock_amount`（inventory_device_shelf） |
| 可用门店库存 | `ABS(amount) - ABS(locked_amount)`（inventory_point） |
| Chill Spark 设备 | `chill_spark_device_id > 0`（需关联 ai_device） |
| 排除盒菜（饮料甜品） | `commodity_type != '1'`（需关联 commodity） |

---

## 低频/未使用表

> 完整 schema 见 [_schemas.md](_schemas.md)

| 表名 | 说明 |
|------|------|
| inventory_point_flow | 门店库存流水记录表（门店级汇总粒度） |
| inventory_device_package | 设备打包袋库存表（未使用） |
| inventory_device_shelf_bak | 设备库存表备份（未使用） |
| inventory_point_bak | 门店库存表备份（未使用） |
