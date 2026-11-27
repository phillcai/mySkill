# dws_order_evaluate_commodity 菜品评价宽表

## 表基本信息

| 属性 | 值 |
|------|-----|
| 表名 | smart_cooker_dws.dws_order_evaluate_commodity |
| 所属主题域 | 评价 |
| 数据库 | smart_cooker_dws |
| 数据粒度 | 一行 = 一条商品评价记录（一个用户对一个订单中一个商品的评价） |
| 分区键 | 无（按 create_time 过滤） |
| 更新频率 | 实时 |
| 数据范围 | 全量历史评价 |

## 维度字段（WHERE / GROUP BY）

### 基础维度

| 字段名 | 类型 | 业务含义 | 枚举值 | 是否必筛 |
|--------|------|---------|--------|---------|
| id | bigint | 评价记录ID（主键） | - | - |
| order_no | varchar | 订单号 | 关联 order 表 | - |
| commodity_id | int | 商品ID | 关联 commodity 表 | - |
| status | int | 评价状态 | 0=有效评价, 1=点赞(旧), -1=差评(旧) | 建议过滤 |
| create_time | datetime | 评价创建时间 | - | ✅ 必须带时间条件 |
| update_time | datetime | 更新时间 | - | - |

### 时间维度

> 本表无 dt 分区键，时间过滤基于 `create_time`

| 字段名 | 类型 | 业务含义 | 使用说明 |
|--------|------|---------|---------|
| create_time | datetime | 评价创建时间 | `DATE(create_time)` 做日期维度 |

## 度量字段（聚合计算）

### 评分字段

| 字段名 | 类型 | 业务含义 | 取值范围 | 使用说明 |
|--------|------|---------|---------|---------|
| food_star | int | 口味评分 | 1-5 | AVG 聚合；≤3 为差评，≥4 为好评 |
| price_star | int | 性价比评分 | 1-5 | AVG 聚合 |
| recommend_star | int | 推荐评分 | 1-5 | AVG 聚合 |

### 评价内容字段

| 字段名 | 类型 | 业务含义 | 使用说明 |
|--------|------|---------|---------|
| content | text | 评价文本内容 | 可做关键词匹配提取食品安全问题 |

## 关联字段

| 字段名 | 关联表 | 关联方式 | 说明 |
|--------|--------|---------|------|
| order_no | smart_cooker_sg.`order` | INNER JOIN ON order_no | 获取 user_id, point_id, source, create_time(下单时间), status |
| order_no | smart_cooker_sg.order_product | LEFT JOIN ON order_no + commodity_id | 获取 product_price, commodity_expiration_time |
| commodity_id | smart_cooker_sg.commodity | LEFT JOIN ON commodity_id = id | 获取 commodity_name, commodity_type, price |
| point_id (经 order) | dws_point_wide.id | LEFT JOIN | 获取点位名称、类型等，需加 dt 最新快照 |
| user_id (经 order) | smart_cooker_sg.users | LEFT JOIN ON user_id = id | 获取 phone, phone_region |
| point_id (经 order) | sorting_tasks.point_id | LEFT JOIN | 关联补货车辆，分析配送对品质影响 |

### 核心关联模式

> 评价表字段较少，几乎所有分析都需要 JOIN order 表获取维度

```sql
-- 标准关联模式（CTE 先筛后联）：评价 → 订单 → 商品 → 点位
WITH valid_orders AS (
    SELECT order_no, point_id
    FROM smart_cooker_sg.`order`
    WHERE status IN (7, 8) AND order_mode = 1
),
filtered_evals AS (
    SELECT order_no, commodity_id, food_star, price_star, recommend_star, content, create_time
    FROM smart_cooker_dws.dws_order_evaluate_commodity
    WHERE DATE(create_time) >= '{开始日期}'
),
commodity_dim AS (SELECT id, name FROM smart_cooker_sg.commodity),
point_dim AS (SELECT id, point_name FROM smart_cooker_sg.point)
SELECT ...
FROM filtered_evals e
INNER JOIN valid_orders o ON e.order_no = o.order_no
LEFT JOIN commodity_dim c ON e.commodity_id = c.id
LEFT JOIN point_dim p ON o.point_id = p.id
```

