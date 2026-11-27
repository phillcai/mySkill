# dws_order_wide 订单宽表

## 表基本信息

| 属性 | 值 |
|------|-----|
| 表名 | smart_cooker_dws.dws_order_wide |
| 所属主题域 | 订单 |
| 数据库 | smart_cooker_dws |
| 数据粒度 | 一行 = 一个订单中的一个商品（同一订单多商品会有多行） |
| 分区键 | dt (日期) |
| 更新频率 | T+1（最新数据为昨天） |
| 数据范围 | 全量历史订单 |

## 维度字段（WHERE / GROUP BY）

### 基础维度

| 字段名 | 类型 | 业务含义 | 枚举值 | 是否必筛 |
|--------|------|---------|--------|---------|
| dt | date | 订单日期（分区键） | DATE | ✅ 必须 |
| order_no | varchar | 订单号（唯一标识） | - | - |
| country | varchar | 地区 | Singapore, USA | 建议带上 |
| source | varchar | 渠道 | app=App端, offline=点餐屏 | - |

### 点位维度

| 字段名 | 类型 | 业务含义 | 枚举值 | 是否必筛 |
|--------|------|---------|--------|---------|
| point_id | varchar | 点位ID | 关联 dws_point_wide.id | - |
| point_name | varchar | 点位名称 | 如 NTU, CSULB | - |

### 用户维度

| 字段名 | 类型 | 业务含义 | 枚举值 | 是否必筛 |
|--------|------|---------|--------|---------|
| user_id | varchar | 用户ID（App端） | - | - |
| order_phone | varchar | 下单手机号（点餐屏） | 线下用户去重用此字段，校验 length > 5 | - |
| is_member | varchar | 是否会员 | yes, no | - |
| app_user_tag | varchar | App渠道新老用户 | new, old | 按 user_id 维度区分 |
| offline_user_tag | varchar | 点餐屏渠道新老用户 | new, old | 按 phone 维度区分 |
| user_tag | varchar | 全渠道用户新老标签 | old, new, NULL, None | 跨渠道合并后的新老标签（替代旧 user_type） |
| os | varchar | 操作系统 | 1=iOS, 2=Android, 3=点餐屏 | - |
| app_version | varchar | App版本 | - | - |

### 商品维度

| 字段名 | 类型 | 业务含义 | 枚举值 | 是否必筛 |
|--------|------|---------|--------|---------|
| commodity_id | varchar | 商品ID | - | - |
| commodity_name | varchar | 商品名称 | - | - |
| commodity_type | varchar | 商品类型 | 1=盒菜, 2=米饭, 3=调料, 4=餐具, 5=饮料, 6=甜品, 7=打包袋, 8=小吃 | - |
| cooker_type | varchar | 加热设备类型 | 1=电磁, 2=微波, 3=非加热（调料/餐具/饮料/甜品/小吃） | - |

### 设备与订单属性

| 字段名 | 类型 | 业务含义 | 枚举值 | 是否必筛 |
|--------|------|---------|--------|---------|
| machine_type | varchar | 设备型号 | x=X系列, mini=Mini系列, other=其他 | - |
| is_booked | varchar | 是否预订单 | yes, no | - |
| is_recook | varchar | 是否重新炒制 | yes=重炒 | - |
| is_member_first_order | varchar | 是否会员首单 | - | - |
| session_id | varchar | 会话ID | - | - |

## 度量字段（聚合计算）

### 金额字段

