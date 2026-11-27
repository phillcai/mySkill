# activity — 活动配置与核销

> 库名：`smart_cooker_sg` | SQL 引用：activity_order_log(17) + activity_config(9) + activity_point(8) + activity_invite_record(7) + activity_user(4) | 使用频率：高
>
> **底层明细数据，未经审计，仅供参考。**

本文档覆盖 5 张表：`activity_config`（活动配置）、`activity_order_log`（活动核销日志）、`activity_point`（活动关联点位）、`activity_user`（活动指定用户）、`activity_invite_record`（邀请活动记录）。

## 表间关系

```
activity_config (活动配置 — 一行=一个活动)
├── activity_order_log (核销日志)      ← ON activity_id = activity_config.id
├── activity_point (活动关联点位)       ← ON activity_id = activity_config.id
├── activity_user (活动指定用户)        ← ON activity_id = activity_config.id
└── activity_invite_record (邀请记录)   ← 通过 activity_invite_config 间接关联
    └── order (订单主表)               ← ON friend_order_no = order.order_no
```

- `activity_config`：活动主表，定义活动类型、时间、折扣、适用点位/商品/用户范围
- `activity_order_log`：核销日志，记录每笔订单参与了哪个活动及优惠金额（**最高频**）
- `activity_point`：活动→点位映射，当 `activity_config.point_type = 1` 时通过本表指定部分点位
- `activity_user`：活动→用户映射，当 `activity_config.join_user = 2` 时通过本表指定用户
- `activity_invite_record`：裂变邀请记录，记录邀请人、被邀请人及被邀请人首单

---

## activity_config 字段

> 活动配置主表 | 一行 = 一个活动

| 字段名 | 类型 | 说明 | 分析用途 |
|--------|------|------|---------|
| id | bigint | PRI，活动ID | 关联 activity_order_log.activity_id |
| status | int | 1:有效，-1:禁用 | 筛选有效活动 |
| create_time | timestamp | 创建时间 | - |
| update_time | timestamp | 更新时间 | - |
| title | varchar(64) | 活动标题 | 活动名称展示 |
| valid_begin_time | timestamp | 活动开始时间 | 时间范围筛选 |
| valid_end_time | timestamp | 活动结束时间 | 时间范围筛选 |
| company_id | int | 商户id | 通常 =1 |
| order_begin_time | varchar(10) | 下单开始时间 00:00 | 时段限制 |
| order_end_time | varchar(10) | 下单结束时间 23:59 | 时段限制 |
| discount | float | 折扣 0-1（0.9=9折） | 折扣计算 |
| max_price | int | 一单最大优惠-分 | 优惠上限 |
| join_user | int | 参与用户范围 | 1:所有 2:指定 3:30天 4:付费会员 |
| max_order_num | int | 单用户最大下单数 | 限次分析 |
| investor_percent | mediumint | 投资商分摊比例 0-100 | 成本分摊 |
| product_type | int | 商品范围 | 1全部 2新品 3品类 4特定商品 |
| point_type | int | 点位范围 | 0:全部 1:部分（查 activity_point） |
| offer_type | int | 优惠类型 | 0:金额优惠 1:折扣 2:免费 3:固定价格 |
| activity_price | int | 优惠金额-分 | 固定金额优惠时使用 |
| product_list | varchar(500) | 品类/商品列表 | 根据 product_type 判断 |
| which_one | int | 哪个商品优惠 | 0:所有 2:第2个商品 |
| pre_commodity_type | int | 必搭菜品 | 0:不限 1盒菜 2:米饭 5饮料 6甜品 |
| activity_frequency | int | 活动频率 | 1:每天 2每周 3每月 4活动期间 |
| send_day | int | 发放特定日期 | 0:不限 1按周 8首次开通 9续费日 |
| commodity_num | int | 活动享受次数（商品级） | 0 不限 |
| special_activity | tinyint | 特殊活动 | 1:flashDeal 2:一主一甜品 |
| channel | int | 渠道 | 0:所有 1:线上 2:线下 |
| order_limit | tinyint | 订单使用限制 | 1:仅1次 -1:重复使用 |
| is_overlay | tinyint | 是否叠加 | 0不叠加 1:可叠加 |
| activity_desc | varchar(1000) | 活动描述 | - |
| activity_max_price | int | 活动最大额度-分 | 用完活动下架 |
| activity_use_price | int | 活动已使用额度-分 | 已消耗预算 |
| platform | varchar(50) | 支持系统 | 1:安卓 2:ios 3点餐屏 |

### 常用活动 ID 枚举

| activity_id | 活动名称 | 说明 |
|-------------|---------|------|
| 12 | 饮料随心配 | 订单中包含饮料随心配活动 |
| 13 | 甜品随心配 | 订单中包含甜品随心配活动 |