### 常用 JOIN 获取的扩展维度

| 来源表 | 获取字段 | 用途 |
|--------|---------|------|
| order | user_id | 评价用户ID |
| order | point_id | 评价关联点位 |
| order | source | 渠道（5=offline, 9=app, 8=grabfood） |
| order | create_time | 下单时间（用于计算评价时效） |
| commodity | name | 商品名称 |
| commodity | commodity_type | 商品类型（1=盒菜, 5=饮料, 6=甜品） |
| point | point_name | 点位名称 |
| order_product | product_price | 商品实付价格 |
| order_product | commodity_expiration_time | 商品保质期到期时间 |
| users | phone | 用户手机号 |
| sorting_tasks | car_number | 配送车辆 |

## 查询规则

### 必须遵守
- ✅ 时间过滤使用 `DATE(create_time)` 或 `DATE(o.create_time)`（下单时间）
- ✅ 关联 order 表时加 `o.status IN (7, 8) AND o.order_mode = 1`（仅完成的正常订单）
- ✅ 评价率计算需用 order 表的订单总数做分母，不能只用评价表
- ✅ 差评定义：`food_star <= 3`；好评定义：`food_star >= 4`

### 禁止事项
- ❌ 不带时间条件查询（无分区键，全表扫描）
- ❌ 只用评价表计算评价率（缺少未评价的订单做分母）
- ❌ 忽略 status 字段直接聚合（需区分有效评价 vs 旧版点赞/差评）
- ❌ 跨天直接 AVG 评分（应先算日均再汇总，避免评价量大的天主导结果）

### status 字段说明

> 存在新旧两套评价机制，需根据分析场景选择

| 值 | 含义 | 适用场景 |
|----|------|---------|
| 0 | 有效星级评价（新机制） | 星级分析用 `status = 0` 或不筛（兼容） |
| 1 | 点赞（旧机制） | 旧版好评统计 |
| -1 | 差评（旧机制） | 旧版差评统计，`SUM(CASE WHEN status=-1 THEN 1 END)` |

### 评价时效窗口

> 用户可在下单后任意时间评价，但分析通常限制在 7 天内

```sql
-- 评价时效筛选：仅保留下单 7 天内的评价
WHERE DATEDIFF(DATE(e.create_time), DATE(o.create_time)) >= 0
  AND DATEDIFF(DATE(e.create_time), DATE(o.create_time)) <= 7
```

### 食品安全关键词检测规则

> 差评内容中匹配以下关键词，标记为食品安全问题

```sql
-- food_star <= 3 且 content 匹配以下关键词
CASE WHEN e.content REGEXP
    'raw|uncooked|blood|pink|hard|rotten|spoiled|stale|cannot eat|smell|terrible|not fresh|smelly|funky|funny|sour|bad taste|weird taste|hair|insect|bug|fly|cockroach|metal|stone|musty'
    THEN '食品安全问题'
    ELSE '其他差评'
END AS issue_type
```

### 静默差评识别规则

> 差评但无实质评价内容（食品安全风险不可控）

```sql
-- food_star <= 3 且 content 为空或无效
CASE WHEN e.food_star <= 3
    AND (e.content IS NULL
         OR TRIM(e.content) = ''
         OR e.content IN ('NIL','-','NA','.','nil','na','N/A','n/a','nA','Na'))
    THEN 1 ELSE 0
END AS is_silent_bad_review
```

### 关联表说明

> 系统中存在两张评价表，覆盖不同维度

| 表名 | 粒度 | 评分维度 | 适用场景 |
|------|------|---------|---------|
| order_evaluate_commodity | 商品级 | food_star, price_star, recommend_star | 菜品质量分析、商品评分排名 |
| order_evaluate_new | 订单级 | food_star, pickup_star | 取餐体验分析、整体满意度 |

