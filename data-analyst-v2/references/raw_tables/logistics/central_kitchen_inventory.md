# central_kitchen_inventory 央厨库存与生产

> 库名：`smart_cooker_sg` | 央厨库存、生产记录、库存流水、过期库存、货架库存 | 库存监控、生产分析、损耗追溯
>
> **底层明细数据，未经审计，仅供参考。**

## 涵盖表

| 表名 | 粒度 | SQL 引用频率 |
|------|------|-------------|
| central_kitchen_inventory | 一行 = 央厨某商品某批次的库存余额 | 高(8) |
| central_kitchen_production | 一行 = 某商品某日的生产计划/产量 | 高(7) |
| central_kitchen_flow | 一行 = 一次央厨库存变动操作 | 高(7) |
| central_kitchen_expired_stock | 一行 = 一次点位过期/破损收回 | 高(15) |
| central_kitchen_frame_inventory | 一行 = 货架某货道某商品的库存 | 高(6) |

## 表间关联关系

```
central_kitchen_inventory (央厨库存余额)
├── central_kitchen_production (生产记录)       ← ON commodity_id + production_date
├── central_kitchen_flow (库存流水)             ← ON commodity_id + production_date
└── central_kitchen_frame_inventory (货架库存)  ← ON commodity_id

central_kitchen_expired_stock (过期库存)
├── central_kitchen_car (货车)                  ← ON car_id = id
└── point (点位)                                ← ON point_id = id

commodity (商品字典)
└── 上述所有表                                   ← ON commodity_id = id
```

---

## 核心字段 — central_kitchen_inventory

> 央厨库存表：记录央厨/仓库/ESG 当前库存余额

| 属性 | 值 |
|------|-----|
| 表名 | `smart_cooker_sg.central_kitchen_inventory` |
| 数据粒度 | 一行 = 某商品某批次的库存余额 |
| 主键 | id |

| 字段名 | 类型 | 说明 | 枚举值 |
|--------|------|------|--------|
| id | int unsigned | 主键 | - |
| type | int | 库存类型 | 1=CK库存, 2=仓库库存, 4=ESG库存 |
| production_date | varchar(11) | 生产批次 | - |
| commodity_id | int | 商品id | 关联 commodity.id |
| process | tinyint(1) | 盒菜工艺 | 0=无, 1=电热, 2=电磁, 3=微波, 4=微波(二合一) |
| qty | int | 数量 | - |
| lock_qty | int | 已锁定数量 | - |
| expired_date | varchar(11) | 过期时间 | - |
| create_time | datetime | 创建时间 | - |
| update_time | datetime | 更新时间 | - |

---

## 核心字段 — central_kitchen_production

> 央厨生产表：记录每日生产计划与实际产量

| 属性 | 值 |
|------|-----|
| 表名 | `smart_cooker_sg.central_kitchen_production` |
| 数据粒度 | 一行 = 某商品某日的生产记录 |
| 主键 | id |

| 字段名 | 类型 | 说明 | 枚举值 |
|--------|------|------|--------|
| id | bigint | 主键 | - |
| type | tinyint | 库存类型 | 1=CK库存, 2=仓库库存, 4=ESG库存 |
| production_date | varchar(11) | 生产日期 | - |
| commodity_id | int | 商品id | 关联 commodity.id |
| commodity_name | varchar(64) | 商品名称 | - |
| process | tinyint(1) | 盒菜工艺 | 0=无, 1=电热, 2=电磁, 3=微波, 4=微波(二合一) |
| is_new | tinyint(1) | 是否新菜 | 1=是, 0=否 |
| plan_prod | int | 计划产量 | - |
| actual_prod | int | 动态产量 | - |
| create_time | datetime | 创建时间 | - |
| update_time | datetime | 更新时间 | - |

---

## 核心字段 — central_kitchen_flow

> 央厨流水表：记录央厨库存的每一次变动

| 属性 | 值 |
|------|-----|
| 表名 | `smart_cooker_sg.central_kitchen_flow` |
| 数据粒度 | 一行 = 一次央厨库存变动 |
| 主键 | id |

