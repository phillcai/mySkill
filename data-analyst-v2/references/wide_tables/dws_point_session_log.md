# dws_point_session_log 点位Session上报宽表

## 表基本信息

| 属性 | 值 |
|------|-----|
| 表名 | smart_cooker_dws.dws_point_session_log |
| 所属主题域 | 点位用户行为 |
| 数据库 | smart_cooker_dws |
| 数据粒度 | 一行 = 一次用户访问点位的Session记录 |
| 分区键 | 无（按 create_time 过滤） |
| 更新频率 | 实时 |
| 数据范围 | 全量历史Session记录 |
| 核心用途 | 缺货率计算、菜品转化率、Session维度的商品曝光与充足度分析 |

## 维度字段（WHERE / GROUP BY）

### 基础维度

| 字段名 | 类型 | 业务含义 | 枚举值 | 是否必筛 |
|--------|------|---------|--------|---------|
| id | bigint | 自增主键 | - | - |
| session_id | varchar(64) | 会话ID（唯一标识一次访问） | - | - |
| month | int | 月份（联合主键） | 格式如 202512 | - |

### 点位维度

| 字段名 | 类型 | 业务含义 | 枚举值 | 是否必筛 |
|--------|------|---------|--------|---------|
| point_id | varchar | 点位ID | 关联 dws_point_wide.id | 建议带上 |

### 用户维度

| 字段名 | 类型 | 业务含义 | 枚举值 | 是否必筛 |
|--------|------|---------|--------|---------|
| user_id | int | 用户ID | App端有值，点餐屏可能为空 | - |
| os | int | 操作系统/渠道 | 1=Android App, 2=iOS App, 3=点餐屏 | - |

### 时间维度

> 本表无 dt 分区键，时间过滤基于 `create_time`

| 字段名 | 类型 | 业务含义 | 使用说明 |
|--------|------|---------|---------|
| create_time | timestamp | Session创建时间 | 主要时间过滤字段，`DATE(create_time)` 做日期维度 |

## 核心字段

### 商品快照

| 字段名 | 类型 | 业务含义 | 使用说明 |
|--------|------|---------|---------|
| sku_num | int | 当时点位盒菜SKU数量 | 可直接用于缺货判断 |
| commodity_list | varchar(2000) | 商品库存列表（JSON数组） | 格式: `[{id:292,qty:1}, {id:305,qty:3}]`，需用 CROSS JOIN + JSON_EXTRACT 展开 |

## JSON 展开规则（commodity_list）

`commodity_list` 存储的是用户访问时点位的商品库存快照（JSON数组），每个元素包含商品ID和库存数量。

> **ADB 不支持 JSON_TABLE 语法**，必须用 CROSS JOIN 序号生成器 + JSON_EXTRACT 方式展开。

### 标准展开语法

```sql
-- 序号生成器（0~99，覆盖最多100个商品）
WITH idx_gen AS (
    SELECT a.idx + b.idx * 10 AS idx
    FROM (SELECT 0 AS idx UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4
          UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) a
    CROSS JOIN
         (SELECT 0 AS idx UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4
          UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) b
)
SELECT
    s.point_id,
    s.session_id,
    DATE(s.create_time) AS dt,
    JSON_EXTRACT(CAST(s.commodity_list AS JSON), CONCAT('$[', n.idx, '].id')) + 0  AS commodity_id,
    JSON_EXTRACT(CAST(s.commodity_list AS JSON), CONCAT('$[', n.idx, '].qty')) + 0 AS qty
FROM smart_cooker_dws.dws_point_session_log s
CROSS JOIN idx_gen n
WHERE DATE(s.create_time) = '2026-03-11'
  AND n.idx < JSON_LENGTH(CAST(s.commodity_list AS JSON))
  AND JSON_EXTRACT(CAST(s.commodity_list AS JSON), CONCAT('$[', n.idx, '].qty')) + 0 > 0  -- 仅保留有库存的商品
```

### 展开后字段说明

| 展开字段 | 类型 | 业务含义 | 使用说明 |
|----------|------|---------|---------|
| commodity_id | int | 商品ID（对应 dws_commodity.id） | 可 JOIN dws_commodity 获取商品名称和类型 |
| qty | int | 该商品当时库存数量 | `qty > 0` 表示有库存，= 0 表示缺货 |

