# order_evaluate_commodity 订单评价商品表

> 库名：`smart_cooker_sg` | 一行 = 一笔订单中对一个商品的评价 | 通过 `order_no` 关联订单主表

## 表基本信息

| 属性 | 值 |
|------|-----|
| 表名 | `smart_cooker_sg.order_evaluate_commodity` |
| 数据粒度 | 一行 = 一笔订单对一个商品的评价 |
| 主键 | id |
| JOIN 键 | order_no（关联 order）、commodity_id（关联 commodity / dws_commodity） |
| 关联表 | order_evaluate_new（订单级评价，非商品级） |

## 核心字段

| 字段名 | 类型 | 说明 | 枚举值 |
|--------|------|------|--------|
| id | bigint | 评价记录ID | PRI |
| order_no | varchar(64) | 订单号 | 关联 order.order_no |
| commodity_id | int | 商品ID | 关联 commodity.id / dws_commodity.id |
| status | int | 评价状态 | 0=有效评价（新版），1=点赞, -1=差评（旧版） |
| create_time | datetime | 创建时间 | - |
| update_time | timestamp | 更新时间 | - |
| food_star | tinyint | 食物星级 | 1-5 |
| price_star | tinyint | 价格星级 | 1-5 |
| recommend_star | tinyint | 推荐星级 | 1-5 |
| content | varchar(2000) | 评价内容 | - |

## 关联表：order_evaluate_new（订单级评价）

> 库名：`smart_cooker_sg` | 一行 = 一笔订单的整体评价 | 与 order_evaluate_commodity 互补

| 字段名 | 类型 | 说明 | 枚举值 |
|--------|------|------|--------|
| id | bigint | 评价记录ID | PRI |
| order_no | varchar(64) | 订单号（唯一） | UNI，关联 order.order_no |
| device_id | int | 设备ID | - |
| point_id | int | 点位ID | 关联 point.id |
| status | int | 评价状态 | 0=有效评价 |
| create_time | datetime | 创建时间 | - |
| update_time | timestamp | 更新时间 | - |
| food_star | tinyint | 食物星级 | 1-5 |
| pickup_star | tinyint | 取餐星级 | 1-5 |
| content | varchar(500) | 评价内容 | - |
| user_id | bigint | 用户ID | 关联 users.id |

**两表区别**：order_evaluate_commodity 是**商品级**评价（有 commodity_id，有 price_star / recommend_star），order_evaluate_new 是**订单级**评价（有 pickup_star、user_id、point_id）。

## 核心用途

### 1. 商品评分聚合

按商品维度统计食物/价格/推荐三维评分：

```sql
SELECT commodity_id,
       AVG(food_star) AS avg_food_star,
       AVG(price_star) AS avg_price_star,
       AVG(recommend_star) AS avg_recommend_star,
       COUNT(*) AS 评价数
FROM smart_cooker_sg.order_evaluate_commodity
WHERE status = 0
  AND DATE(create_time) >= '{开始日期}' AND DATE(create_time) < '{结束日期}'
GROUP BY commodity_id
```

### 2. 差评 & 食品安全监控

food_star <= 3 定义为差评，结合 content 中的关键词识别食品安全问题：

```sql
SELECT *
FROM smart_cooker_sg.order_evaluate_commodity
WHERE status = 0
  AND food_star <= 3
  AND LENGTH(content) > 5
  AND content REGEXP 'raw|uncooked|hard|rotten|spoiled|stale|smell|terrible|not fresh|hair|insect|bug|cockroach'
```

### 3. 评价率计算

基于 order + order_product 计算有评价的商品占比：

```sql
SELECT COUNT(DISTINCT e.order_no) / COUNT(DISTINCT o.order_no) AS 评价率
FROM smart_cooker_sg.`order` o
INNER JOIN smart_cooker_sg.order_product op ON o.order_no = op.order_no
LEFT JOIN smart_cooker_sg.order_evaluate_commodity e ON o.order_no = e.order_no AND e.status = 0
WHERE o.order_mode = 1 AND o.status IN (7, 8)
```

## 常用指标

| 指标 | 业务含义 | 计算方式 |
|------|---------|---------|
| 平均食物评分 | 商品食物星级均值 | `AVG(food_star) WHERE status = 0` |
| 平均价格评分 | 商品价格星级均值 | `AVG(price_star) WHERE status = 0` |
| 平均推荐评分 | 商品推荐星级均值 | `AVG(recommend_star) WHERE status = 0` |
| 评价数 | 有效评价总数 | `COUNT(*) WHERE status = 0` |
| 差评数 | 食物评分 <= 3 的评价 | `COUNT(*) WHERE status = 0 AND food_star <= 3` |
| 差评率 | 差评数 / 总评价数 | `SUM(food_star <= 3) / COUNT(*)` |
| 食品安全问题数 | 差评中含安全关键词的评价 | `SUM(food_star <= 3 AND content REGEXP '...')` |
| 评价率 | 有评价订单数 / 总订单数 | 需 LEFT JOIN order 计算 |