> 其他 activity_id 含义需查 `activity_config` 表的 `title` 字段。

---

## activity_order_log 字段

> 活动核销日志 | 一行 = 一笔订单参与一个活动 | **最高频使用表**

| 字段名 | 类型 | 说明 | 分析用途 |
|--------|------|------|---------|
| id | bigint | PRI | - |
| status | int | 0:预创建, 1:已支付, -1:取消 | 筛选已核销 |
| create_time | timestamp | 创建时间 | 时间维度 |
| update_time | timestamp | 更新时间 | - |
| user_id | int | 用户id | 用户维度分析 |
| activity_id | int | 活动id | 关联 activity_config.id |
| order_no | varchar(64) | 订单号 | 关联订单表 |
| activity_price | int | 活动优惠金额-分 | 优惠金额统计 |
| commodity_num | int | 命中商品数 | - |

---

## activity_point 字段

> 活动关联点位 | 一行 = 一个活动在一个点位的配置

| 字段名 | 类型 | 说明 | 分析用途 |
|--------|------|------|---------|
| id | bigint | PRI | - |
| status | int | 状态 | - |
| create_time | timestamp | 创建时间 | - |
| update_time | timestamp | 更新时间 | - |
| point_id | int | 点位id | 关联 point.id |
| activity_id | int | 活动id | 关联 activity_config.id |
| activity_product | varchar(500) | 特殊活动商品列表 | 点位级商品配置 |

---

## activity_user 字段

> 活动指定用户 | 一行 = 一个用户参与一个活动

| 字段名 | 类型 | 说明 | 分析用途 |
|--------|------|------|---------|
| id | bigint | PRI | - |
| status | int | 1:有效，-1:禁用 | - |
| create_time | timestamp | 创建时间 | - |
| update_time | timestamp | 更新时间 | - |
| user_id | int | 用户id | 关联 users.id |
| activity_id | int | 活动id | 关联 activity_config.id |
| expire_time_begin | timestamp | 过期时间-开始 | 用户级有效期 |
| expire_time_end | timestamp | 过期时间-结束 | 用户级有效期 |

---

## activity_invite_record 字段

> 邀请活动记录 | 一行 = 一次成功邀请

| 字段名 | 类型 | 说明 | 分析用途 |
|--------|------|------|---------|
| id | bigint | PRI | - |
| status | int | 1:有效，-1:禁用 | - |
| create_time | timestamp | 创建时间 | 邀请时间 |
| update_time | timestamp | 更新时间 | - |
| user_id | int | 邀请人id | 邀请人维度统计 |
| scores | int | 邀请人获得积分 | 积分发放统计 |
| friend_id | int | 被邀请人id | 被邀请人维度 |
| friend_ticket_id | int | 被邀请人优惠券id | 关联 ticket_user |
| friend_order_time | timestamp | 被邀请人下单时间 | 转化时间 |
| friend_order_no | varchar(64) | 被邀请人订单号 | 关联订单表 |

---

## 核心用途

1. **活动发放与核销率**：`activity_order_log` 按 `activity_id` 分组统计核销订单数和优惠金额
2. **活动覆盖范围**：`activity_point` 统计活动覆盖的点位数
3. **买一送一/随心配分析**：`activity_order_log` 筛选 `activity_id IN (12, 13)` 判断随心配订单
4. **裂变拉新效果**：`activity_invite_record` 统计邀请人数、被邀请人转化率
5. **活动成本分析**：`activity_order_log.activity_price` 汇总活动优惠总额

## 常用关联

| 关联表 | JOIN 键 | 场景 |
|--------|--------|------|
| order | `activity_order_log.order_no = order.order_no` | 获取订单详情 |
| point | `activity_point.point_id = point.id` | 获取点位名称 |
| users | `activity_order_log.user_id = users.id` | 获取用户信息 |
| activity_config | `activity_order_log.activity_id = activity_config.id` | 获取活动名称和配置 |
| ticket_user | `activity_invite_record.friend_ticket_id = ticket_user.id` | 邀请赠券详情 |

---

## Few-shot SQL

### 示例1: 活动发放与核销率（按活动统计）