### 渠道映射

```sql
CASE WHEN os IN (1, 2) THEN 'app' ELSE 'offline' END AS source
```

### 排除 Chill Spark 点位

缺货率等计算默认排除 Chill Spark 点位（`chill_spark_device_id > 0`），通过 LEFT JOIN `dws_point_wide` 实现：

```sql
LEFT JOIN (
    SELECT id, chill_spark_device_id
    FROM smart_cooker_dws.dws_point_wide
    WHERE dt = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
) pw ON s.point_id = pw.id
WHERE (pw.chill_spark_device_id IS NULL OR pw.chill_spark_device_id = 0)
```

## 关联字段

| 字段名 | 关联表 | 关联方式 | 说明 |
|--------|--------|---------|------|
| point_id | dws_point_wide.id | LEFT JOIN | 获取点位属性（类型、chill_spark_device_id 等），需加 dt 最新快照 |
| commodity_id (展开后) | dws_commodity.id | LEFT JOIN | 获取商品名称、类型、价格等 |
| session_id | order_ext.session_id | LEFT JOIN | 关联订单，判断该Session是否产生购买 |
| point_id | point_ext.point_id | LEFT JOIN | 获取点位规模 point_size（缺货率满配标准） |

## 查询规则

### 必须遵守
- ✅ 时间过滤使用 `DATE(create_time)`，建议控制在 90 天内
- ✅ JSON 展开必须用 `CROSS JOIN idx_gen` + `JSON_EXTRACT` 方式（ADB 不支持 JSON_TABLE）
- ✅ 展开 JSON 后，筛选 `qty > 0` 才是有库存的商品
- ✅ 计算缺货率时需关联 `point_ext` 获取 `point_size` 确定满配标准
- ✅ 统计 Session 数使用 `COUNT(DISTINCT session_id)` 或 `COUNT(DISTINCT CONCAT(point_id, '-', session_id))`
- ✅ 排除 Chill Spark 点位使用 `dws_point_wide.chill_spark_device_id IS NULL OR = 0`

### 禁止事项
- ❌ 不要使用 `JSON_TABLE` 语法（ADB 不支持）
- ❌ 不带时间条件查询（无分区键，全表扫描严重）
- ❌ 不要把 `sku_num` 和展开后的 `COUNT(DISTINCT commodity_id)` 混用（含义不同）
- ❌ 不要直接 SUM(qty) 作为销量（qty 是库存快照，不是销售量）
- ❌ 展开 JSON 时不要忘记 `qty > 0` 过滤（qty=0 的商品是缺货状态）
- ❌ **禁止跨天直接 COUNT(DISTINCT session_id) 后汇总到周/月**（session_id 在天级唯一但跨天可能重复，直接跨天去重会压缩曝光数）→ 必须先按天 COUNT(DISTINCT) 再 SUM 到周/月（见示例9）

### 缺货率计算口径

> 缺货率是本表最核心的业务场景

#### 满配标准（基于 point_size）

| point_size | 点位规模 | 满配盒菜SKU数 |
|-----------|---------|--------------|
| 1（大点位） | 大 | 8 |
| 2（中点位） | 中 | 8 |
| 3（小点位） | 小 | 6 |

#### 计算步骤

1. **展开 JSON** → 用 CROSS JOIN idx_gen + JSON_EXTRACT 得到每个 Session 的商品列表
2. **过滤商品** → 仅保留 `commodity_type = 1`（盒菜）且 `qty > 0`
3. **排除 Chill Spark** → LEFT JOIN dws_point_wide 排除 `chill_spark_device_id > 0` 的点位
4. **Session粒度** → `COUNT(DISTINCT commodity_id)` 得到 `online_dish_cnt`
5. **对比满配** → `LEAST(online_dish_cnt, full_session_dish_cnt)` 作为 `session_dish_cnt`
6. **聚合** → `缺货率 = 1 - SUM(session_dish_cnt) / SUM(full_session_dish_cnt)`

### 已知缺陷
- 无 dt 分区键，大范围查询需注意性能（建议控制在 90 天内）
- `commodity_list` 为 JSON 字符串，部分早期数据可能存在无效 JSON
- 点餐屏的 `user_id` 可能为 NULL