| 字段名 | 类型 | 业务含义 | 单位 | 使用说明 |
|--------|------|---------|------|---------|
| product_price | decimal(10,2) | 商品原价（单品）— **GMV 用此字段** | **元** | `SUM(product_price)` = GMV |
| dish_pay_price | decimal(10,2) | 菜品实付价格 — **实付/实收用此字段** | **元** | `SUM(dish_pay_price)` = 实付金额 |
| price | varchar | 商品默认售价 | **元** | - |
| total_price | varchar | 订单总价 | **元** | 订单级，同一订单所有行相同 |
| order_pay_price | varchar | 订单实付金额 | **元** | 订单级 |
| dish_tax_price | varchar | 商品分摊税价 | **元** | - |
| supply_price | varchar | 供应价（给加盟商的结算价） | **元** | 加盟商毛利 = dish_pay_price - supply_price |
| kitchen_costs | varchar | 厨房成本（生产成本） | **元** | 平台毛利 = dish_pay_price - kitchen_costs |
| fee_price | varchar | 手续费 | **元** | - |
| packing_amount | varchar | 包装费 | **元** | - |
| reparation_price | varchar | 赔付金额 | **元** | - |
| member_free | varchar | 会员减免 | **元** | - |
| scores | varchar | 积分 | - | - |
| add_scores | varchar | 增加积分 | - | - |
| sub_scores | varchar | 消耗积分 | - | - |

### 时间字段

| 字段名 | 类型 | 业务含义 | 使用说明 |
|--------|------|---------|---------|
| create_time | datetime | 订单创建时间 | hour(create_time) 可做分时段分析 |
| pay_time | datetime | 订单支付时间 | 判断是否已支付：`pay_time IS NOT NULL` |
| pre_take_time | datetime | 预计取餐时间 | 等待时长 = end_take_time - pre_take_time |
| end_take_time | datetime | 完成取餐时间 | 等待时长 = end_take_time - pre_take_time |
| book_start_time | datetime | 预订开始时间 | 仅预订单 |
| book_end_time | datetime | 预订结束时间 | 仅预订单 |
| commodity_finish_cook_time | datetime | 商品完成炒制时间 | - |
| order_finish_cook_time | datetime | 订单完成炒制时间 | - |
| user_min_dt | datetime | 用户首次下单日期 | 判断新老用户，DATE(user_min_dt) 取日期部分 |
| offline_first_order_dt | datetime | 点餐屏用户首次下单日期 | 按渠道判断新老用户 |
| app_first_order_dt | datetime | App用户首次下单日期 | 按渠道判断新老用户 |
| grab_first_order_dt | datetime | Grab外卖用户首次下单日期 | 按渠道判断新老用户 |

### 炒制时长字段

| 字段名 | 类型 | 业务含义 | 单位 | 使用说明 |
|--------|------|---------|------|---------|
| order_cook_time | varchar | 订单炒制时长（X系列） | 秒 | machine_type='x' 时使用，需 CAST 为数值 |
| mini_order_cook_time | varchar | 订单炒制时长（Mini系列） | 秒 | machine_type='mini' 时使用，需 CAST 为数值 |
| commodity_cook_time | varchar | 商品炒制时长 | 秒 | - |
| craft_time | varchar | 工艺时间 | - | - |

### 其他字段

| 字段名 | 类型 | 业务含义 |
|--------|------|---------|
| is_initial_get_commodity | varchar | 是否首次取到商品（未开柜门前） | 1=是, 0=否, NULL=非盒菜 |
| is_get_commodity | varchar | 是否领取商品 | 1=是, 0=否, NULL=非盒菜 |
| merge_member | varchar | 是否合并会员支付 | 0=默认, 1=合并会员订单 |
| is_backfill_member_order | varchar | 是否下单后再开通会员订单 | yes, no |

## 关联字段

| 字段名 | 关联表 | 关联方式 | 说明 |
|--------|--------|---------|------|
| point_id | dws_point_wide.id | LEFT JOIN | 获取点位详情，注意快照表需加 dt 最新 |
| user_id | dws_user_wide.user_id | LEFT JOIN | 获取用户画像 |
| commodity_id | dws_commodity.id | LEFT JOIN | 获取商品详情 |
| point_id | smart_cooker_sg.ai_device.point_id | LEFT JOIN | 获取设备信息（weibo_num 微波仓数等） |

## 查询规则

### 必须遵守
- ✅ 查询必须包含 `WHERE dt = ...` 条件（分区键，否则全表扫描）
- ✅ 统计订单数必须 `COUNT(DISTINCT order_no)`（一行一商品，不去重会虚高）
- ✅ **GMV 用 `product_price`**（商品原价），**实付/实收用 `dish_pay_price`**（菜品实付价格），两者均为**元**，直接 SUM
- ✅ 建议带上 `country = 'Singapore'` 区分地区

