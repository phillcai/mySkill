# dws_point_wide 点位宽表

## 表基本信息

| 属性 | 值 |
|------|-----|
| 表名 | smart_cooker_dws.dws_point_wide |
| 所属主题域 | 点位 |
| 数据库 | smart_cooker_dws |
| 数据粒度 | 一行 = 一个点位（每日全量快照） |
| 分区键 | dt (日期) |
| 更新频率 | 日更新 |
| 数据范围 | 全量点位 |
| 核心用途 | 点位维度表，作为其他宽表的 JOIN 维度，提供点位属性筛选与分组 |

## 维度字段（WHERE / GROUP BY）

### 基础信息

| 字段名 | 类型 | 业务含义 | 枚举值 | 是否必筛 |
|--------|------|---------|--------|---------|
| dt | date | 快照日期 | DATE | ✅ 必须取最新 |
| id | varchar | 点位ID | 对应其他表的 point_id | - |
| point_name | varchar | 点位名称 | 如 NTU, CSULB | - |
| status | int | 点位状态 | 1=营业中, 2=停业 | - |
| is_monitor | int | 是否监控（当前营业） | 1=监控中(营业), 0=未监控 | 视场景 |
| country | varchar | 地区 | Singapore, USA | 建议带上 |
| create_time | datetime | 点位创建时间 | - | - |
| update_time | datetime | 点位更新时间 | - | - |
| open_dt | date | 首次营业日期（开业日期） | DATE | 新点位分析用 |

### 位置信息

| 字段名 | 类型 | 业务含义 | 枚举值 |
|--------|------|---------|--------|
| point_district | varchar | 点位邮区 | - |
| point_address | varchar | 点位地址 | - |
| longitude | decimal | 经度 | - |
| latitude | decimal | 纬度 | - |

### 分类与归属

| 字段名 | 类型 | 业务含义 | 枚举值 |
|--------|------|---------|--------|
| point_type | int | 点位类型编码 | 见下方枚举 |
| point_type_name | varchar | 点位类型名称 | 商业空间, 学校, 住宅等 |
| investor_id | int | 投资商ID | 4=自营 |
| investor_type | varchar | 投资商类型 | 自营, 加盟 |
| father_id | int | 父点位ID | >0 表示有父点位 |
| father_point_name | varchar | 父点位名称 | 用于聚合子点位 |

### 设备信息

| 字段名 | 类型 | 业务含义 | 枚举值 |
|--------|------|---------|--------|
| device_type | int | 设备类型 | 0=未知, 1=X系列, 2=Y系列 |
| device_type_name | varchar | 设备类型名称 | - |
| magnetic_num | int | 电磁仓数 | - |
| cook_num | int | 炒菜仓数量 | - |
| weibo_num | int | 微波仓数量 | >0 表示有微波能力 |
| pack_num | int | 打包仓数 | - |
| buffer_num | int | 缓冲仓数 | - |
| temporary_num | int | 暂存仓数 | - |
| putout_num | int | 出餐口类型 | 1=普通(1.2), 2=滑道, 3=滑道带检测 |
| spice_cabinet_type | int | 调料柜类型 | 1=旧五易, 2=赤普, 3=伍易, 4=赤普饮料柜, 5=自研冷食柜 |

### 业务特性

| 字段名 | 类型 | 业务含义 | 枚举值 |
|--------|------|---------|--------|
| point_max_stock | int | 点位最大库存 | - |
| has_drink | int | 是否销售饮料 | 1=是, 2=否 |
| has_dessert | int | 是否销售甜品 | 1=是, 2=否 |
| chill_spark_machine_type | varchar | 冷食柜类型 | 聚合点餐冷食柜, 独立冷食柜, 冷热食一体; 非空=有冷食柜 |
| chill_spark_device_id | int | Chill Spark设备ID | >0 表示是 Chill Spark 点位 |

## 点位类型枚举