## 常用关联

| 关联表 | JOIN 键 | 场景 |
|--------|--------|------|
| order | `order_no = order_no` | 获取订单信息（用户、渠道、点位、时间） |
| commodity / dws_commodity | `commodity_id = id` | 获取商品名称、品类 |
| point | 通过 order → `point_id = id` | 获取点位名称 |
| order_evaluate_new | `order_no = order_no` | 获取订单级评价（pickup_star） |

## Few-shot SQL

### 示例1: 商品三维评分排行（关联商品名称）

```sql
WITH commodity_ratings AS (
    SELECT commodity_id,
           AVG(food_star) AS avg_food_star,
           AVG(price_star) AS avg_price_star,
           AVG(recommend_star) AS avg_recommend_star,
           COUNT(*) AS 评价数
    FROM smart_cooker_sg.order_evaluate_commodity
    WHERE status = 0
      AND DATE(create_time) >= '{开始日期}' AND DATE(create_time) < '{结束日期}'
    GROUP BY commodity_id
)
SELECT c.name AS 商品名称, c.commodity_type,
       r.评价数,
       ROUND(r.avg_food_star, 2) AS 食物评分,
       ROUND(r.avg_price_star, 2) AS 价格评分,
       ROUND(r.avg_recommend_star, 2) AS 推荐评分
FROM commodity_ratings r
INNER JOIN smart_cooker_dws.dws_commodity c ON r.commodity_id = c.id
WHERE c.commodity_type = 1
ORDER BY r.评价数 DESC
LIMIT 30;
```

### 示例2: 评价明细（含订单/点位/商品信息）

```sql
SELECT DATE(a.create_time) AS 日期,
       a.order_no AS 订单号,
       c.user_id AS 用户id,
       CASE WHEN c.source = 5 THEN '点餐屏' ELSE 'App' END AS 订单渠道,
       d.point_name AS 点位名称,
       b.name AS 商品名称,
       a.food_star AS 食物评分,
       a.price_star AS 价格评分,
       a.recommend_star AS 推荐评分,
       a.content AS 评价内容
FROM (
    SELECT order_no, create_time, commodity_id, food_star, price_star, recommend_star, content
    FROM smart_cooker_sg.order_evaluate_commodity
    WHERE status = 0
      AND DATE(create_time) >= '{开始日期}' AND DATE(create_time) < '{结束日期}'
) a
INNER JOIN smart_cooker_dws.dws_commodity b ON a.commodity_id = b.id
INNER JOIN smart_cooker_sg.`order` c ON a.order_no = c.order_no
INNER JOIN smart_cooker_sg.point d ON c.point_id = d.id
ORDER BY a.create_time DESC;
```

### 示例3: 每日差评率与食品安全问题率

```sql
WITH review_classified AS (
    SELECT DATE(create_time) AS dt,
           food_star,
           CASE WHEN food_star <= 3 AND content REGEXP 'raw|uncooked|hard|rotten|spoiled|stale|smell|terrible|not fresh|hair|insect|bug|cockroach'
                THEN 1 ELSE 0 END AS is_safety_issue,
           CASE WHEN food_star <= 3 THEN 1 ELSE 0 END AS is_bad_review
    FROM smart_cooker_sg.order_evaluate_commodity
    WHERE status = 0
      AND DATE(create_time) >= '{开始日期}' AND DATE(create_time) < '{结束日期}'
)
SELECT dt,
       COUNT(*) AS 总评价数,
       SUM(is_bad_review) AS 差评数,
       ROUND(SUM(is_bad_review) / COUNT(*), 4) AS 差评率,
       SUM(is_safety_issue) AS 食品安全问题数,
       ROUND(SUM(is_safety_issue) / COUNT(*), 4) AS 食品安全问题率
FROM review_classified
GROUP BY dt
ORDER BY dt;
```

## 查询注意事项

- `status = 0` 筛选有效评价（旧版 status 含义：1=点赞, -1=差评；新版 status=0 表示有效）
- order_evaluate_commodity 是**商品级**评价（有 commodity_id），order_evaluate_new 是**订单级**评价（有 pickup_star）
- 文本评价筛选建议加 `LENGTH(content) > 5` 排除占位符
- 常见占位符内容：'NIL', '-', 'NA', '.', 'nil', 'na', 'N/A'——这些不应计入有效文本评价
- `food_star <= 3` 通常定义为差评
- food_star、price_star、recommend_star 是商品评价的三维度评分，几乎所有评价分析都会用到
- 关联商品名称时推荐使用 `dws_commodity`（维表），而非原始 `commodity` 表