### 毛利计算规则

用户未指定自营/加盟时，默认按**平台视角**计算所有点位的毛利：

| 视角 | 公式 | 适用范围 | 点位筛选 |
|------|------|---------|---------|
| **平台（默认）** | `SUM(dish_pay_price - CAST(kitchen_costs AS DECIMAL(10,2)))` | 所有点位 | 无需筛选 |
| **加盟商** | `SUM(dish_pay_price - CAST(supply_price AS DECIMAL(10,2)))` | 仅加盟点位 | INNER JOIN `dws_point_wide` 筛选 `investor_type = '加盟'` |
| **自营** | `SUM(dish_pay_price - CAST(kitchen_costs AS DECIMAL(10,2)))` | 仅自营点位 | INNER JOIN `dws_point_wide` 筛选 `investor_type = '自营'` |

> ⚠️ `supply_price` 和 `kitchen_costs` 是 varchar 类型，计算时需 CAST 为 DECIMAL。加盟商毛利必须限制加盟点位，否则自营点位的 supply_price 无业务意义。

### 禁止事项
- ❌ 不带 dt 条件查询（全表扫描，性能极差）
- ❌ `COUNT(*)` 当作订单数（一订单多商品会虚高）
- ❌ 任何金额字段 `/100`（本表所有金额字段单位均为**元**，不需要除以 100）
- ❌ 用 `product_price` 当作实付金额（product_price 是原价，实付应使用 dish_pay_price）
- ❌ 跨天汇总 DISTINCT user_id 当作转化率（应使用 dws_user_bhv 表）

### 已知缺陷
- 缺失外卖渠道(Grab)数据，外卖需查业务库
- 线下用户无 user_id，需用 `order_phone` 做去重，且校验 `length(order_phone) > 5`

### 去重注意
- **统计订单数**：`COUNT(DISTINCT order_no)`
- **统计用户数(App)**：`COUNT(DISTINCT user_id)`
- **统计用户数(线下)**：`COUNT(DISTINCT order_phone)` 且 `length(order_phone) > 5`
- **订单级去重**（如客单价）：先 `GROUP BY order_no` 聚合到订单级，再做统计

---

## Few-shot SQL 示例

> ⚠️ 示例中的 `'{日期}'` 等为占位符，实际查询时必须替换为具体日期值。

### 示例1: 分渠道日销售汇总（最高频）

> 场景：查看每日各渠道的 GMV 和订单数

```sql
SELECT
    dt,
    SUM(CASE WHEN source = 'offline' THEN product_price END) AS '点餐屏GMV',
    COUNT(DISTINCT CASE WHEN source = 'offline' THEN order_no END) AS '点餐屏订单数',
    SUM(CASE WHEN source = 'app' THEN product_price END) AS 'AppGMV',
    COUNT(DISTINCT CASE WHEN source = 'app' THEN order_no END) AS 'App订单数',
    SUM(product_price) AS 'GMV',
    COUNT(DISTINCT order_no) AS '订单数'
FROM smart_cooker_dws.dws_order_wide
WHERE dt >= DATE_SUB('{日期}', INTERVAL 7 DAY)
  AND country = 'Singapore'
GROUP BY dt
ORDER BY dt;
```

### 示例2: 周维度销售聚合

> 场景：按周汇总销售数据，含周日期范围标注

```sql
SELECT
    YEARWEEK(dt, 1) AS week_num,
    MIN(dt) AS week_start,
    MAX(dt) AS week_end,
    SUM(CASE WHEN source = 'offline' THEN product_price END) AS 点餐屏GMV,
    COUNT(DISTINCT CASE WHEN source = 'offline' THEN order_no END) AS 点餐屏订单数,
    SUM(CASE WHEN source = 'app' THEN product_price END) AS AppGMV,
    COUNT(DISTINCT CASE WHEN source = 'app' THEN order_no END) AS App订单数,
    SUM(product_price) AS GMV,
    COUNT(DISTINCT order_no) AS 订单数,
    ROUND(SUM(product_price) / COUNT(DISTINCT order_no), 2) AS 客单价
FROM smart_cooker_dws.dws_order_wide
WHERE dt >= DATE_SUB('{日期}', INTERVAL 30 DAY)
  AND country = 'Singapore'
GROUP BY YEARWEEK(dt, 1)
ORDER BY week_num;
```