| point_type | point_type_name |
|-----------|-----------------|
| 3 | 商业空间 - 中央商务区 |
| 7 | 宗教场所 |
| 8 | 住宅 - 私人公寓 |
| 9 | 学校 - 中学 |
| 10 | 学校 - 大学/理工学院/国际学校 |
| 11 | 政府 - 机构 |
| 12 | 政府 - 医院 |
| 13 | 政府 - 军事 |
| 14 | 住宅 - 政府组屋 |
| 15 | 交通枢纽 - 地铁/巴士转换站 |
| 16 | 商业空间 - 工厂 |
| 17 | 酒店/服务公寓/共居空间 |
| 18 | 医院 - 私立 |
| 19 | 私人机构 |
| 20 | 交通枢纽 - 渡轮码头/机场 |
| 21 | 24小时工作场所 |

### 常用分组简写

| 分组 | 对应 point_type |
|------|----------------|
| 学校 | 9, 10 |
| 住宅 | 8, 14 |
| 政府/医院 | 11, 12, 13 |
| 办公/商业 | 3, 16 |
| 交通枢纽 | 15, 20 |

## 查询规则

### 必须遵守
- ✅ 查询必须加 `dt = DATE_SUB(CURDATE(), INTERVAL 1 DAY)` 取最新快照
- ✅ 正常业务统计加 `is_monitor = 1` 排除非营业/测试点位
- ✅ 作为 JOIN 维度表时，ON 条件用 `point_id = id`

### 禁止事项
- ❌ 不加 dt 条件（每天一份快照，不筛选会数据成倍重复）
- ❌ JOIN 多个 dt 的快照（会导致维度膨胀）

### is_monitor 使用规则
| 场景 | is_monitor | 说明 |
|------|-----------|------|
| 当前营业点位的近期数据（近7天/本周等） | = 1 | 排除停业/测试点位，正常运营分析 |
| 长期历史分析（如某停业点位全部历史订单） | 不加 | 否则已停业点位的历史数据丢失 |
| 仅查点位属性（不关联订单） | = 1 | 只看当前活跃点位 |

> few-shot 示例3/5/7 查近7天均加了 is_monitor=1，这是正确的运营分析写法。

### 关键注意
- **父子点位聚合**：部分点位有 `father_id > 0`，需要按业务场景决定是否聚合到父点位

---

## Few-shot SQL 示例

> ⚠️ 示例中的 `'{日期}'` 等为占位符，实际查询时必须替换为具体日期值。

### 示例1: 获取当前营业点位列表

> 场景：查看所有正在营业的点位基本信息

```sql
SELECT
    id, point_name, point_type_name, investor_type,
    device_type_name, has_drink, has_dessert
FROM smart_cooker_dws.dws_point_wide
WHERE dt = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
  AND is_monitor = 1;
```

### 示例2: 按点位类型统计点位数

> 场景：查看各类型点位的数量分布

```sql
SELECT
    point_type_name AS 点位类型,
    COUNT(*) AS 点位数,
    SUM(CASE WHEN has_drink = 1 THEN 1 ELSE 0 END) AS 有饮料点位数,
    SUM(CASE WHEN has_dessert = 1 THEN 1 ELSE 0 END) AS 有甜品点位数
FROM smart_cooker_dws.dws_point_wide
WHERE dt = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
  AND is_monitor = 1
GROUP BY point_type_name
ORDER BY 点位数 DESC;
```

### 示例3: 关联订单表 — 按点位类型汇总销售

> 场景：各点位类型的销售对比（最高频 JOIN 模式）