### 已知缺陷
- 无 dt 分区键，大范围查询需注意性能（建议控制在 90 天内）
- 旧版点赞/差评机制（status=1/-1）与新版星级评价（status=0）共存，需明确区分
- content 字段为自由文本，需做关键词/正则匹配才能结构化分析
- 评价与下单存在时间差，按评价时间和下单时间分组的结果会不同

## 去重注意
- **统计评价数**：`COUNT(1)` 或 `COUNT(DISTINCT e.id)`
- **统计已评价订单数**：`COUNT(DISTINCT e.order_no)`
- **统计已评价用户数**：`COUNT(DISTINCT o.user_id)`（需 JOIN order）
- **统计已评价商品数**：`COUNT(DISTINCT e.commodity_id)`
- **评价率（订单维度）**：`COUNT(DISTINCT e.order_no) / COUNT(DISTINCT o.order_no)`（分母来自 order 表全量完成订单）

---

## Few-shot SQL 示例

> ⚠️ 示例中的 `'{日期}'` 等为占位符，实际查询时必须替换为具体日期值。

### 示例1: 每日评分趋势（最高频）

> 场景：按天查看口味、性价比、推荐三项评分趋势

```sql
WITH valid_orders AS (
    SELECT order_no
    FROM smart_cooker_sg.`order`
    WHERE status IN (7, 8) AND order_mode = 1
),
filtered_evals AS (
    SELECT order_no, create_time, food_star, price_star, recommend_star
    FROM smart_cooker_dws.dws_order_evaluate_commodity
    WHERE DATE(create_time) >= DATE_SUB('{日期}', INTERVAL 30 DAY)
      AND DATE(create_time) < '{日期}'
)
SELECT
    DATE(e.create_time) AS dt,
    COUNT(1) AS 评价数,
    ROUND(AVG(e.food_star), 2) AS 平均口味评分,
    ROUND(AVG(e.price_star), 2) AS 平均性价比评分,
    ROUND(AVG(e.recommend_star), 2) AS 平均推荐评分,
    SUM(CASE WHEN e.food_star <= 3 THEN 1 ELSE 0 END) AS 差评数,
    ROUND(SUM(CASE WHEN e.food_star <= 3 THEN 1 ELSE 0 END) / COUNT(1) * 100, 2) AS 差评率
FROM filtered_evals e
INNER JOIN valid_orders o ON e.order_no = o.order_no
GROUP BY DATE(e.create_time)
ORDER BY dt;
```

### 示例2: 分商品评分排名

> 场景：查看各商品的综合评分，识别高分/低分菜品

```sql
WITH valid_orders AS (
    SELECT order_no
    FROM smart_cooker_sg.`order`
    WHERE status IN (7, 8) AND order_mode = 1
),
filtered_evals AS (
    SELECT order_no, commodity_id, food_star, price_star, recommend_star
    FROM smart_cooker_dws.dws_order_evaluate_commodity
    WHERE DATE(create_time) >= DATE_SUB('{日期}', INTERVAL 30 DAY)
),
commodity_dim AS (
    SELECT id, name, commodity_type
    FROM smart_cooker_sg.commodity
)
SELECT
    c.id AS commodity_id,
    c.name AS 商品名称,
    CASE c.commodity_type
        WHEN 1 THEN '盒菜' WHEN 5 THEN '饮料' WHEN 6 THEN '甜品' ELSE '其他'
    END AS 商品类型,
    COUNT(1) AS 评价数,
    ROUND(AVG(e.food_star), 2) AS 口味评分,
    ROUND(AVG(e.price_star), 2) AS 性价比评分,
    ROUND(AVG(e.recommend_star), 2) AS 推荐评分,
    ROUND((AVG(e.food_star) + AVG(e.price_star) + AVG(e.recommend_star)) / 3, 2) AS 综合评分,
    ROUND(SUM(CASE WHEN e.food_star <= 3 THEN 1 ELSE 0 END) / COUNT(1) * 100, 2) AS 差评率
FROM filtered_evals e
INNER JOIN valid_orders o ON e.order_no = o.order_no
LEFT JOIN commodity_dim c ON e.commodity_id = c.id
GROUP BY c.id, c.name, c.commodity_type
HAVING COUNT(1) >= 10
ORDER BY 综合评分 DESC;
```