```sql
WITH activity_stats AS (
    SELECT
        aol.activity_id,
        ac.title AS activity_name,
        ac.offer_type,
        COUNT(DISTINCT CASE WHEN aol.status = 1 THEN aol.order_no END) AS 核销订单数,
        COUNT(DISTINCT CASE WHEN aol.status = 0 THEN aol.order_no END) AS 未核销订单数,
        ROUND(SUM(CASE WHEN aol.status = 1 THEN aol.activity_price ELSE 0 END) / 100, 2) AS 核销优惠金额_SGD
    FROM smart_cooker_sg.activity_order_log aol
    JOIN smart_cooker_sg.activity_config ac ON aol.activity_id = ac.id
    WHERE DATE(aol.create_time) >= '{开始日期}'
      AND DATE(aol.create_time) < '{结束日期}'
    GROUP BY aol.activity_id, ac.title, ac.offer_type
)
SELECT
    activity_id,
    activity_name,
    CASE offer_type
        WHEN 0 THEN '金额优惠'
        WHEN 1 THEN '折扣优惠'
        WHEN 2 THEN '免费'
        WHEN 3 THEN '固定价格'
    END AS 优惠类型,
    核销订单数,
    未核销订单数,
    核销优惠金额_SGD,
    ROUND(核销订单数 / NULLIF(核销订单数 + 未核销订单数, 0) * 100, 2) AS 核销率_pct
FROM activity_stats
ORDER BY 核销订单数 DESC;
```

### 示例2: 买一送一 / 随心配每日使用率

```sql
WITH daily_orders AS (
    SELECT
        DATE(o.create_time) AS dt,
        COUNT(DISTINCT o.order_no) AS 总订单数
    FROM smart_cooker_sg.`order` o
    WHERE o.order_mode = 1
      AND o.status IN (7, 8)
      AND o.company_id = 1
      AND DATE(o.create_time) >= '{开始日期}'
      AND DATE(o.create_time) < '{结束日期}'
    GROUP BY DATE(o.create_time)
),
combo_orders AS (
    SELECT
        DATE(create_time) AS dt,
        COUNT(DISTINCT CASE WHEN activity_id = 12 THEN order_no END) AS 饮料随心配订单数,
        COUNT(DISTINCT CASE WHEN activity_id = 13 THEN order_no END) AS 甜品随心配订单数
    FROM smart_cooker_sg.activity_order_log
    WHERE status = 1
      AND activity_id IN (12, 13)
      AND DATE(create_time) >= '{开始日期}'
      AND DATE(create_time) < '{结束日期}'
    GROUP BY DATE(create_time)
)
SELECT
    d.dt,
    d.总订单数,
    COALESCE(c.饮料随心配订单数, 0) AS 饮料随心配订单数,
    ROUND(COALESCE(c.饮料随心配订单数, 0) / NULLIF(d.总订单数, 0) * 100, 2) AS 饮料随心配使用率_pct,
    COALESCE(c.甜品随心配订单数, 0) AS 甜品随心配订单数,
    ROUND(COALESCE(c.甜品随心配订单数, 0) / NULLIF(d.总订单数, 0) * 100, 2) AS 甜品随心配使用率_pct
FROM daily_orders d
LEFT JOIN combo_orders c ON d.dt = c.dt
ORDER BY d.dt;
```

### 示例3: 裂变邀请统计（邀请人排行 + 被邀请人转化）

```sql
WITH invite_stats AS (
    SELECT
        ir.user_id AS 邀请人id,
        COUNT(DISTINCT ir.friend_id) AS 邀请人数,
        SUM(ir.scores) AS 获得积分,
        COUNT(DISTINCT CASE WHEN ir.friend_order_no IS NOT NULL
                              AND ir.friend_order_no != '' THEN ir.friend_id END) AS 已下单被邀请人数,
        ROUND(SUM(CASE WHEN ir.friend_order_no IS NOT NULL
                        AND ir.friend_order_no != '' THEN 1 ELSE 0 END)
              / NULLIF(COUNT(DISTINCT ir.friend_id), 0) * 100, 2) AS 转化率_pct
    FROM smart_cooker_sg.activity_invite_record ir
    WHERE ir.status = 1
      AND DATE(ir.create_time) >= '{开始日期}'
      AND DATE(ir.create_time) < '{结束日期}'
    GROUP BY ir.user_id
)
SELECT
    邀请人id,
    邀请人数,
    获得积分,
    已下单被邀请人数,
    转化率_pct
FROM invite_stats
ORDER BY 邀请人数 DESC
LIMIT 50;
```

## 查询注意事项

1. 金额字段单位为**分**，展示时 `/100`
2. `activity_order_log.status = 1` 表示已支付核销，`status = 0` 为预创建（未支付）
3. `activity_config.status = 1` 为有效活动，`-1` 为禁用
4. 随心配活动固定 ID：饮料=12，甜品=13；其他活动 ID 需查 `activity_config.title`
5. 当 `activity_config.point_type = 1` 时，需 JOIN `activity_point` 获取适用点位
6. 当 `activity_config.join_user = 2` 时，需 JOIN `activity_user` 获取指定用户