```sql
WITH filtered_orders AS (
    SELECT point_id, order_no, product_price
    FROM smart_cooker_dws.dws_order_wide
    WHERE dt >= DATE_SUB('{日期}', INTERVAL 7 DAY)
      AND country = 'Singapore'
),
target_points AS (
    SELECT id, point_type_name
    FROM smart_cooker_dws.dws_point_wide
    WHERE dt = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
      AND is_monitor = 1
)
SELECT
    p.point_type_name AS 点位类型,
    COUNT(DISTINCT o.order_no) AS 订单数,
    ROUND(SUM(o.product_price), 2) AS GMV,
    ROUND(SUM(o.product_price) / COUNT(DISTINCT o.order_no), 2) AS 客单价,
    COUNT(DISTINCT o.point_id) AS 点位数
FROM filtered_orders o
INNER JOIN target_points p ON o.point_id = p.id
GROUP BY p.point_type_name
ORDER BY GMV DESC;
```

### 示例4: CTE 模式 — Chill Spark 分析标准写法

> 场景：先提取点位维度作为 CTE，后续多次 JOIN

```sql
WITH point_info AS (
    SELECT id, point_name, chill_spark_device_id, chill_spark_machine_type,
           father_id, father_point_name
    FROM smart_cooker_dws.dws_point_wide
    WHERE dt = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
      AND is_monitor = 1
      AND chill_spark_device_id > 0
),
filtered_orders AS (
    SELECT point_id, order_no, product_price
    FROM smart_cooker_dws.dws_order_wide
    WHERE dt >= DATE_SUB('{日期}', INTERVAL 7 DAY)
)
SELECT
    CASE WHEN pi.father_id > 0 THEN pi.father_point_name ELSE pi.point_name END AS 点位名称,
    COUNT(DISTINCT o.order_no) AS 订单数,
    ROUND(SUM(o.product_price), 2) AS GMV
FROM filtered_orders o
INNER JOIN point_info pi ON o.point_id = pi.id
GROUP BY CASE WHEN pi.father_id > 0 THEN pi.father_point_name ELSE pi.point_name END
ORDER BY GMV DESC;
```

### 示例5: 筛选有微波能力的点位

> 场景：统计有微波仓点位的微波菜销量占比

```sql
WITH filtered_orders AS (
    SELECT point_id, cooker_type
    FROM smart_cooker_dws.dws_order_wide
    WHERE dt >= DATE_SUB('{日期}', INTERVAL 7 DAY)
      AND country = 'Singapore'
      AND commodity_type IN ('1', '2')
),
microwave_points AS (
    SELECT id, point_name, weibo_num
    FROM smart_cooker_dws.dws_point_wide
    WHERE dt = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
      AND weibo_num > 0
      AND is_monitor = 1
)
SELECT
    p.point_name,
    p.weibo_num AS 微波仓数,
    SUM(CASE WHEN o.cooker_type = '2' THEN 1 ELSE 0 END) AS 微波菜数量,
    COUNT(*) AS 总菜品数,
    ROUND(SUM(CASE WHEN o.cooker_type = '2' THEN 1 ELSE 0 END) / COUNT(*) * 100, 2) AS 微波菜占比
FROM filtered_orders o
INNER JOIN microwave_points p ON o.point_id = p.id
GROUP BY p.point_name, p.weibo_num
ORDER BY 微波菜占比 DESC;
```

### 示例6: 新开点位分析

> 场景：最近 14 天内新开点位的核心数据

```sql
WITH new_points AS (
    SELECT id, point_name, open_dt, point_type_name
    FROM smart_cooker_dws.dws_point_wide
    WHERE dt = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
      AND is_monitor = 1
      AND DATEDIFF('{日期}', open_dt) BETWEEN 1 AND 14
),
point_orders AS (
    SELECT point_id, order_no, product_price, dt
    FROM smart_cooker_dws.dws_order_wide
    WHERE country = 'Singapore'
)
SELECT
    np.point_name,
    np.open_dt AS 开业日期,
    DATEDIFF('{日期}', np.open_dt) + 1 AS 营业天数,
    np.point_type_name AS 点位类型,
    COUNT(DISTINCT o.order_no) AS 总订单数,
    ROUND(SUM(o.product_price), 2) AS 总GMV,
    ROUND(SUM(o.product_price) / DATEDIFF('{日期}', np.open_dt), 2) AS 日均GMV
FROM new_points np
LEFT JOIN point_orders o ON np.id = o.point_id AND o.dt >= np.open_dt
GROUP BY np.point_name, np.open_dt, np.point_type_name
ORDER BY np.open_dt DESC;
```