### 示例3: 分点位评价分析

> 场景：查看各点位的评价表现，识别需关注的点位

```sql
WITH valid_orders AS (
    SELECT order_no, point_id
    FROM smart_cooker_sg.`order`
    WHERE status IN (7, 8) AND order_mode = 1
),
filtered_evals AS (
    SELECT order_no, food_star
    FROM smart_cooker_dws.dws_order_evaluate_commodity
    WHERE DATE(create_time) >= DATE_SUB('{日期}', INTERVAL 30 DAY)
),
point_dim AS (
    SELECT id, point_name FROM smart_cooker_sg.point
)
SELECT
    o.point_id,
    p.point_name AS 点位名称,
    COUNT(1) AS 评价数,
    ROUND(AVG(e.food_star), 2) AS 平均口味评分,
    SUM(CASE WHEN e.food_star <= 3 THEN 1 ELSE 0 END) AS 差评数,
    ROUND(SUM(CASE WHEN e.food_star <= 3 THEN 1 ELSE 0 END) / COUNT(1) * 100, 2) AS 差评率
FROM filtered_evals e
INNER JOIN valid_orders o ON e.order_no = o.order_no
LEFT JOIN point_dim p ON o.point_id = p.id
GROUP BY o.point_id, p.point_name
ORDER BY 差评率 DESC;
```

### 示例4: 评价率计算（分渠道）

> 场景：统计各渠道的评价参与率（需 JOIN order 表做分母）

```sql
WITH completed_orders AS (
    SELECT order_no, source, create_time
    FROM smart_cooker_sg.`order`
    WHERE status IN (7, 8) AND order_mode = 1
      AND DATE(create_time) >= DATE_SUB('{日期}', INTERVAL 30 DAY)
      AND DATE(create_time) < '{日期}'
),
eval_orders AS (
    SELECT DISTINCT order_no
    FROM smart_cooker_dws.dws_order_evaluate_commodity
)
SELECT
    DATE(o.create_time) AS 下单日期,
    CASE o.source WHEN '9' THEN 'App' WHEN '5' THEN '点餐屏' ELSE '其他' END AS 渠道,
    COUNT(DISTINCT o.order_no) AS 完成订单数,
    COUNT(DISTINCT e.order_no) AS 已评价订单数,
    ROUND(COUNT(DISTINCT e.order_no) / COUNT(DISTINCT o.order_no) * 100, 2) AS 评价率
FROM completed_orders o
LEFT JOIN eval_orders e ON o.order_no = e.order_no
GROUP BY DATE(o.create_time), o.source
ORDER BY 下单日期, 渠道;
```

### 示例5: 食品安全问题检测

> 场景：从差评中识别食品安全关键词，分类统计

