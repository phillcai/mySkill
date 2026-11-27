# inventory_flow 库存流水记录表

> 库名：`smart_cooker_sg` | 一行 = 一次出入库/锁定操作 | 补货分析、损耗分析、库存变动追溯

## 表基本信息

| 属性 | 值 |
|------|-----|
| 表名 | `smart_cooker_sg.inventory_flow` |
| 数据粒度 | 一行 = 一次库存变动操作（设备+货道级） |
| 主键 | id |
| 数据量级 | 百万级 |
| 时间字段 | create_time（操作时间） |
| SQL 引用频率 | 超高（43 文件） |

## 核心字段

| 字段名 | 类型 | 说明 | 枚举值 |
|--------|------|------|--------|
| id | bigint | 主键 | - |
| company_id | int | 商户ID | 1=新加坡主体 |
| point_id | int | 点位id | 关联 point.id |
| device_id | int | 货柜id | 关联 ai_device.id |
| cabinet_id | int | 子柜id | - |
| commodity_id | int | 商品id | 关联 commodity.id |
| shelf_id | int | 货道id（连续） | - |
| inventory_type | tinyint(1) | 操作类型 | 1=出库, 2=入库, 3=锁定 |
| sub_type | tinyint(1) | 操作子类型 | 1=上架入库, 2=调平入库, 3=调平出库, 4=销货出库, 5=销售出库, 6=订单锁定, 7=订单解锁, 8=系统校正, 9=货道锁定, 10=货道解锁 |
| amount | int | 变更数量 | >0 入库, <0 出库 |
| lock_amount | int | 锁定库存 | >0 锁定, <0 解锁 |
| before_amount | int | 变更前数量 | - |
| after_amount | int | 变更后数量 | - |
| operator_id | int | 操作人ID 或订单商品ID | - |
| op_order_no | varchar(64) | 销售出库对应的订单号 | - |
| reason | varchar(255) | 操作原因（文本） | - |
| reason_type | tinyint | 原因类型 | 1=上错货, 2=调整商品货道, 3=盘点差异, 4=调拨出入库, 5=出库后回库, 6=过期, 7=商品破损, 8=新品下架, 9=其他, 10=上架 |
| create_time | datetime | 创建时间 | - |

## 核心用途

| 分析场景 | 筛选条件 |
|---------|---------|
| 补货分析（上架入库） | `inventory_type = 2 AND reason_type = '10'` |
| 损耗分析（过期+破损） | `reason_type IN (6, 7)` |
| 销售出库 | `sub_type = 5` |
| 订单锁定/解锁 | `sub_type IN (6, 7)` |
| 盘点差异 | `reason_type = '3'` |
| 调拨出入库 | `reason_type = '4'` |

## 常用关联

| 关联表 | JOIN 键 | 场景 |
|--------|--------|------|
| point | `point_id = id` | 获取点位名称 |
| commodity | `commodity_id = id` | 获取商品名称/类型 |
| ai_device | `device_id = id` | 获取设备信息 |
| inventory_device_shelf | `device_id + shelf_id` | 关联货道当前状态 |

## Few-shot SQL

### 示例1: 每日补货次数趋势（按点位）

```sql
WITH replenish AS (
    SELECT
        DATE(f.create_time) AS dt,
        f.point_id,
        f.commodity_id,
        SUM(f.amount) AS replenish_qty
    FROM smart_cooker_sg.inventory_flow f
    WHERE f.inventory_type = 2
      AND f.reason_type = '10'
      AND f.company_id = 1
      AND DATE(f.create_time) >= '{开始日期}'
      AND DATE(f.create_time) < '{结束日期}'
    GROUP BY dt, f.point_id, f.commodity_id
)
SELECT
    r.dt,
    p.point_name,
    COUNT(DISTINCT r.commodity_id) AS 补货SKU数,
    SUM(r.replenish_qty) AS 补货总数量
FROM replenish r
LEFT JOIN smart_cooker_sg.point p ON r.point_id = p.id
GROUP BY r.dt, r.point_id, p.point_name
ORDER BY r.dt, 补货总数量 DESC;
```

### 示例2: 损耗统计（过期+破损，按商品汇总）

```sql
WITH wastage AS (
    SELECT
        f.commodity_id,
        f.reason_type,
        ABS(SUM(f.amount)) AS wastage_qty
    FROM smart_cooker_sg.inventory_flow f
    WHERE f.reason_type IN (6, 7)
      AND f.company_id = 1
      AND DATE(f.create_time) >= '{开始日期}'
      AND DATE(f.create_time) < '{结束日期}'
    GROUP BY f.commodity_id, f.reason_type
)
SELECT
    c.commodity_name AS 商品名称,
    SUM(CASE WHEN w.reason_type = 6 THEN w.wastage_qty ELSE 0 END) AS 过期数量,
    SUM(CASE WHEN w.reason_type = 7 THEN w.wastage_qty ELSE 0 END) AS 破损数量,
    SUM(w.wastage_qty) AS 损耗总数
FROM wastage w
LEFT JOIN smart_cooker_sg.commodity c ON w.commodity_id = c.id
GROUP BY w.commodity_id, c.commodity_name
ORDER BY 损耗总数 DESC
LIMIT 50;
```

### 示例3: 指定点位出库明细（含订单号）

```sql
WITH outbound AS (
    SELECT
        f.create_time,
        f.point_id,
        f.device_id,
        f.shelf_id,
        f.commodity_id,
        f.sub_type,
        f.amount,
        f.before_amount,
        f.after_amount,
        f.op_order_no,
        f.reason
    FROM smart_cooker_sg.inventory_flow f
    WHERE f.inventory_type = 1
      AND f.company_id = 1
      AND f.point_id = {点位ID}
      AND DATE(f.create_time) >= '{开始日期}'
      AND DATE(f.create_time) < '{结束日期}'
)
SELECT
    o.create_time AS 操作时间,
    c.commodity_name AS 商品名称,
    CASE o.sub_type
        WHEN 3 THEN '调平出库'
        WHEN 4 THEN '销货出库'
        WHEN 5 THEN '销售出库'
        ELSE CONCAT('其他(', o.sub_type, ')')
    END AS 出库类型,
    ABS(o.amount) AS 出库数量,
    o.before_amount AS 变更前库存,
    o.after_amount AS 变更后库存,
    o.op_order_no AS 关联订单号,
    o.reason AS 原因
FROM outbound o
LEFT JOIN smart_cooker_sg.commodity c ON o.commodity_id = c.id
ORDER BY o.create_time DESC
LIMIT 200;
```

## 查询注意事项

- `amount` 正负号含义：>0 表示入库，<0 表示出库；统计损耗时用 `ABS(amount)`
- `reason_type` 字段类型为 tinyint，部分 SQL 中以字符串形式比较（`= '10'`），建议保持一致
- 补货 = 上架入库：`inventory_type = 2 AND reason_type = '10'`（非 `sub_type = 1`，因 sub_type=1 包含非补货的上架入库）
- 时间字段 `create_time` 为 UTC+8
- 大时间范围查询务必加 LIMIT，流水数据量大
