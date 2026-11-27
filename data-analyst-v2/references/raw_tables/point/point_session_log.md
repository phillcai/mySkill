# point_session_log 点位 Session 上报

> 库名：`smart_cooker_sg` | 一行 = 一次用户访问点位的 Session | 通过 `point_id` 关联点位表
>
> **底层明细数据，未经审计，仅供参考。**

## 表基本信息

| 属性 | 值 |
|------|-----|
| 表名 | `smart_cooker_sg.point_session_log` |
| SQL 引用数 | 17（中频） |
| 数据粒度 | 一行 = 一次 Session（用户打开点位菜单页面） |
| 主键 | id + month（联合主键） |
| 数据量级 | 百万级 |
| 分区键 | month（格式 202512） |
| 时间字段 | create_time（Session创建时间） |

## 核心字段

| 字段名 | 类型 | 说明 | 分析用途 |
|--------|------|------|---------|
| point_id | int | 点位id | 关联 point.id，按点位分组 |
| session_id | varchar(64) | 会话id | Session 去重、转化率分母 |
| os | int | 操作系统 1:android app 2:ios app 3:点餐屏 | 渠道分析 |
| sku_num | int | 盒菜sku数量 | 缺货快速判断（不展开 JSON） |
| commodity_list | varchar(2000) | 商品数量列表 JSON `[{id:292,qty:1}]` | 需用 JSON_TABLE 解析展开 |
| month | int | 月份分区键 例如 202512 | **查询必须带上**，加速分区裁剪 |
| create_time | timestamp | Session 创建时间 | 时间筛选主字段 |
| user_id | int | 用户id | App端有值，点餐屏可能为空 |

## 核心用途

| 场景 | 说明 |
|------|------|
| Session 转化率 | Session 数 vs 下单 Session 数（JOIN order_ext.session_id） |
| 缺货率计算 | 展开 commodity_list 统计可售 SKU 数 vs 满配标准 |
| 菜品曝光与转化 | JSON_TABLE 展开 + JOIN order 计算每个菜品的曝光→购买转化率 |
| Chill Spark 分析 | 筛选 chill_spark_device_id > 0 的点位 Session |
| 渠道对比 | 按 os 区分 App(1,2) / 点餐屏(3) 的 Session 行为 |

## commodity_list JSON 解析方法

`commodity_list` 存储的是用户访问时点位的商品库存快照（JSON 数组），每个元素包含商品 ID 和库存数量。

### 标准解析语法（JSON_TABLE）

```sql
SELECT
    s.point_id,
    s.session_id,
    DATE(s.create_time) AS dt,
    jt.id AS commodity_id,
    jt.qty
FROM smart_cooker_sg.point_session_log s
CROSS JOIN JSON_TABLE(
    s.commodity_list,
    '$[*]' COLUMNS (
        id  INT PATH '$.id',
        qty INT PATH '$.qty'
    )
) jt
WHERE s.month = 202603
  AND DATE(s.create_time) >= '{开始日期}'
  AND DATE(s.create_time) < '{结束日期}'
  AND jt.qty > 0  -- 仅保留有库存的商品
```

### 解析后字段说明

| 字段 | 类型 | 含义 |
|------|------|------|
| commodity_id (jt.id) | int | 商品ID，关联 commodity.id |
| qty (jt.qty) | int | 该商品当时库存数量，>0 有库存，=0 缺货 |

### 渠道映射

```sql
CASE WHEN os IN (1, 2) THEN 'App' ELSE '点餐屏' END AS 渠道
```

## Few-shot SQL

### 示例1: Session 转化率（Session 数 vs 下单 Session 数）

```sql
WITH sessions AS (
    SELECT
        DATE(s.create_time) AS dt,
        s.session_id,
        s.point_id
    FROM smart_cooker_sg.point_session_log s
    WHERE s.month >= CAST(DATE_FORMAT('{开始日期}', '%Y%m') AS SIGNED)
      AND DATE(s.create_time) >= '{开始日期}'
      AND DATE(s.create_time) < '{结束日期}'
),
order_sessions AS (
    SELECT DISTINCT oe.session_id
    FROM smart_cooker_sg.`order` o
    INNER JOIN smart_cooker_sg.order_ext oe ON o.order_no = oe.order_no
    WHERE o.order_mode = 1
      AND o.status IN (7, 8)
      AND o.company_id = 1
      AND DATE(o.create_time) >= '{开始日期}'
      AND DATE(o.create_time) < '{结束日期}'
)
SELECT
    s.dt,
    COUNT(DISTINCT s.session_id) AS session数,
    COUNT(DISTINCT os.session_id) AS 下单session数,
    ROUND(COUNT(DISTINCT os.session_id) / NULLIF(COUNT(DISTINCT s.session_id), 0), 4) AS 转化率
FROM sessions s
LEFT JOIN order_sessions os ON s.session_id = os.session_id
GROUP BY s.dt
ORDER BY s.dt;
```

### 示例2: 菜品曝光与转化（JSON_TABLE 解析 + JOIN order_ext）

