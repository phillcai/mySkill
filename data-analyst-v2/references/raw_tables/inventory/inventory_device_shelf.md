# inventory_device_shelf 设备货架库存表

> 库名：`smart_cooker_sg` | 一行 = 一个货道的当前库存状态 | 设备实时库存查询、库存水位监控

## 表基本信息

| 属性 | 值 |
|------|-----|
| 表名 | `smart_cooker_sg.inventory_device_shelf` |
| 数据粒度 | 一行 = 一个货道（device_id + cabinet_id + shelf_id） |
| 主键 | id |
| 数据量级 | 万级 |
| 时间字段 | create_time（创建时间）、update_time（最近变动时间） |
| SQL 引用频率 | 高（16 文件） |

## 核心字段

| 字段名 | 类型 | 说明 | 枚举值 |
|--------|------|------|--------|
| id | int unsigned | 主键 | - |
| company_id | int | 商户ID | 1=新加坡主体 |
| point_id | int | 点位id | 关联 point.id |
| device_id | int | 货柜id | 关联 ai_device.id |
| cabinet_id | int | 子柜id | - |
| shelf_id | int | 货道id（连续编号） | - |
| shelf_type | int | 货道规格（旧版） | 1=大盒, 2=小盒, 3=大料, 4=餐具, 5=中料, 6=小料 |
| shelf_types | varchar(256) | 上架货道规格（新版，优先使用） | 1=大盒(Z), 4=餐具(A), 8=花生辣椒(B), 9=黑汁(C), 10=萝卜(D), 11=鸡胸肉(E), 12=莎莎酱(N), 13=水(F), 14=高瘦饮料(G), 15=高瘦碳酸饮料(H), 16=正常高饮料(I), 17=正常高碳酸饮料(J), 18=红牛(K), 19=甜品(L), 20=大福(M), 21=盒装高瘦饮料(O), 22=塑料方饮料(P), 23=大包酱汁(Q), 24=三明治(R) |
| shelf_max | int | 货道最大容量 | - |
| commodity_id | int | 当前存放的商品id | 关联 commodity.id |
| amount | int | 货道已存储的商品数量 | - |
| lock_amount | int | 锁定库存 | - |
| shelf_status | int | 货道状态 | 0=可用, 1=不可用, 2=过期锁定, 3=餐盒错误锁定 |
| create_time | datetime | 创建时间 | - |
| update_time | datetime | 更新时间 | - |
| tally_times | varchar(2550) | 货道上架时间（盒菜有效），逗号分隔 | - |
| tally_record_ids | varchar(1024) | 上架记录IDs，逗号分隔，个数与 amount 一致 | - |

## 核心用途

| 分析场景 | 说明 |
|---------|------|
| 可用库存 | `amount - lock_amount`（负值视为 0） |
| 库存水位 | `amount / shelf_max` — 货道填充率 |
| 货道可用性 | `shelf_status = 0` 为可用货道 |
| Chill Spark 饮料甜品 | 关联 ai_device 取 `chill_spark_device_id > 0`，关联 commodity 取 `commodity_type != '1'` |

## 常用关联

| 关联表 | JOIN 键 | 场景 |
|--------|--------|------|
| point | `point_id = id` | 获取点位名称 |
| commodity | `commodity_id = id` | 获取商品名称/类型/commodity_type |
| ai_device | `device_id = id` | 获取设备信息/判断 Chill Spark |
| inventory_flow | `device_id + shelf_id` | 关联货道流水历史 |

## Few-shot SQL

### 示例1: 各点位库存水位（填充率）