### 示例3: 分点位销售排行

> 场景：查看各点位销售额排名，含客单价和单均盒菜数

```sql
SELECT
    point_id,
    point_name,
    COUNT(DISTINCT order_no) AS 订单数,
    ROUND(SUM(product_price), 2) AS 销售额,
    ROUND(SUM(product_price) / COUNT(DISTINCT order_no), 2) AS 客单价,
    ROUND(SUM(CASE WHEN commodity_type = '1' THEN 1 ELSE 0 END) / COUNT(DISTINCT order_no), 2) AS 单均盒菜数
FROM smart_cooker_dws.dws_order_wide
WHERE dt >= DATE_SUB('{日期}', INTERVAL 7 DAY)
  AND country = 'Singapore'
GROUP BY point_id, point_name
ORDER BY 销售额 DESC
LIMIT 20;
```

### 示例4: 分商品类型销售

> 场景：按商品类型（盒菜/饮料/甜品等）统计销量和销售额

```sql
SELECT
    CASE commodity_type
        WHEN '1' THEN '盒菜'
        WHEN '2' THEN '米饭'
        WHEN '3' THEN '调料'
        WHEN '5' THEN '饮料'
        WHEN '6' THEN '甜品'
        ELSE '其他'
    END AS 商品类型,
    COUNT(*) AS 销售数量,  -- 每行一个商品，COUNT(*) = 商品销售件数（非订单数）
    ROUND(SUM(product_price), 2) AS 销售额,
    COUNT(DISTINCT order_no) AS 涉及订单数
FROM smart_cooker_dws.dws_order_wide
WHERE dt >= DATE_SUB('{日期}', INTERVAL 7 DAY)
  AND country = 'Singapore'
GROUP BY commodity_type
ORDER BY 销售额 DESC;
```

### 示例5: 会员 vs 非会员对比

> 场景：对比会员与非会员的订单数、GMV、客单价

```sql
SELECT
    dt,
    is_member AS 会员状态,
    COUNT(DISTINCT order_no) AS 订单数,
    COUNT(DISTINCT user_id) AS 用户数,
    ROUND(SUM(product_price), 2) AS GMV,
    ROUND(SUM(product_price) / COUNT(DISTINCT order_no), 2) AS 客单价
FROM smart_cooker_dws.dws_order_wide
WHERE dt >= DATE_SUB('{日期}', INTERVAL 7 DAY)
  AND country = 'Singapore'
  AND source = 'app'
GROUP BY dt, is_member
ORDER BY dt, is_member;
```

### 示例6: 分时段销售分析

> 场景：按小时分析销售分布，识别高峰时段

```sql
SELECT
    HOUR(create_time) AS 时段,
    COUNT(DISTINCT order_no) AS 订单数,
    ROUND(SUM(product_price), 2) AS 销售额,
    COUNT(DISTINCT CASE WHEN commodity_type = '1' THEN commodity_id END) AS 盒菜品类数
FROM smart_cooker_dws.dws_order_wide
WHERE dt = '{日期}'
  AND country = 'Singapore'
GROUP BY HOUR(create_time)
ORDER BY 时段;
```

### 示例7: 等待时间分布分析

> 场景：统计出餐等待时间分布（剔除极值和重炒订单）

