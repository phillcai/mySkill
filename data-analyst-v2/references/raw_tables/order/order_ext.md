# order_ext 订单扩展表

> 库名：`smart_cooker_sg` | 一行 = 一笔订单的扩展信息（取餐时间、预约信息、session 关联）

## 表基本信息

| 属性 | 值 |
|------|-----|
| 表名 | `smart_cooker_sg.order_ext` |
| 数据粒度 | 一行 = 一笔订单的扩展信息 |
| 主键 | id |
| JOIN 键 | order_no（关联 order.order_no） |
| 核心用途 | 超时赔偿计算、session 转化分析、预约订单判断 |

## 核心字段

| 字段名 | 类型 | 说明 | 枚举值 |
|--------|------|------|--------|
| order_no | varchar(64) | 订单号 | 关联 order.order_no |
| pre_take_time | datetime | 下单时计算出的预计取餐时间 | - |
| end_take_time | datetime | 最后一个包裹的实际出餐时间 | - |
| reparation_price | int | 超时补偿积分 | - |
| is_booked | tinyint | 是否预约订单 | 0=即时订单, 1=预约订单 |
| book_start_time | datetime | 预约开始炒制时间 | 仅预约订单有值 |
| book_end_time | datetime | 预约取餐时间 | 仅预约订单有值 |
| session_id | varchar(64) | 浏览 session ID | 用于关联 session 转化分析 |
| scores | int | 使用积分数 | - |
| member_free | int | 会员免费金额 | - |
| merge_member | int | 是否合并会员订单 | 0=默认, 1=合并会员订单 |
| fee_price | int | 订单支付税费-分 | - |
| platform | int | 下单平台 | 1=安卓, 2=iOS |
| version_code | varchar(32) | 客户端版本号 | - |
| sku_num | int | 下单时盒菜 SKU 数量 | - |
| user_origin | int | 用户来源 | 0=默认, 1=App 临时下单 |
| create_time | datetime | 创建时间 | - |

## 核心用途

### 1. 超时赔偿计算（最常用）

通过 `pre_take_time`（预计取餐时间）和 `end_take_time`（实际出餐时间）的差值判断是否超时。标准阈值为 15 分钟：

```sql
-- 超时判断：实际出餐时间比预计取餐时间晚 15 分钟以上
TIMESTAMPDIFF(SECOND, pre_take_time, end_take_time) >= 60 * 15
```

### 2. Session 转化分析

`session_id` 将订单关联到用户的浏览 session，用于分析 session 到订单的转化率：

```sql
-- 关联订单与 session
INNER JOIN smart_cooker_sg.order_ext b ON a.order_no = b.order_no
-- 使用 b.session_id 进行 session 维度聚合
```

### 3. 预约订单筛选

```sql
-- 筛选预约订单
WHERE is_booked = 1

-- 筛选即时订单
WHERE is_booked = 0 OR is_booked IS NULL
```

## 常用指标

| 指标 | 业务含义 | 计算方式 |
|------|---------|---------|
| 超时赔订单数 | 实际出餐超过预计取餐时间 15 分钟的订单数 | `COUNT(DISTINCT CASE WHEN TIMESTAMPDIFF(SECOND, pre_take_time, end_take_time) >= 60*15 THEN order_no END)` |
| 超时赔订单占比 | 超时赔订单数 / 总订单数 | 超时赔订单数 / `COUNT(DISTINCT order_no)` |
| 转化 session 数 | 产生成交订单的 session 数量 | `COUNT(DISTINCT session_id)` — 需关联 order 筛选已支付订单 |
| 预约订单数 | 预约下单的订单数 | `COUNT(*) WHERE is_booked = 1` |
| 预约订单占比 | 预约订单数 / 总订单数 | 需关联 order 计算 |
| 平均等待时长 | 用户从下单到取餐的平均等待时间 | `AVG(TIMESTAMPDIFF(MINUTE, create_time, end_take_time))` — 需关联 order 取 create_time |