```sql
WITH shelf_stock AS (
    SELECT
        s.point_id,
        s.device_id,
        SUM(s.amount) AS total_stock,
        SUM(s.lock_amount) AS total_locked,
        SUM(s.shelf_max) AS total_capacity,
        COUNT(*) AS shelf_count,
        SUM(CASE WHEN s.shelf_status = 0 THEN 1 ELSE 0 END) AS available_shelf_count
    FROM smart_cooker_sg.inventory_device_shelf s
    WHERE s.company_id = 1
      AND s.shelf_status = 0
    GROUP BY s.point_id, s.device_id
)
SELECT
    p.point_name AS 点位名称,
    ss.device_id AS 设备ID,
    ss.total_stock AS 总库存,
    ss.total_locked AS 锁定库存,
    ss.total_stock - ss.total_locked AS 可用库存,
    ss.total_capacity AS 总容量,
    ROUND((ss.total_stock - ss.total_locked) / NULLIF(ss.total_capacity, 0), 4) AS 库存填充率,
    ss.available_shelf_count AS 可用货道数
FROM shelf_stock ss
LEFT JOIN smart_cooker_sg.point p ON ss.point_id = p.id
ORDER BY 库存填充率 ASC
LIMIT 50;
```

### 示例2: SKU 充足度（每个点位有多少 SKU 有库存）

```sql
WITH sku_stat AS (
    SELECT
        s.point_id,
        COUNT(DISTINCT s.commodity_id) AS total_sku,
        COUNT(DISTINCT CASE WHEN (s.amount - IFNULL(s.lock_amount, 0)) > 0 THEN s.commodity_id END) AS available_sku,
        COUNT(DISTINCT CASE WHEN (s.amount - IFNULL(s.lock_amount, 0)) <= 0 THEN s.commodity_id END) AS stockout_sku
    FROM smart_cooker_sg.inventory_device_shelf s
    WHERE s.company_id = 1
      AND s.shelf_status = 0
    GROUP BY s.point_id
)
SELECT
    p.point_name AS 点位名称,
    sk.total_sku AS 总SKU数,
    sk.available_sku AS 有库存SKU,
    sk.stockout_sku AS 缺货SKU,
    ROUND(sk.available_sku / NULLIF(sk.total_sku, 0), 4) AS SKU充足率
FROM sku_stat sk
LEFT JOIN smart_cooker_sg.point p ON sk.point_id = p.id
ORDER BY SKU充足率 ASC
LIMIT 50;
```

### 示例3: Chill Spark 饮料甜品库存

```sql
WITH cs_shelf AS (
    SELECT
        s.point_id,
        s.device_id,
        s.commodity_id,
        s.amount,
        IFNULL(s.lock_amount, 0) AS lock_amount,
        s.shelf_max
    FROM smart_cooker_sg.inventory_device_shelf s
    INNER JOIN smart_cooker_sg.ai_device d ON s.device_id = d.id
    INNER JOIN smart_cooker_sg.commodity c ON s.commodity_id = c.id
    WHERE s.company_id = 1
      AND s.shelf_status = 0
      AND d.chill_spark_device_id > 0
      AND c.commodity_type != '1'
)
SELECT
    p.point_name AS 点位名称,
    c.commodity_name AS 商品名称,
    cs.amount AS 货道库存,
    cs.lock_amount AS 锁定库存,
    cs.amount - cs.lock_amount AS 可用库存,
    cs.shelf_max AS 货道容量,
    ROUND((cs.amount - cs.lock_amount) / NULLIF(cs.shelf_max, 0), 4) AS 填充率
FROM cs_shelf cs
LEFT JOIN smart_cooker_sg.point p ON cs.point_id = p.id
LEFT JOIN smart_cooker_sg.commodity c ON cs.commodity_id = c.id
ORDER BY p.point_name, c.commodity_name;
```

## 查询注意事项

- 可用库存 = `amount - lock_amount`，`lock_amount` 可能为 NULL，需 `IFNULL(lock_amount, 0)`
- `shelf_type` 是旧版分类（盒菜时代），新设备用 `shelf_types` 区分饮料/甜品等货道规格
- `shelf_status = 0` 表示可用货道，查询时通常需过滤掉不可用货道
- `tally_times` 记录每个商品的上架时间，逗号分隔，可用于计算在架时长
- 此表为当前快照表（非历史），历史数据需查 `inventory_device_shelf_bak`