### 示例7: 按投资商类型对比（自营 vs 加盟）

> 场景：自营与加盟点位的核心指标对比

```sql
WITH filtered_orders AS (
    SELECT point_id, order_no, product_price
    FROM smart_cooker_dws.dws_order_wide
    WHERE dt >= DATE_SUB('{日期}', INTERVAL 7 DAY)
      AND country = 'Singapore'
),
target_points AS (
    SELECT id, investor_type
    FROM smart_cooker_dws.dws_point_wide
    WHERE dt = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
      AND is_monitor = 1
)
SELECT
    p.investor_type AS 投资商类型,
    COUNT(DISTINCT p.id) AS 点位数,
    COUNT(DISTINCT o.order_no) AS 订单数,
    ROUND(SUM(o.product_price), 2) AS GMV,
    ROUND(SUM(o.product_price) / COUNT(DISTINCT p.id), 2) AS 点均GMV
FROM filtered_orders o
INNER JOIN target_points p ON o.point_id = p.id
GROUP BY p.investor_type;
```

### 示例8: Chill Spark 点位筛选

> 场景：筛选所有 Chill Spark 冷食柜点位

```sql
SELECT
    id, point_name,
    chill_spark_machine_type AS 冷食柜类型,
    chill_spark_device_id AS 设备ID
FROM smart_cooker_dws.dws_point_wide
WHERE dt = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
  AND chill_spark_device_id > 0
  AND is_monitor = 1;
```

---

## 常用 WHERE 条件速查

| 场景 | WHERE 条件 |
|------|-----------|
| 取最新快照 | `dt = DATE_SUB(CURDATE(), INTERVAL 1 DAY)` |
| 仅营业点位 | `is_monitor = 1` |
| 学校类点位 | `point_type IN (9, 10)` |
| 住宅类点位 | `point_type IN (8, 14)` |
| 政府/医院 | `point_type IN (11, 12, 13)` |
| 办公/商业 | `point_type IN (3, 16)` |
| 有微波仓的 | `weibo_num > 0` |
| 有饮料的 | `has_drink = 1` |
| 有甜品的 | `has_dessert = 1` |
| Chill Spark | `chill_spark_device_id > 0` |
| 自营点位 | `investor_type = '自营'` 或 `investor_id = 4` |
| 加盟点位 | `investor_type = '加盟'` |
| 新开点位(14天内) | `DATEDIFF('{日期}', open_dt) BETWEEN 1 AND 14` |
| 排除测试点位 | `point_name NOT LIKE '%测试%'` |

## 常用 JOIN 模式速查

| 场景 | JOIN 类型 | 写法 |
|------|----------|------|
| 按点位属性筛选/分组（分析关联） | INNER JOIN | `INNER JOIN dws_point_wide p ON o.point_id = p.id AND p.dt = DATE_SUB(CURDATE(), INTERVAL 1 DAY)` |
| 仅翻译 point_id→point_name（维表翻译） | LEFT JOIN | `LEFT JOIN dws_point_wide p ON t.point_id = p.id AND p.dt = DATE_SUB(CURDATE(), INTERVAL 1 DAY)` |
| 父子点位聚合 | - | `CASE WHEN father_id > 0 THEN father_point_name ELSE point_name END` |
| CTE 提取后复用 | - | `WITH point_info AS (SELECT ... FROM dws_point_wide WHERE ...) SELECT ... FROM other_table JOIN point_info ON ...` |