## 去重注意
- **统计Session数**：`COUNT(DISTINCT session_id)` 或 `COUNT(DISTINCT CONCAT(point_id, '-', session_id))`（跨点位去重）
- **统计访问点位数**：`COUNT(DISTINCT point_id)`
- **统计有库存商品数**：展开 JSON 后 `COUNT(DISTINCT commodity_id) WHERE qty > 0`
- **⚠️ 跨天汇总到周/月**：session_id 在天级唯一但跨天可能重复，必须先按天 `COUNT(DISTINCT session_id)` 再 `SUM` 到周/月，不能直接跨天 `COUNT(DISTINCT)`（见示例9）

---

## Few-shot SQL 示例

> ⚠️ 示例中的 `'{日期}'` 等为占位符，实际查询时必须替换为具体日期值。

### 示例1: 每日Session数趋势（最高频）

> 场景：按天统计Session总量

```sql
SELECT
    DATE(create_time) AS dt,
    COUNT(DISTINCT session_id) AS session数
FROM smart_cooker_dws.dws_point_session_log
WHERE DATE(create_time) >= DATE_SUB('{日期}', INTERVAL 30 DAY)
  AND DATE(create_time) < '{日期}'
GROUP BY DATE(create_time)
ORDER BY dt;
```

### 示例2: 每日缺货率（SKU权重口径）

> 场景：基于Session维度计算每日整体缺货率

```sql
WITH idx_gen AS (
    SELECT a.idx + b.idx * 10 AS idx
    FROM (SELECT 0 AS idx UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4
          UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) a
    CROSS JOIN
         (SELECT 0 AS idx UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4
          UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) b
),
raw_items AS (
    SELECT
        DATE(s.create_time) AS dt,
        s.point_id,
        s.session_id,
        JSON_EXTRACT(CAST(s.commodity_list AS JSON), CONCAT('$[', n.idx, '].id')) + 0  AS commodity_id,
        JSON_EXTRACT(CAST(s.commodity_list AS JSON), CONCAT('$[', n.idx, '].qty')) + 0 AS qty
    FROM smart_cooker_dws.dws_point_session_log s
    CROSS JOIN idx_gen n
    LEFT JOIN (
        SELECT id, chill_spark_device_id
        FROM smart_cooker_dws.dws_point_wide
        WHERE dt = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
    ) pw ON s.point_id = pw.id
    WHERE DATE(s.create_time) >= DATE_SUB('{日期}', INTERVAL 7 DAY)
      AND DATE(s.create_time) < '{日期}'
      AND n.idx < JSON_LENGTH(CAST(s.commodity_list AS JSON))
      AND JSON_EXTRACT(CAST(s.commodity_list AS JSON), CONCAT('$[', n.idx, '].qty')) + 0 > 0
      AND (pw.chill_spark_device_id IS NULL OR pw.chill_spark_device_id = 0)
),
valid_items AS (
    SELECT r.dt, r.point_id, r.session_id, r.commodity_id
    FROM raw_items r
    JOIN smart_cooker_dws.dws_commodity c ON c.id = r.commodity_id AND c.commodity_type = 1
),
session_online AS (
    SELECT dt, point_id, session_id,
           COUNT(DISTINCT commodity_id) AS online_dish_cnt
    FROM valid_items
    GROUP BY dt, point_id, session_id
),
point_full AS (
    SELECT point_id,
           CASE WHEN point_size IN (1, 2) THEN 8
                WHEN point_size = 3 THEN 6 END AS full_session_dish_cnt
    FROM smart_cooker_sg.point_ext
),
session_kpi AS (
    SELECT s.dt, s.point_id, s.session_id,
           LEAST(s.online_dish_cnt, pf.full_session_dish_cnt) AS session_dish_cnt,
           pf.full_session_dish_cnt
    FROM session_online s
    JOIN point_full pf ON pf.point_id = s.point_id AND pf.full_session_dish_cnt IS NOT NULL
)
SELECT
    dt,
    ROUND(1 - SUM(session_dish_cnt) / SUM(full_session_dish_cnt), 4) AS 缺货率,
    COUNT(DISTINCT CONCAT(point_id, '-', session_id)) AS session数
FROM session_kpi
GROUP BY dt
ORDER BY dt;
```