| 字段名 | 类型 | 说明 | 枚举值 |
|--------|------|------|--------|
| id | int unsigned | 主键 | - |
| inventory_type | int | 库存来源 | 1=央厨, 2=仓库, 4=ESG |
| type | int | 操作类型 | 1=入库, 2=出库到货架, 4=损坏销货, 5=过期销货, 6=非测试点位出库, 7=回库, 8=其他销货, 9=库存调平, 10=库存销货 |
| balance_reason | varchar(255) | 库存调平原因 | - |
| commodity_id | int | 商品id | 关联 commodity.id |
| production_date | varchar(11) | 批次 | - |
| qty | int | 变动数量 | - |
| before_qty | int | 变动前数量 | - |
| after_qty | int | 变动后数量 | - |
| car_id | int | 货车id | - |
| frame_id | int | 货架id | - |
| admin_id | int | 操作人id | - |
| admin_name | varchar(64) | 操作人 | - |
| remark | varchar(500) | 备注 | - |
| create_time | datetime | 创建时间 | - |

---

## 核心字段 — central_kitchen_expired_stock

> 央厨过期库存表：记录从点位回收的过期/破损商品

| 属性 | 值 |
|------|-----|
| 表名 | `smart_cooker_sg.central_kitchen_expired_stock` |
| 数据粒度 | 一行 = 某车在某点位回收的一次过期/破损记录 |
| 主键 | id |

| 字段名 | 类型 | 说明 | 枚举值 |
|--------|------|------|--------|
| id | int unsigned | 主键 | - |
| car_id | int | 车id | 关联 central_kitchen_car.id |
| point_id | int | 点位id | 关联 point.id |
| commodity_id | int | 商品id | 关联 commodity.id |
| qty | int | 数量 | - |
| expired_type | tinyint | 销货类型 | 6=过期, 7=商品破损, 9=其他 |
| create_time | datetime | 创建时间 | - |
| update_time | datetime | 更新时间 | - |

---

## 核心字段 — central_kitchen_frame_inventory

> 货架库存表：记录货架上每个货道的实时库存

| 属性 | 值 |
|------|-----|
| 表名 | `smart_cooker_sg.central_kitchen_frame_inventory` |
| 数据粒度 | 一行 = 某货架某货道某商品的库存 |
| 主键 | id |

| 字段名 | 类型 | 说明 | 枚举值 |
|--------|------|------|--------|
| id | int unsigned | 主键 | - |
| frame_id | int | 货架id | 关联 central_kitchen_frame.id |
| shelf_id | int | 货架货道id | - |
| production_date | varchar(255) | 批次 | - |
| commodity_id | int | 商品id | 关联 commodity.id |
| commodity_type | int | 商品类型 | 1=盒菜, 2=米饭, 3=调料, 4=餐具, 5=饮料, 6=甜品 |
| box_type | int | 餐盒类型 | - |
| shelf_type | int | 商品上架货道类型 | - |
| qty | int | 数量 | - |
| lock_shelf_id | int | 盒菜分拣预上架点位货道 | - |
| sort_value | bigint | 排序值 | - |
| create_time | datetime | 创建时间 | - |
| update_time | datetime | 更新时间 | - |

---

## 核心用途

| 分析场景 | 表 | 筛选条件 |
|---------|---|---------|
| CK 当前库存 | central_kitchen_inventory | `type = 1` |
| 仓库库存 | central_kitchen_inventory | `type = 2` |
| ESG 库存 | central_kitchen_inventory | `type = 4` |
| 可用库存（排除锁定） | central_kitchen_inventory | `qty - lock_qty` |
| 当日生产计划 | central_kitchen_production | `production_date = '{目标日期}'` |
| 计划 vs 实际产量 | central_kitchen_production | 对比 `plan_prod` vs `actual_prod` |
| 入库流水 | central_kitchen_flow | `type = 1` |
| 出库到货架 | central_kitchen_flow | `type = 2` |
| 过期销货流水 | central_kitchen_flow | `type = 5` |
| 库存调平 | central_kitchen_flow | `type = 9` |
| 过期回收 | central_kitchen_expired_stock | `expired_type = 6` |
| 破损回收 | central_kitchen_expired_stock | `expired_type = 7` |

## 常用关联

| 关联表 | JOIN 键 | 场景 |
|--------|--------|------|
| commodity | `commodity_id = id` | 获取商品名称/类型 |
| point | `point_id = id` | 过期库存关联点位名称 |
| central_kitchen_car | `car_id = id` | 过期库存关联货车信息 |
| central_kitchen_frame | `frame_id = id` | 货架库存关联货架信息 |

