# inventory_point 门店库存表

> 库名：`smart_cooker_sg` | 一行 = 一个门店 + 一个商品的当前库存余额 | 门店级库存查询、库存预警

## 表基本信息

| 属性 | 值 |
|------|-----|
| 表名 | `smart_cooker_sg.inventory_point` |
| 数据粒度 | 一行 = 一个门店(point_id) + 一个商品(commodity_id) |
| 主键 | id |
| 数据量级 | 万级 |
| 时间字段 | create_time（创建时间）、update_time（最近变动时间）、add_amount_time（最后补货时间） |
| SQL 引用频率 | 高（13 文件） |

## 核心字段

| 字段名 | 类型 | 说明 | 枚举值 |
|--------|------|------|--------|
| id | int unsigned | 主键 | - |
| company_id | int | 商户ID | 1=新加坡主体 |
| point_id | int | 点位id | 关联 point.id |
| commodity_id | int | 商品id | 关联 commodity.id |
| amount | int | 总库存（可能为负值，需取绝对值） | - |
| locked_amount | int | 锁定库存（可能为负值，需取绝对值） | - |
| unshelf_amount | int | 待上架一体机库存（仓库库存） | - |
| add_amount_time | datetime | 最后新增库存时间（最近一次补货） | - |
| create_time | datetime | 创建时间 | - |
| update_time | datetime | 更新时间 | - |

## 核心用途

| 分析场景 | 说明 |
|---------|------|
| 可用库存 | `ABS(amount) - ABS(locked_amount)` |
| 库存预警 | 可用库存 <= 阈值的门店/商品 |
| 最后补货时间 | `add_amount_time` — 可用于判断多久未补货 |
| 仓库库存 | `unshelf_amount` — 待上架的库存（存在仓库但未放入设备） |

## 常用关联

| 关联表 | JOIN 键 | 场景 |
|--------|--------|------|
| point | `point_id = id` | 获取点位名称 |
| commodity | `commodity_id = id` | 获取商品名称/类型 |
| inventory_device_shelf | `point_id + commodity_id` | 对比门店余额与设备实际库存 |

## Few-shot SQL

### 示例1: 各点位当前库存汇总

```sql
WITH point_stock AS (
    SELECT
        ip.point_id,
        COUNT(DISTINCT ip.commodity_id) AS sku_count,
        SUM(ABS(ip.amount)) AS total_amount,
        SUM(ABS(ip.locked_amount)) AS total_locked,
        SUM(ABS(ip.amount) - ABS(ip.locked_amount)) AS available_amount,
        SUM(IFNULL(ip.unshelf_amount, 0)) AS total_unshelf
    FROM smart_cooker_sg.inventory_point ip
    WHERE ip.company_id = 1
    GROUP BY ip.point_id
)
SELECT
    p.point_name AS 点位名称,
    ps.sku_count AS SKU数,
    ps.total_amount AS 总库存,
    ps.total_locked AS 锁定库存,
    ps.available_amount AS 可用库存,
    ps.total_unshelf AS 待上架库存
FROM point_stock ps
LEFT JOIN smart_cooker_sg.point p ON ps.point_id = p.id
ORDER BY ps.available_amount DESC;
```

### 示例2: 分品类 SKU 数（按商品类型）

```sql
WITH cat_stock AS (
    SELECT
        ip.point_id,
        c.commodity_type,
        COUNT(DISTINCT ip.commodity_id) AS sku_count,
        SUM(ABS(ip.amount) - ABS(ip.locked_amount)) AS available_amount
    FROM smart_cooker_sg.inventory_point ip
    INNER JOIN smart_cooker_sg.commodity c ON ip.commodity_id = c.id
    WHERE ip.company_id = 1
    GROUP BY ip.point_id, c.commodity_type
)
SELECT
    p.point_name AS 点位名称,
    CASE cs.commodity_type
        WHEN '1' THEN '盒菜'
        WHEN '2' THEN '饮料'
        WHEN '3' THEN '甜品'
        ELSE CONCAT('其他(', cs.commodity_type, ')')
    END AS 商品类型,
    cs.sku_count AS SKU数,
    cs.available_amount AS 可用库存
FROM cat_stock cs
LEFT JOIN smart_cooker_sg.point p ON cs.point_id = p.id
ORDER BY p.point_name, cs.commodity_type;
```

### 示例3: 库存预警（可用库存不足的商品）

```sql
WITH low_stock AS (
    SELECT
        ip.point_id,
        ip.commodity_id,
        ABS(ip.amount) AS total_amount,
        ABS(ip.locked_amount) AS locked_amount,
        ABS(ip.amount) - ABS(ip.locked_amount) AS available,
        ip.add_amount_time,
        DATEDIFF(NOW(), ip.add_amount_time) AS days_since_restock
    FROM smart_cooker_sg.inventory_point ip
    WHERE ip.company_id = 1
      AND ABS(ip.amount) - ABS(ip.locked_amount) <= 3
      AND ABS(ip.amount) > 0
)
SELECT
    p.point_name AS 点位名称,
    c.commodity_name AS 商品名称,
    ls.total_amount AS 总库存,
    ls.locked_amount AS 锁定库存,
    ls.available AS 可用库存,
    ls.add_amount_time AS 最后补货时间,
    ls.days_since_restock AS 距上次补货天数
FROM low_stock ls
LEFT JOIN smart_cooker_sg.point p ON ls.point_id = p.id
LEFT JOIN smart_cooker_sg.commodity c ON ls.commodity_id = c.id
ORDER BY ls.available ASC, ls.days_since_restock DESC
LIMIT 100;
```

## 查询注意事项

- `amount` 和 `locked_amount` 可能为负值，计算可用库存时用 `ABS()` 取绝对值
- 可用库存公式：`ABS(amount) - ABS(locked_amount)`
- 此表为当前快照表（非历史），历史数据需查 `inventory_point_bak`
- `unshelf_amount` 表示仓库中待上架的库存，不在设备货道中
- `add_amount_time` 可用于判断是否长时间未补货