### 示例3: 分点位缺货率排名

> 场景：查看各点位的缺货率及缺货贡献度

```sql
WITH idx_gen AS (
    SELECT a.idx + b.idx * 10 AS idx
    FROM (SELECT 0 AS idx UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4
          UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) a
    CROSS JOIN
         (SELECT 0 AS idx UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4
          UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) b
),
raw_items AS (
    SELECT
        s.point_id,
        s.session_id,
        JSON_EXTRACT(CAST(s.commodity_list AS JSON), CONCAT('$[', n.idx, '].id')) + 0  AS commodity_id,
        JSON_EXTRACT(CAST(s.commodity_list AS JSON), CONCAT('$[', n.idx, '].qty')) + 0 AS qty
    FROM smart_cooker_dws.dws_point_session_log s
    CROSS JOIN idx_gen n
    LEFT JOIN (
        SELECT id, chill_spark_device_id
        FROM smart_cooker_dws.dws_point_wide
        WHERE dt = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
    ) pw ON s.point_id = pw.id
    WHERE DATE(s.create_time) = DATE_SUB('{日期}', INTERVAL 1 DAY)
      AND n.idx < JSON_LENGTH(CAST(s.commodity_list AS JSON))
      AND JSON_EXTRACT(CAST(s.commodity_list AS JSON), CONCAT('$[', n.idx, '].qty')) + 0 > 0
      AND (pw.chill_spark_device_id IS NULL OR pw.chill_spark_device_id = 0)
),
valid_items AS (
    SELECT r.point_id, r.session_id, r.commodity_id
    FROM raw_items r
    JOIN smart_cooker_dws.dws_commodity c ON c.id = r.commodity_id AND c.commodity_type = 1
),
session_online AS (
    SELECT point_id, session_id,
           COUNT(DISTINCT commodity_id) AS online_dish_cnt
    FROM valid_items
    GROUP BY point_id, session_id
),
point_full AS (
    SELECT point_id,
           CASE WHEN point_size IN (1, 2) THEN 8
                WHEN point_size = 3 THEN 6 END AS full_session_dish_cnt
    FROM smart_cooker_sg.point_ext
),
session_kpi AS (
    SELECT s.point_id, s.session_id,
           LEAST(s.online_dish_cnt, pf.full_session_dish_cnt) AS session_dish_cnt,
           pf.full_session_dish_cnt
    FROM session_online s
    JOIN point_full pf ON pf.point_id = s.point_id AND pf.full_session_dish_cnt IS NOT NULL
),
point_stats AS (
    SELECT
        point_id,
        ROUND(1 - SUM(session_dish_cnt) / SUM(full_session_dish_cnt), 4) AS 缺货率,
        COUNT(DISTINCT session_id) AS session数,
        SUM(full_session_dish_cnt) - SUM(session_dish_cnt) AS 缺口SKU数
    FROM session_kpi
    GROUP BY point_id
)
SELECT
    ps.point_id,
    p.point_name AS 点位名称,
    ps.缺货率,
    ps.session数,
    ROUND(ps.缺口SKU数 / SUM(ps.缺口SKU数) OVER (), 4) AS 缺货贡献度
FROM point_stats ps
LEFT JOIN smart_cooker_dws.dws_point_wide p
    ON ps.point_id = p.id
    AND p.dt = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
WHERE ps.缺货率 > 0
ORDER BY ps.缺货贡献度 DESC;
```

### 示例4: 菜品转化率（Session维度）

> 场景：按商品统计曝光Session数和购买Session数，计算转化率