```sql
WITH exposed AS (
    SELECT
        s.session_id,
        s.point_id,
        DATE(s.create_time) AS dt,
        jt.id AS commodity_id
    FROM smart_cooker_sg.point_session_log s
    CROSS JOIN JSON_TABLE(
        s.commodity_list,
        '$[*]' COLUMNS (
            id  INT PATH '$.id',
            qty INT PATH '$.qty'
        )
    ) jt
    WHERE s.month >= CAST(DATE_FORMAT('{开始日期}', '%Y%m') AS SIGNED)
      AND DATE(s.create_time) >= '{开始日期}'
      AND DATE(s.create_time) < '{结束日期}'
      AND jt.qty > 0
),
purchased AS (
    SELECT
        oe.session_id,
        op.commodity_id
    FROM smart_cooker_sg.`order` o
    INNER JOIN smart_cooker_sg.order_ext oe ON o.order_no = oe.order_no
    INNER JOIN smart_cooker_sg.order_product op ON o.order_no = op.order_no
    WHERE o.order_mode = 1
      AND o.status IN (7, 8)
      AND o.company_id = 1
      AND DATE(o.create_time) >= '{开始日期}'
      AND DATE(o.create_time) < '{结束日期}'
    GROUP BY oe.session_id, op.commodity_id
)
SELECT
    c.name AS 商品名称,
    COUNT(DISTINCT e.session_id) AS 曝光session数,
    COUNT(DISTINCT p.session_id) AS 购买session数,
    ROUND(COUNT(DISTINCT p.session_id) / NULLIF(COUNT(DISTINCT e.session_id), 0), 4) AS session转化率
FROM exposed e
LEFT JOIN purchased p
    ON e.session_id = p.session_id
    AND e.commodity_id = p.commodity_id
LEFT JOIN smart_cooker_sg.commodity c ON e.commodity_id = c.id
GROUP BY c.name
HAVING 曝光session数 >= 10
ORDER BY session转化率 DESC;
```

### 示例3: 缺货率计算（Session SKU 数分析）

```sql
WITH session_sku AS (
    SELECT
        DATE(s.create_time) AS dt,
        s.point_id,
        s.session_id,
        COUNT(DISTINCT CASE WHEN jt.qty > 0 THEN jt.id END) AS online_dish_cnt
    FROM smart_cooker_sg.point_session_log s
    CROSS JOIN JSON_TABLE(
        s.commodity_list,
        '$[*]' COLUMNS (
            id  INT PATH '$.id',
            qty INT PATH '$.qty'
        )
    ) jt
    INNER JOIN smart_cooker_sg.commodity c
        ON jt.id = c.id
        AND c.commodity_type = 1  -- 仅盒菜
    WHERE s.month >= CAST(DATE_FORMAT('{开始日期}', '%Y%m') AS SIGNED)
      AND DATE(s.create_time) >= '{开始日期}'
      AND DATE(s.create_time) < '{结束日期}'
      AND jt.qty > 0
    GROUP BY DATE(s.create_time), s.point_id, s.session_id
),
point_full AS (
    SELECT point_id,
           CASE WHEN point_size IN (1, 2) THEN 8
                WHEN point_size = 3 THEN 6
           END AS full_sku
    FROM smart_cooker_sg.point_ext
),
session_kpi AS (
    SELECT
        ss.dt,
        ss.point_id,
        ss.session_id,
        LEAST(ss.online_dish_cnt, pf.full_sku) AS session_dish_cnt,
        pf.full_sku AS full_session_dish_cnt
    FROM session_sku ss
    INNER JOIN point_full pf ON ss.point_id = pf.point_id
    WHERE pf.full_sku IS NOT NULL
)
SELECT
    dt,
    ROUND(1 - SUM(session_dish_cnt) / SUM(full_session_dish_cnt), 4) AS 缺货率,
    COUNT(DISTINCT CONCAT(point_id, '-', session_id)) AS session数
FROM session_kpi
GROUP BY dt
ORDER BY dt;
```

## 查询注意事项

- **month 字段是分区键，查询必须带上**：`month >= CAST(DATE_FORMAT('{开始日期}', '%Y%m') AS SIGNED)`，否则全表扫描
- **commodity_list 用 JSON_TABLE 解析**：标准语法为 `CROSS JOIN JSON_TABLE(commodity_list, '$[*]' COLUMNS(...))`
- **qty > 0 才是有库存商品**：`qty = 0` 表示缺货状态，展开时注意过滤
- **缺货率满配标准**：大/中点位 8 SKU，小点位 6 SKU（来自 point_ext.point_size）
- **Session 去重**：使用 `COUNT(DISTINCT session_id)` 或 `COUNT(DISTINCT CONCAT(point_id, '-', session_id))`
- **点餐屏 user_id 可能为空**：os=3 时 user_id 不一定有值
- **commodity_list 早期数据质量**：部分早期记录可能存在无效 JSON
- **推荐使用 dws_point_session_log**：宽表在 ADB 上，JSON 展开语法不同（使用 CROSS JOIN idx_gen + JSON_EXTRACT 而非 JSON_TABLE）