```sql
SELECT
    dt,
    CASE
        WHEN CAST(order_cook_time AS SIGNED) <= 60 THEN '0-1分钟'
        WHEN CAST(order_cook_time AS SIGNED) <= 120 THEN '1-2分钟'
        WHEN CAST(order_cook_time AS SIGNED) <= 180 THEN '2-3分钟'
        WHEN CAST(order_cook_time AS SIGNED) <= 300 THEN '3-5分钟'
        WHEN CAST(order_cook_time AS SIGNED) <= 600 THEN '5-10分钟'
        ELSE '10分钟以上'
    END AS 等待时间段,
    COUNT(DISTINCT order_no) AS 订单数
FROM smart_cooker_dws.dws_order_wide
WHERE dt >= DATE_SUB('{日期}', INTERVAL 7 DAY)
  AND country = 'Singapore'
  AND commodity_type = '1'
  AND is_booked = 'no'
  AND (is_recook IS NULL OR is_recook != 'yes')
  AND CAST(order_cook_time AS SIGNED) <= 7200
  AND machine_type = 'x'
GROUP BY dt,
    CASE
        WHEN CAST(order_cook_time AS SIGNED) <= 60 THEN '0-1分钟'
        WHEN CAST(order_cook_time AS SIGNED) <= 120 THEN '1-2分钟'
        WHEN CAST(order_cook_time AS SIGNED) <= 180 THEN '2-3分钟'
        WHEN CAST(order_cook_time AS SIGNED) <= 300 THEN '3-5分钟'
        WHEN CAST(order_cook_time AS SIGNED) <= 600 THEN '5-10分钟'
        ELSE '10分钟以上'
    END
ORDER BY dt;
```

### 示例8: 微波菜占比

> 场景：统计微波加热菜品的销量占比（仅有微波仓的点位）

```sql
SELECT
    dt,
    SUM(CASE WHEN cooker_type = '2' THEN 1 ELSE 0 END) AS 微波菜数量,
    SUM(CASE WHEN cooker_type = '1' THEN 1 ELSE 0 END) AS 电热菜数量,
    COUNT(*) AS 总菜品数,
    ROUND(SUM(CASE WHEN cooker_type = '2' THEN 1 ELSE 0 END) / COUNT(*) * 100, 2) AS 微波菜占比
FROM smart_cooker_dws.dws_order_wide
WHERE dt >= DATE_SUB('{日期}', INTERVAL 7 DAY)
  AND country = 'Singapore'
  AND commodity_type IN ('1', '2')
GROUP BY dt
ORDER BY dt;
```

### 示例9: 7日用户复购率

> 场景：计算 App 用户 7 日内复购率

```sql
SELECT
    a.dt AS 首购日期,
    COUNT(DISTINCT a.user_id) AS 首购用户数,
    COUNT(DISTINCT b.user_id) AS 复购用户数,
    ROUND(COUNT(DISTINCT b.user_id) / COUNT(DISTINCT a.user_id) * 100, 2) AS 复购率
FROM (
    SELECT dt, user_id
    FROM smart_cooker_dws.dws_order_wide
    WHERE dt >= DATE_SUB('{日期}', INTERVAL 30 DAY)
      AND dt <= DATE_SUB('{日期}', INTERVAL 8 DAY)
      AND country = 'Singapore'
      AND source = 'app'
    GROUP BY dt, user_id
) a
LEFT JOIN (
    SELECT dt, user_id
    FROM smart_cooker_dws.dws_order_wide
    WHERE country = 'Singapore'
      AND source = 'app'
    GROUP BY dt, user_id
) b ON a.user_id = b.user_id
    AND DATEDIFF(b.dt, a.dt) > 0
    AND DATEDIFF(b.dt, a.dt) <= 7
GROUP BY a.dt
ORDER BY a.dt;
```

### 示例10: 预订单数据分析

> 场景：统计预订单占比和 GMV

```sql
SELECT
    dt,
    COUNT(DISTINCT CASE WHEN is_booked = 'yes' THEN order_no END) AS 预订单数,
    COUNT(DISTINCT order_no) AS 总订单数,
    ROUND(COUNT(DISTINCT CASE WHEN is_booked = 'yes' THEN order_no END) / COUNT(DISTINCT order_no) * 100, 2) AS 预订单占比,
    ROUND(SUM(CASE WHEN is_booked = 'yes' THEN product_price ELSE 0 END), 2) AS 预订单GMV
FROM smart_cooker_dws.dws_order_wide
WHERE dt >= DATE_SUB('{日期}', INTERVAL 7 DAY)
  AND country = 'Singapore'
  AND source = 'app'
GROUP BY dt
ORDER BY dt;
```