```sql
WITH idx_gen AS (
    SELECT a.idx + b.idx * 10 AS idx
    FROM (SELECT 0 AS idx UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4
          UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) a
    CROSS JOIN
         (SELECT 0 AS idx UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4
          UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) b
),
inventory_info AS (
    SELECT dt, point_id, commodity_id, session_id
    FROM (
        SELECT DATE(s.create_time) AS dt,
               s.point_id,
               s.session_id,
               JSON_EXTRACT(CAST(s.commodity_list AS JSON), CONCAT('$[', n.idx, '].id')) + 0  AS commodity_id,
               JSON_EXTRACT(CAST(s.commodity_list AS JSON), CONCAT('$[', n.idx, '].qty')) + 0 AS qty
        FROM smart_cooker_dws.dws_point_session_log s
        CROSS JOIN idx_gen n
        WHERE DATE(s.create_time) >= DATE_SUB('{日期}', INTERVAL 7 DAY)
          AND DATE(s.create_time) < '{日期}'
          AND n.idx < JSON_LENGTH(CAST(s.commodity_list AS JSON))
    ) a
    WHERE qty > 0
    GROUP BY dt, point_id, commodity_id, session_id
),
order_info AS (
    SELECT oe.session_id, DATE(o.create_time) AS dt,
           o.point_id, op.commodity_id
    FROM (
        SELECT order_no, create_time, point_id
        FROM smart_cooker_sg.`order`
        WHERE DATE(create_time) >= DATE_SUB('{日期}', INTERVAL 7 DAY)
          AND DATE(create_time) < '{日期}'
          AND order_mode = 1 AND status IN (7, 8) AND company_id = 1
    ) o
    INNER JOIN (
        SELECT order_no, session_id FROM smart_cooker_sg.order_ext
    ) oe ON o.order_no = oe.order_no
    INNER JOIN (
        SELECT order_no, commodity_id FROM smart_cooker_sg.order_product
    ) op ON o.order_no = op.order_no
    GROUP BY oe.session_id, DATE(o.create_time), o.point_id, op.commodity_id
),
commodity_dim AS (
    SELECT id, name FROM smart_cooker_dws.dws_commodity
)
SELECT
    c.name AS 商品名称,
    COUNT(DISTINCT a.session_id) AS 曝光session数,
    COUNT(DISTINCT b.session_id) AS 购买session数,
    ROUND(COUNT(DISTINCT b.session_id) / NULLIF(COUNT(DISTINCT a.session_id), 0), 4) AS session转化率
FROM inventory_info a
LEFT JOIN order_info b
    ON a.dt = b.dt AND a.point_id = b.point_id
    AND a.session_id = b.session_id AND a.commodity_id = b.commodity_id
LEFT JOIN commodity_dim c ON a.commodity_id = c.id
GROUP BY c.name
ORDER BY session转化率 DESC;
```

### 示例5: 每日缺货率（按小时拆分）

> 场景：查看指定日期各小时的缺货率变化

```sql
WITH idx_gen AS (
    SELECT a.idx + b.idx * 10 AS idx
    FROM (SELECT 0 AS idx UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4
          UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) a
    CROSS JOIN
         (SELECT 0 AS idx UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4
          UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) b
),
raw_items AS (
    SELECT
        STR_TO_DATE(DATE_FORMAT(s.create_time, '%Y-%m-%d %H:00:00'), '%Y-%m-%d %H:%i:%s') AS hour_ts,
        s.point_id,
        s.session_id,
        JSON_EXTRACT(CAST(s.commodity_list AS JSON), CONCAT('$[', n.idx, '].id')) + 0  AS commodity_id,
        JSON_EXTRACT(CAST(s.commodity_list AS JSON), CONCAT('$[', n.idx, '].qty')) + 0 AS qty
    FROM smart_cooker_dws.dws_point_session_log s
    CROSS JOIN idx_gen n
    LEFT JOIN (
        SELECT id, chill_spark_device_id
        FROM smart_cooker_dws.dws_point_wide
        WHERE dt = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
    ) pw ON s.point_id = pw.id
    WHERE DATE(s.create_time) = DATE_SUB('{日期}', INTERVAL 1 DAY)
      AND n.idx < JSON_LENGTH(CAST(s.commodity_list AS JSON))
      AND JSON_EXTRACT(CAST(s.commodity_list AS JSON), CONCAT('$[', n.idx, '].qty')) + 0 > 0
      AND (pw.chill_spark_device_id IS NULL OR pw.chill_spark_device_id = 0)
),
valid_items AS (
    SELECT r.hour_ts, r.point_id, r.session_id, r.commodity_id
    FROM raw_items r
    JOIN smart_cooker_dws.dws_commodity c ON c.id = r.commodity_id AND c.commodity_type = 1
),
session_online AS (
    SELECT hour_ts, point_id, session_id,
           COUNT(DISTINCT commodity_id) AS online_dish_cnt
    FROM valid_items
    GROUP BY hour_ts, point_id, session_id
),
point_full AS (
    SELECT point_id,
           CASE WHEN point_size IN (1, 2) THEN 8
                WHEN point_size = 3 THEN 6 END AS full_session_dish_cnt
    FROM smart_cooker_sg.point_ext
),
session_kpi AS (
    SELECT s.hour_ts, s.point_id, s.session_id,
           LEAST(s.online_dish_cnt, pf.full_session_dish_cnt) AS session_dish_cnt,
           pf.full_session_dish_cnt
    FROM session_online s
    JOIN point_full pf ON pf.point_id = s.point_id AND pf.full_session_dish_cnt IS NOT NULL
)
SELECT
    hour_ts AS 小时,
    ROUND(1 - SUM(session_dish_cnt) / SUM(full_session_dish_cnt), 4) AS 缺货率,
    COUNT(DISTINCT CONCAT(point_id, '-', session_id)) AS session数
FROM session_kpi
GROUP BY hour_ts
ORDER BY hour_ts;
```