```sql
WITH valid_orders AS (
    SELECT order_no, point_id
    FROM smart_cooker_sg.`order`
    WHERE status IN (7, 8) AND order_mode = 1
),
bad_evals AS (
    SELECT order_no, commodity_id, create_time, food_star, content
    FROM smart_cooker_dws.dws_order_evaluate_commodity
    WHERE food_star <= 3
      AND content IS NOT NULL AND LENGTH(content) > 5
      AND content REGEXP 'raw|uncooked|blood|pink|hard|rotten|spoiled|stale|cannot eat|smell|terrible|not fresh|smelly|funky|funny|sour|bad taste|weird taste|hair|insect|bug|fly|cockroach|metal|stone|musty'
      AND DATE(create_time) >= DATE_SUB('{日期}', INTERVAL 7 DAY)
),
commodity_dim AS (SELECT id, name FROM smart_cooker_sg.commodity),
point_dim AS (SELECT id, point_name FROM smart_cooker_sg.point)
SELECT
    DATE(e.create_time) AS dt,
    c.name AS 商品名称,
    e.food_star AS 口味评分,
    e.content AS 评价内容,
    CASE
        WHEN e.content REGEXP 'raw|uncooked|blood|pink' THEN '未熟/夹生'
        WHEN e.content REGEXP 'rotten|spoiled|stale|not fresh|sour' THEN '变质/不新鲜'
        WHEN e.content REGEXP 'smell|smelly|funky|funny|musty' THEN '异味'
        WHEN e.content REGEXP 'hair|insect|bug|fly|cockroach|metal|stone' THEN '异物'
        WHEN e.content REGEXP 'hard|cannot eat|terrible|bad taste|weird taste' THEN '口感异常'
        ELSE '其他'
    END AS 问题分类,
    p.point_name AS 点位名称
FROM bad_evals e
INNER JOIN valid_orders o ON e.order_no = o.order_no
LEFT JOIN commodity_dim c ON e.commodity_id = c.id
LEFT JOIN point_dim p ON o.point_id = p.id
ORDER BY dt DESC;
```

### 示例6: 差评周报（含静默差评与安全问题）

> 场景：按周统计差评总数、食品安全问题数、静默差评数

```sql
SELECT
    DATE_SUB(DATE(e.create_time), INTERVAL DAYOFWEEK(DATE(e.create_time)) - 2 DAY) AS week_start,
    COUNT(1) AS 差评总数,
    SUM(CASE WHEN e.content REGEXP
        'raw|uncooked|blood|pink|hard|rotten|spoiled|stale|cannot eat|smell|terrible|not fresh|smelly|funky|funny|sour|bad taste|weird taste|hair|insect|bug|fly|cockroach|metal|stone|musty'
        THEN 1 ELSE 0 END) AS 食品安全问题数,
    SUM(CASE WHEN e.content IS NULL
        OR TRIM(e.content) = ''
        OR e.content IN ('NIL','-','NA','.','nil','na','N/A','n/a')
        THEN 1 ELSE 0 END) AS 静默差评数,
    COUNT(1) - SUM(CASE WHEN e.content REGEXP
        'raw|uncooked|blood|pink|hard|rotten|spoiled|stale|cannot eat|smell|terrible|not fresh|smelly|funky|funny|sour|bad taste|weird taste|hair|insect|bug|fly|cockroach|metal|stone|musty'
        THEN 1 ELSE 0 END)
    - SUM(CASE WHEN e.content IS NULL
        OR TRIM(e.content) = ''
        OR e.content IN ('NIL','-','NA','.','nil','na','N/A','n/a')
        THEN 1 ELSE 0 END) AS 其他差评数
FROM (
    SELECT order_no, create_time, food_star, content
    FROM smart_cooker_dws.dws_order_evaluate_commodity
    WHERE food_star <= 3
      AND DATE(create_time) >= DATE_SUB('{日期}', INTERVAL 37 DAY)
) e
INNER JOIN (
    SELECT order_no FROM smart_cooker_sg.`order`
    WHERE status IN (7, 8) AND order_mode = 1
) o ON e.order_no = o.order_no
GROUP BY week_start
ORDER BY week_start;
```

### 示例7: 保质期对评分影响分析

> 场景：分析商品剩余保质期天数与用户评分的关系

```sql
SELECT
    DATEDIFF(DATE(op.commodity_expiration_time), DATE(o.create_time)) AS 剩余保质期天数,
    COUNT(1) AS 评价数,
    ROUND(AVG(e.food_star), 2) AS 平均口味评分,
    ROUND(SUM(CASE WHEN e.food_star <= 3 THEN 1 ELSE 0 END) / COUNT(1) * 100, 2) AS 差评率
FROM (
    SELECT order_no, commodity_id, create_time, food_star
    FROM smart_cooker_dws.dws_order_evaluate_commodity
    WHERE DATE(create_time) >= DATE_SUB('{日期}', INTERVAL 90 DAY)
) e
INNER JOIN (
    SELECT order_no, create_time
    FROM smart_cooker_sg.`order`
    WHERE status IN (7, 8) AND order_mode = 1
) o ON e.order_no = o.order_no
LEFT JOIN (
    SELECT order_no, commodity_id, commodity_expiration_time
    FROM smart_cooker_sg.order_product
) op ON e.order_no = op.order_no AND e.commodity_id = op.commodity_id
WHERE DATEDIFF(DATE(op.commodity_expiration_time), DATE(o.create_time)) >= 0
GROUP BY 剩余保质期天数
ORDER BY 剩余保质期天数;
```