## Few-shot SQL

### 示例1: 央厨当前库存（按商品汇总，含可用 vs 锁定）

```sql
WITH ck_stock AS (
    SELECT
        i.commodity_id,
        cm.name AS commodity_name,
        cm.commodity_type,
        SUM(i.qty) AS total_qty,
        SUM(i.lock_qty) AS locked_qty,
        SUM(i.qty) - SUM(i.lock_qty) AS available_qty,
        MIN(i.expired_date) AS earliest_expiry
    FROM smart_cooker_sg.central_kitchen_inventory i
    JOIN smart_cooker_sg.commodity cm ON i.commodity_id = cm.id
    WHERE i.type = 1
      AND i.qty > 0
    GROUP BY i.commodity_id, cm.name, cm.commodity_type
)
SELECT
    commodity_name,
    CASE commodity_type
        WHEN 1 THEN '盒菜' WHEN 2 THEN '米饭' WHEN 3 THEN '调料'
        WHEN 4 THEN '餐具' WHEN 5 THEN '饮料' WHEN 6 THEN '甜品'
        ELSE '其他'
    END AS type_name,
    total_qty,
    locked_qty,
    available_qty,
    earliest_expiry
FROM ck_stock
ORDER BY total_qty DESC;
```

### 示例2: 生产计划完成率与库存流转（按日统计）

```sql
WITH daily_production AS (
    SELECT
        production_date,
        commodity_id,
        commodity_name,
        SUM(plan_prod) AS plan_total,
        SUM(actual_prod) AS actual_total
    FROM smart_cooker_sg.central_kitchen_production
    WHERE type = 1
      AND production_date >= '{开始日期}'
      AND production_date < '{结束日期}'
    GROUP BY production_date, commodity_id, commodity_name
),
daily_flow AS (
    SELECT
        DATE(create_time) AS dt,
        commodity_id,
        SUM(CASE WHEN type = 1 THEN qty ELSE 0 END) AS inbound_qty,
        SUM(CASE WHEN type = 2 THEN qty ELSE 0 END) AS to_shelf_qty,
        SUM(CASE WHEN type IN (4, 5, 8, 10) THEN qty ELSE 0 END) AS dispose_qty
    FROM smart_cooker_sg.central_kitchen_flow
    WHERE inventory_type = 1
      AND DATE(create_time) >= '{开始日期}'
      AND DATE(create_time) < '{结束日期}'
    GROUP BY DATE(create_time), commodity_id
)
SELECT
    p.production_date,
    p.commodity_name,
    p.plan_total,
    p.actual_total,
    ROUND(p.actual_total / NULLIF(p.plan_total, 0) * 100, 1) AS completion_rate,
    COALESCE(f.inbound_qty, 0) AS inbound_qty,
    COALESCE(f.to_shelf_qty, 0) AS to_shelf_qty,
    COALESCE(f.dispose_qty, 0) AS dispose_qty
FROM daily_production p
LEFT JOIN daily_flow f
    ON p.production_date = f.dt
    AND p.commodity_id = f.commodity_id
ORDER BY p.production_date, p.plan_total DESC;
```

### 示例3: 过期库存统计（按点位/商品维度）

```sql
WITH expired AS (
    SELECT
        e.point_id,
        p.name AS point_name,
        e.commodity_id,
        cm.name AS commodity_name,
        e.expired_type,
        SUM(e.qty) AS total_qty,
        COUNT(*) AS record_cnt,
        MIN(DATE(e.create_time)) AS first_date,
        MAX(DATE(e.create_time)) AS last_date
    FROM smart_cooker_sg.central_kitchen_expired_stock e
    JOIN smart_cooker_sg.point p ON e.point_id = p.id
    JOIN smart_cooker_sg.commodity cm ON e.commodity_id = cm.id
    WHERE DATE(e.create_time) >= '{开始日期}'
      AND DATE(e.create_time) < '{结束日期}'
    GROUP BY e.point_id, p.name, e.commodity_id, cm.name, e.expired_type
)
SELECT
    point_name,
    commodity_name,
    CASE expired_type
        WHEN 6 THEN '过期'
        WHEN 7 THEN '商品破损'
        WHEN 9 THEN '其他'
    END AS expired_type_name,
    total_qty,
    record_cnt,
    first_date,
    last_date
FROM expired
ORDER BY total_qty DESC
LIMIT 100;
```