### 示例6: Session均盒菜SKU数趋势

> 场景：查看每日平均每个Session展示的盒菜SKU数

```sql
WITH idx_gen AS (
    SELECT a.idx + b.idx * 10 AS idx
    FROM (SELECT 0 AS idx UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4
          UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) a
    CROSS JOIN
         (SELECT 0 AS idx UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4
          UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) b
)
SELECT
    dt,
    ROUND(AVG(online_dish_cnt), 2) AS session均盒菜SKU数,
    COUNT(DISTINCT session_id) AS session数
FROM (
    SELECT DATE(s.create_time) AS dt,
           s.point_id,
           s.session_id,
           COUNT(DISTINCT JSON_EXTRACT(CAST(s.commodity_list AS JSON), CONCAT('$[', n.idx, '].id')) + 0) AS online_dish_cnt
    FROM smart_cooker_dws.dws_point_session_log s
    CROSS JOIN idx_gen n
    JOIN smart_cooker_dws.dws_commodity c
        ON JSON_EXTRACT(CAST(s.commodity_list AS JSON), CONCAT('$[', n.idx, '].id')) + 0 = c.id
        AND c.commodity_type = 1
    WHERE DATE(s.create_time) >= DATE_SUB('{日期}', INTERVAL 30 DAY)
      AND DATE(s.create_time) < '{日期}'
      AND n.idx < JSON_LENGTH(CAST(s.commodity_list AS JSON))
      AND JSON_EXTRACT(CAST(s.commodity_list AS JSON), CONCAT('$[', n.idx, '].qty')) + 0 > 0
    GROUP BY DATE(s.create_time), s.point_id, s.session_id
) a
GROUP BY dt
ORDER BY dt;
```

### 示例7: 甜品充足度（Session维度）

> 场景：按天计算甜品类商品的Session均SKU充足度

```sql
WITH idx_gen AS (
    SELECT a.idx + b.idx * 10 AS idx
    FROM (SELECT 0 AS idx UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4
          UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) a
    CROSS JOIN
         (SELECT 0 AS idx UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4
          UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) b
)
SELECT
    u.dt,
    ROUND(AVG(u.online_dish_cnt / 5), 4) AS 甜品充足度,
    COUNT(DISTINCT u.session_id) AS session数
FROM (
    SELECT DATE(s.create_time) AS dt,
           s.point_id,
           s.session_id,
           COUNT(DISTINCT JSON_EXTRACT(CAST(s.commodity_list AS JSON), CONCAT('$[', n.idx, '].id')) + 0) AS online_dish_cnt
    FROM smart_cooker_dws.dws_point_session_log s
    CROSS JOIN idx_gen n
    WHERE DATE(s.create_time) >= DATE_SUB('{日期}', INTERVAL 7 DAY)
      AND DATE(s.create_time) < '{日期}'
      AND n.idx < JSON_LENGTH(CAST(s.commodity_list AS JSON))
      AND JSON_EXTRACT(CAST(s.commodity_list AS JSON), CONCAT('$[', n.idx, '].qty')) + 0 > 0
      AND JSON_EXTRACT(CAST(s.commodity_list AS JSON), CONCAT('$[', n.idx, '].id')) + 0
          IN (SELECT id FROM smart_cooker_dws.dws_commodity WHERE commodity_type = 6)
    GROUP BY DATE(s.create_time), s.point_id, s.session_id
) u
GROUP BY u.dt
ORDER BY u.dt;
```