## Few-shot SQL

### 示例1: 超时赔偿订单占比趋势

```sql
SELECT
    DATE(pre_take_time) AS 日期,
    COUNT(DISTINCT order_no) AS 总订单数,
    COUNT(DISTINCT CASE WHEN TIMESTAMPDIFF(SECOND, pre_take_time, end_take_time) >= 60 * 15 THEN order_no END) AS 超时赔订单数,
    COUNT(DISTINCT CASE WHEN TIMESTAMPDIFF(SECOND, pre_take_time, end_take_time) >= 60 * 15 THEN order_no END)
        / COUNT(DISTINCT order_no) AS 超时赔订单占比
FROM smart_cooker_sg.order_ext
WHERE DATE(pre_take_time) >= '{开始日期}'
  AND DATE(pre_take_time) < '{结束日期}'
GROUP BY DATE(pre_take_time)
ORDER BY 日期;
```

### 示例2: Session 维度订单转化分析

```sql
WITH order_sessions AS (
    SELECT b.session_id, DATE(a.create_time) AS dt, a.point_id
    FROM (
        SELECT order_no, create_time, point_id
        FROM smart_cooker_sg.`order`
        WHERE order_mode = 1 AND status IN (7, 8) AND company_id = 1
          AND DATE(create_time) >= '{开始日期}' AND DATE(create_time) < '{结束日期}'
    ) a
    INNER JOIN (
        SELECT order_no, session_id
        FROM smart_cooker_sg.order_ext
        WHERE DATE(create_time) >= '{开始日期}' AND DATE(create_time) < '{结束日期}'
    ) b ON a.order_no = b.order_no
    GROUP BY b.session_id, dt, a.point_id
)
SELECT dt, point_id, COUNT(DISTINCT session_id) AS 转化session数
FROM order_sessions
GROUP BY dt, point_id
ORDER BY dt;
```

### 示例3: 预约订单 vs 即时订单等待时长对比

```sql
WITH orders_with_ext AS (
    SELECT
        a.order_no,
        DATE(a.create_time) AS dt,
        TIMESTAMPDIFF(MINUTE, a.create_time, b.end_take_time) AS 等待时长_分钟,
        CASE WHEN b.is_booked = 1 THEN '预约订单' ELSE '即时订单' END AS 订单类型
    FROM (
        SELECT order_no, create_time, point_id
        FROM smart_cooker_sg.`order`
        WHERE status = 8 AND order_mode = 1
          AND DATE(create_time) >= '{开始日期}' AND DATE(create_time) < '{结束日期}'
    ) a
    INNER JOIN (
        SELECT order_no, end_take_time, is_booked
        FROM smart_cooker_sg.order_ext
        WHERE DATE(create_time) >= '{开始日期}'
    ) b ON a.order_no = b.order_no
)
SELECT
    dt,
    订单类型,
    COUNT(*) AS 订单数,
    ROUND(AVG(等待时长_分钟), 1) AS 平均等待时长_分钟
FROM orders_with_ext
GROUP BY dt, 订单类型
ORDER BY dt, 订单类型;
```

## 查询注意事项

- `order_ext` 通过 `order_no` 与 `order` 表 1:1 关联，一般使用 LEFT JOIN 或 INNER JOIN
- 超时赔偿阈值为 **15 分钟**（900 秒），使用 `TIMESTAMPDIFF(SECOND, pre_take_time, end_take_time) >= 60*15`
- `is_booked` 可能为 NULL（早期数据），筛选即时订单时建议 `is_booked = 0 OR is_booked IS NULL`
- `session_id` 用于关联 session 转化分析，需注意非所有订单都有 session_id
- 金额字段单位为**分**，展示时 `/100`
- 时间筛选推荐使用 `order_ext.create_time` 或 `order_ext.pre_take_time`，与主表 `order.create_time` 保持一致范围