### 示例8: 补货车辆对菜品评分影响

> 场景：关联 sorting_tasks，分析不同配送车辆是否影响菜品评分

```sql
SELECT
    s.car_number AS 车牌号,
    COUNT(DISTINCT e.id) AS 评价数,
    ROUND(AVG(e.food_star), 2) AS 平均口味评分,
    ROUND(AVG(e.price_star), 2) AS 平均性价比评分,
    ROUND(AVG(e.recommend_star), 2) AS 平均推荐评分,
    ROUND(SUM(CASE WHEN e.food_star <= 3 THEN 1 ELSE 0 END) / COUNT(1) * 100, 2) AS 差评率
FROM (
    SELECT order_no, commodity_id, id, create_time, food_star, price_star, recommend_star
    FROM smart_cooker_dws.dws_order_evaluate_commodity
    WHERE DATE(create_time) >= DATE_SUB('{日期}', INTERVAL 30 DAY)
) e
INNER JOIN (
    SELECT order_no, point_id, create_time
    FROM smart_cooker_sg.`order`
    WHERE status IN (7, 8) AND order_mode = 1
) o ON e.order_no = o.order_no
LEFT JOIN (
    SELECT point_id, car_number, sorting_start_time
    FROM smart_cooker_dws.dws_sorting_tasks
    WHERE point_id <> 0
) s ON o.point_id = s.point_id
    AND DATE(o.create_time) BETWEEN DATE(s.sorting_start_time)
        AND DATE_ADD(DATE(s.sorting_start_time), INTERVAL 2 DAY)
GROUP BY s.car_number
ORDER BY 评价数 DESC;
```

### 示例9: 分商品类型评价趋势（饮料/甜品/盒菜）

> 场景：对比不同商品类型的评分走势

```sql
SELECT
    DATE(e.create_time) AS dt,
    CASE c.commodity_type
        WHEN 1 THEN '盒菜'
        WHEN 5 THEN '饮料'
        WHEN 6 THEN '甜品'
    END AS 商品类型,
    COUNT(1) AS 评价数,
    ROUND(AVG(e.food_star), 2) AS 口味评分,
    ROUND(AVG(e.price_star), 2) AS 性价比评分,
    ROUND(AVG(e.recommend_star), 2) AS 推荐评分
FROM (
    SELECT order_no, commodity_id, create_time, food_star, price_star, recommend_star
    FROM smart_cooker_dws.dws_order_evaluate_commodity
    WHERE DATE(create_time) >= DATE_SUB('{日期}', INTERVAL 30 DAY)
) e
INNER JOIN (
    SELECT order_no FROM smart_cooker_sg.`order`
    WHERE status IN (7, 8) AND order_mode = 1
) o ON e.order_no = o.order_no
INNER JOIN (
    SELECT id, commodity_type FROM smart_cooker_sg.commodity
    WHERE commodity_type IN (1, 5, 6)
) c ON e.commodity_id = c.id
GROUP BY DATE(e.create_time), c.commodity_type
ORDER BY DATE(e.create_time), c.commodity_type;
```

### 示例10: 评价内容明细（含用户手机号）

> 场景：导出评价明细供运营人员回访