### 示例8: 缺货率月度趋势

> 场景：按自然月统计缺货率趋势

```sql
WITH idx_gen AS (
    SELECT a.idx + b.idx * 10 AS idx
    FROM (SELECT 0 AS idx UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4
          UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) a
    CROSS JOIN
         (SELECT 0 AS idx UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4
          UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) b
),
raw_items AS (
    SELECT
        DATE(s.create_time) AS dt,
        s.point_id,
        s.session_id,
        JSON_EXTRACT(CAST(s.commodity_list AS JSON), CONCAT('$[', n.idx, '].id')) + 0  AS commodity_id,
        JSON_EXTRACT(CAST(s.commodity_list AS JSON), CONCAT('$[', n.idx, '].qty')) + 0 AS qty
    FROM smart_cooker_dws.dws_point_session_log s
    CROSS JOIN idx_gen n
    LEFT JOIN (
        SELECT id, chill_spark_device_id
        FROM smart_cooker_dws.dws_point_wide
        WHERE dt = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
    ) pw ON s.point_id = pw.id
    WHERE DATE(s.create_time) >= DATE_SUB('{日期}', INTERVAL 3 MONTH)
      AND n.idx < JSON_LENGTH(CAST(s.commodity_list AS JSON))
      AND JSON_EXTRACT(CAST(s.commodity_list AS JSON), CONCAT('$[', n.idx, '].qty')) + 0 > 0
      AND (pw.chill_spark_device_id IS NULL OR pw.chill_spark_device_id = 0)
),
valid_items AS (
    SELECT r.dt, r.point_id, r.session_id, r.commodity_id
    FROM raw_items r
    JOIN smart_cooker_dws.dws_commodity c ON c.id = r.commodity_id AND c.commodity_type = 1
),
session_online AS (
    SELECT dt, point_id, session_id,
           COUNT(DISTINCT commodity_id) AS online_dish_cnt
    FROM valid_items
    GROUP BY dt, point_id, session_id
),
point_full AS (
    SELECT point_id,
           CASE WHEN point_size IN (1, 2) THEN 8
                WHEN point_size = 3 THEN 6 END AS full_session_dish_cnt
    FROM smart_cooker_sg.point_ext
),
session_kpi AS (
    SELECT s.dt, s.point_id, s.session_id,
           LEAST(s.online_dish_cnt, pf.full_session_dish_cnt) AS session_dish_cnt,
           pf.full_session_dish_cnt
    FROM session_online s
    JOIN point_full pf ON pf.point_id = s.point_id AND pf.full_session_dish_cnt IS NOT NULL
)
SELECT
    DATE_FORMAT(dt, '%Y-%m') AS 月份,
    ROUND(1 - SUM(session_dish_cnt) / SUM(full_session_dish_cnt), 4) AS 缺货率,
    COUNT(DISTINCT CONCAT(point_id, '-', session_id)) AS session数,
    COUNT(DISTINCT dt) AS 活跃天数
FROM session_kpi
GROUP BY DATE_FORMAT(dt, '%Y-%m')
ORDER BY 月份;
```

### 示例9: 周维度Session转化率（先按天去重再汇总）

> 场景：按周统计分渠道的Session转化率，排除Chill Spark点位。**关键**：session_id 在天级唯一但跨天可能重复，必须先按天 COUNT(DISTINCT) 再 SUM 到周。