### 示例11: 饮料/甜品订单占比

> 场景：统计含饮料或甜品订单的占比

```sql
SELECT
    dt,
    COUNT(DISTINCT order_no) AS 总订单数,
    COUNT(DISTINCT CASE WHEN commodity_type = '5' THEN order_no END) AS 含饮料订单数,
    COUNT(DISTINCT CASE WHEN commodity_type = '6' THEN order_no END) AS 含甜品订单数,
    ROUND(COUNT(DISTINCT CASE WHEN commodity_type = '5' THEN order_no END) / COUNT(DISTINCT order_no) * 100, 2) AS 饮料订单占比,
    ROUND(COUNT(DISTINCT CASE WHEN commodity_type = '6' THEN order_no END) / COUNT(DISTINCT order_no) * 100, 2) AS 甜品订单占比
FROM smart_cooker_dws.dws_order_wide
WHERE dt >= DATE_SUB('{日期}', INTERVAL 7 DAY)
  AND country = 'Singapore'
GROUP BY dt
ORDER BY dt;
```

### 示例12: 关联点位宽表 - 按点位类型分析

> 场景：按点位类型（学校/办公/住宅等）汇总销售数据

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

---

## 常用 WHERE 条件速查

| 场景 | WHERE 条件 |
|------|-----------|
| 仅盒菜 | `commodity_type = '1'` |
| 仅饮料 | `commodity_type = '5'` |
| 仅甜品 | `commodity_type = '6'` |
| 饮料+甜品 | `commodity_type IN ('5', '6')` |
| App渠道 | `source = 'app'` |
| 点餐屏 | `source = 'offline'` |
| 会员订单 | `is_member = 'yes'` |
| 全渠道新用户 | `user_tag = 'new'`（跨渠道合并标签） |
| App渠道新用户 | `app_user_tag = 'new'`（按 user_id 区分） |
| 点餐屏渠道新用户 | `offline_user_tag = 'new'`（按 phone 区分） |
| 非预订单 | `is_booked = 'no'` |
| 非重炒 | `is_recook IS NULL OR is_recook != 'yes'` |
| 剔除极值炒制时长 | `CAST(order_cook_time AS SIGNED) <= 7200`（varchar 需 CAST） |
| 微波菜 | `cooker_type = '2'` |
| 新加坡 | `country = 'Singapore'` |
| Chill Spark 点位 | LEFT JOIN `dws_point_wide` 取 `chill_spark_device_id > 0`，且需排除盒菜 `commodity_type != '1'` |

## 常用聚合模式速查

| 指标 | 聚合公式 |
|------|---------|
| 订单数 | `COUNT(DISTINCT order_no)` |
| GMV（原价） | `SUM(product_price)` |
| 实付金额（实收） | `SUM(dish_pay_price)` |
| 客单价（按GMV） | `SUM(product_price) / COUNT(DISTINCT order_no)` |
| 客单价（按实付） | `SUM(dish_pay_price) / COUNT(DISTINCT order_no)` |
| 单均盒菜数 | `SUM(CASE WHEN commodity_type='1' THEN 1 ELSE 0 END) / COUNT(DISTINCT order_no)` |
| App用户数 | `COUNT(DISTINCT user_id)` |
| 线下用户数 | `COUNT(DISTINCT order_phone)` + `length(order_phone) > 5` |
| 微波菜占比 | `SUM(CASE WHEN cooker_type='2' THEN 1 ELSE 0 END) / COUNT(*)` |
| 饮料订单占比 | `COUNT(DISTINCT CASE WHEN commodity_type='5' THEN order_no END) / COUNT(DISTINCT order_no)` |
| 毛利（平台） | `SUM(dish_pay_price - CAST(kitchen_costs AS DECIMAL(10,2)))` |
| 毛利（加盟商） | `SUM(dish_pay_price - CAST(supply_price AS DECIMAL(10,2)))` — 需限制加盟点位 |
| 毛利率（平台） | `SUM(dish_pay_price - CAST(kitchen_costs AS DECIMAL(10,2))) / SUM(dish_pay_price)` |