```sql
SELECT
    DATE(e.create_time) AS 评价日期,
    e.order_no AS 订单号,
    u.phone AS 手机号,
    c.name AS 商品名称,
    p.point_name AS 点位名称,
    e.food_star AS 口味评分,
    e.price_star AS 性价比评分,
    e.recommend_star AS 推荐评分,
    e.content AS 评价内容,
    CASE o.source
        WHEN '9' THEN 'App'
        WHEN '5' THEN '点餐屏'
        ELSE '其他'
    END AS 渠道
FROM (
    SELECT order_no, commodity_id, create_time, food_star, price_star, recommend_star, content
    FROM smart_cooker_dws.dws_order_evaluate_commodity
    WHERE food_star <= 3
      AND DATE(create_time) >= DATE_SUB('{日期}', INTERVAL 7 DAY)
) e
INNER JOIN (
    SELECT order_no, user_id, point_id, source
    FROM smart_cooker_sg.`order`
    WHERE status IN (7, 8) AND order_mode = 1
) o ON e.order_no = o.order_no
LEFT JOIN (SELECT id, name FROM smart_cooker_sg.commodity) c ON e.commodity_id = c.id
LEFT JOIN (SELECT id, point_name FROM smart_cooker_sg.point) p ON o.point_id = p.id
LEFT JOIN (SELECT id, phone FROM smart_cooker_sg.users) u ON o.user_id = u.id
ORDER BY e.create_time DESC;
```

---

## 常用 WHERE 条件速查

| 场景 | WHERE 条件 |
|------|-----------|
| 有效完成订单 | `o.status IN (7, 8) AND o.order_mode = 1` |
| 差评 | `e.food_star <= 3` |
| 好评 | `e.food_star >= 4` |
| 有内容评价 | `e.content IS NOT NULL AND LENGTH(e.content) > 5` |
| 静默差评（无内容） | `e.food_star <= 3 AND (e.content IS NULL OR TRIM(e.content) = '' OR e.content IN ('NIL','-','NA','.'))` |
| 食品安全关键词 | `e.content REGEXP 'raw\|uncooked\|blood\|pink\|rotten\|spoiled\|...'` |
| 7天内评价 | `DATEDIFF(DATE(e.create_time), DATE(o.create_time)) BETWEEN 0 AND 7` |
| 仅盒菜评价 | `c.commodity_type = 1` |
| 仅饮料评价 | `c.commodity_type = 5` |
| 仅甜品评价 | `c.commodity_type = 6` |
| App渠道 | `o.source = '9'` |
| 点餐屏渠道 | `o.source = '5'` |
| 旧版差评 | `e.status = -1` |
| 旧版点赞 | `e.status = 1` |
| 最近7天 | `DATE(e.create_time) >= DATE_SUB('{日期}', INTERVAL 7 DAY)` |
| 最近30天 | `DATE(e.create_time) >= DATE_SUB('{日期}', INTERVAL 30 DAY)` |

## 常用聚合模式速查

| 指标 | 聚合公式 |
|------|---------|
| 评价数 | `COUNT(1)` |
| 已评价订单数 | `COUNT(DISTINCT e.order_no)` |
| 已评价用户数 | `COUNT(DISTINCT o.user_id)`（需 JOIN order） |
| 已评价商品数 | `COUNT(DISTINCT e.commodity_id)` |
| 平均口味评分 | `AVG(e.food_star)` |
| 平均性价比评分 | `AVG(e.price_star)` |
| 平均推荐评分 | `AVG(e.recommend_star)` |
| 综合评分 | `(AVG(food_star) + AVG(price_star) + AVG(recommend_star)) / 3` |
| 差评数 | `SUM(CASE WHEN e.food_star <= 3 THEN 1 ELSE 0 END)` |
| 差评率 | `SUM(CASE WHEN food_star <= 3 THEN 1 ELSE 0 END) / COUNT(1)` |
| 评价率（订单维度） | `COUNT(DISTINCT e.order_no) / COUNT(DISTINCT o.order_no)` （分母用 order 全量） |
| 旧版差评占比 | `SUM(CASE WHEN e.status = -1 THEN 1 ELSE 0 END) / COUNT(1)` |