```sql
WITH chill_spark_ids AS (
    SELECT id FROM smart_cooker_dws.dws_point_wide
    WHERE dt = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
      AND chill_spark_device_id > 0
),
purchase_sessions AS (
    SELECT DISTINCT oe.session_id, DATE(o.create_time) AS dt
    FROM (
        SELECT order_no, create_time
        FROM smart_cooker_sg.`order`
        WHERE DATE(create_time) >= DATE_SUB('{日期}', INTERVAL 11 WEEK)
          AND DATE(create_time) <= '{日期}'
          AND order_mode = 1 AND status IN (7, 8) AND company_id = 1
    ) o
    INNER JOIN (
        SELECT order_no, session_id FROM smart_cooker_sg.order_ext
    ) oe ON o.order_no = oe.order_no
),
-- 关键：先按天粒度去重
daily_stats AS (
    SELECT
        DATE(s.create_time) AS dt,
        CASE WHEN s.os IN (1, 2) THEN 'App' ELSE '点餐屏' END AS 渠道,
        COUNT(DISTINCT s.session_id) AS 曝光session数,
        COUNT(DISTINCT CASE WHEN ps.session_id IS NOT NULL THEN s.session_id END) AS 转化session数
    FROM smart_cooker_dws.dws_point_session_log s
    LEFT JOIN purchase_sessions ps
        ON s.session_id = ps.session_id AND DATE(s.create_time) = ps.dt
    LEFT JOIN chill_spark_ids cs ON s.point_id = cs.id
    WHERE DATE(s.create_time) >= DATE_SUB('{日期}', INTERVAL 11 WEEK)
      AND DATE(s.create_time) <= '{日期}'
      AND cs.id IS NULL
    GROUP BY DATE(s.create_time), CASE WHEN s.os IN (1, 2) THEN 'App' ELSE '点餐屏' END
)
-- 再 SUM 到周
SELECT
    CONCAT(
        DATE_FORMAT(DATE_SUB(dt, INTERVAL WEEKDAY(dt) DAY), '%m-%d'), '~',
        DATE_FORMAT(DATE_ADD(DATE_SUB(dt, INTERVAL WEEKDAY(dt) DAY), INTERVAL 6 DAY), '%m-%d')
    ) AS 周,
    DATE_SUB(dt, INTERVAL WEEKDAY(dt) DAY) AS week_start,
    渠道,
    SUM(曝光session数) AS 曝光session数,
    SUM(转化session数) AS 转化session数,
    ROUND(SUM(转化session数) / SUM(曝光session数) * 100, 2) AS session转化率
FROM daily_stats
GROUP BY week_start, 周, 渠道
ORDER BY week_start, 渠道;
```

---

## 常用 WHERE 条件速查

| 场景 | WHERE 条件 |
|------|-----------|
| 最近7天 | `DATE(create_time) >= DATE_SUB('{日期}', INTERVAL 7 DAY)` |
| 最近30天 | `DATE(create_time) >= DATE_SUB('{日期}', INTERVAL 30 DAY)` |
| 今天的Session | `DATE(create_time) = '{日期}'` |
| 排除今天（完整天） | `DATE(create_time) < '{日期}'` |
| 仅App渠道 | `os IN (1, 2)` |
| 仅点餐屏 | `os = 3` |
| JSON索引范围 | `n.idx < JSON_LENGTH(CAST(commodity_list AS JSON))` |
| 有库存的商品（展开后） | `JSON_EXTRACT(..., '$.qty') + 0 > 0` |
| 仅盒菜（展开后关联） | `JOIN dws_commodity c ON commodity_id = c.id AND c.commodity_type = 1` |
| 仅甜品（展开后关联） | `JOIN dws_commodity c ON commodity_id = c.id AND c.commodity_type = 6` |
| 排除Chill Spark点位 | `LEFT JOIN dws_point_wide pw ... WHERE (pw.chill_spark_device_id IS NULL OR pw.chill_spark_device_id = 0)` |

## 常用聚合模式速查

| 指标 | 聚合公式 |
|------|---------|
| Session数 | `COUNT(DISTINCT session_id)` 或 `COUNT(DISTINCT CONCAT(point_id, '-', session_id))` |
| 访问点位数 | `COUNT(DISTINCT point_id)` |
| Session均盒菜SKU数 | 展开JSON后 `AVG(COUNT(DISTINCT commodity_id))` per session |
| 缺货率（SKU权重） | `1 - SUM(session_dish_cnt) / SUM(full_session_dish_cnt)` |
| 缺货率（Session占比） | `SUM(is_shortage_session) / COUNT(*)` |
| 曝光Session数（按商品） | 展开JSON后 `COUNT(DISTINCT session_id)` per commodity |
| 购买Session数（按商品） | 关联 order_ext.session_id 后 `COUNT(DISTINCT session_id)` |
| Session转化率 | `购买session数 / 曝光session数` |
| 菜品充足度 | `AVG(online_dish_cnt / full_session_dish_cnt)` |
