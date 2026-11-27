# ticket — 优惠券

> 库名：`smart_cooker_sg` | SQL 引用：ticket_user(4) + ticket_config(1) | 使用频率：中
>
> **底层明细数据，未经审计，仅供参考。**

本文档覆盖 2 张表：`ticket_config`（优惠券配置）和 `ticket_user`（用户优惠券）。

## 表间关系

```
ticket_config (优惠券配置 — 一行=一种优惠券)
├── ticket_user (用户优惠券)         ← ON ticket_conf_id = ticket_config.id
├── ticket_config_point (优惠券点位)  ← ON ticket_conf_id = ticket_config.id  [低频，见 _index.md]
└── order (订单表)                   ← ticket_user.order_no = order.order_no
```

- `ticket_config`：优惠券模板配置，定义金额/折扣/有效期/发放规则/领取方式
- `ticket_user`：用户持有的优惠券实例，记录发放、使用状态和关联订单

---

## ticket_config 字段

> 优惠券配置主表 | 一行 = 一种优惠券

| 字段名 | 类型 | 说明 | 分析用途 |
|--------|------|------|---------|
| id | bigint | PRI，优惠券配置ID | 关联 ticket_user.ticket_conf_id |
| status | int | 0:有效，1:禁用 | **注意：0=有效，与 activity 相反** |
| create_time | timestamp | 创建时间 | - |
| update_time | timestamp | 更新时间 | - |
| title | varchar(64) | 优惠券标题 | 展示名称 |
| ticket_price | int | 优惠券金额-分 | 面额统计 |
| ticket_type | int | 优惠券类型 | 0:满减 1:无门槛 |
| product_min_price | int | 商品最低金额-分 | 使用门槛 |
| ticket_valid_type | int | 有效类型 | 0:相对日期 1:绝对日期 |
| ticket_valid_day | int | 有效天数 | valid_type=0 时有效 |
| ticket_valid_begin_time | timestamp | 开始有效时间 | - |
| ticket_valid_end_time | timestamp | 最晚有效时间 | valid_type=1 时有效 |
| ticket_use_source | int | 使用场景 | 0:营销 1:异常订单补偿 |
| ticket_issue_user | int | 发行用户范围 | 0:全部 1:部分 2:会员专享 3:非会员 4:新用户 |
| ticket_issue_start | timestamp | 发行开始时间 | - |
| ticket_issue_finish | timestamp | 发行结束时间 | - |
| desc | varchar(300) | 使用描述 | - |
| ticket_code | varchar(32) | 优惠券编码（UNI） | 唯一标识 |
| company_id | int | 商户id | - |
| investor_percent | mediumint | 投资商分摊比例 0-100 | 成本分摊 |
| init_num | int | 初始张数 | 发行总量 |
| send_num | int | 已发张数 | 发放进度 |
| use_type | int | 0:不限 1:和活动互斥 | 叠加规则 |
| discount | float | 折扣 0-1（0.9=9折） | offer_type=1 时使用 |
| offer_type | int | 优惠类型 | 0:金额优惠 1:折扣优惠 |
| which_one | int | 哪个商品优惠 | 0:所有 2:第2个商品 |
| off_max_price | int | 折扣券最大优惠金额-分 | 折扣上限 |
| ticket_way | int | 发行方式 | 1:线上 2:线下 |
| get_method | tinyint | 领取方式 | 1:自动发 2:活动领取 3:固定码 4:动态码 |

---

## ticket_user 字段

> 用户优惠券实例 | 一行 = 一张用户持有的优惠券

| 字段名 | 类型 | 说明 | 分析用途 |
|--------|------|------|---------|
| id | bigint | PRI | - |
| status | int | 0:有效（未使用），1:已使用 | 核销状态判断 |
| create_time | timestamp | 发放时间 | 发放维度统计 |
| update_time | timestamp | 更新时间 | - |
| title | varchar(64) | 优惠券标题 | 展示名称 |
| ticket_price | int | 优惠券金额-分 | 面额 |
| user_id | bigint | 用户id | 用户维度分析 |
| ticket_conf_id | bigint | 优惠券配置id | 关联 ticket_config.id |
| ticket_type | int | 0:满减 1:无门槛 | 类型分析 |
| product_min_price | int | 商品最低金额-分 | 使用门槛 |
| ticket_valid_begin_time | timestamp | 开始有效时间 | - |
| ticket_valid_end_time | timestamp | 最晚有效时间 | 过期分析 |
| desc | varchar(300) | 使用描述 | - |
| order_no | varchar(64) | 使用的订单号 | 关联订单表（status=1 时有值） |
| come_from | varchar(64) | 优惠券来源 | 渠道分析 |
| use_time | timestamp | 使用时间 | 核销时间维度 |
| company_id | int | 商户id | - |
| use_type | int | 0:不限 1:和活动互斥 | 叠加规则 |
| discount | float | 折扣 0-1 | offer_type=1 时 |
| offer_type | int | 0:金额优惠 1:折扣优惠 | 类型判断 |
| which_one | int | 0:所有 2:第2个商品 | - |
| off_max_price | int | 折扣券最大优惠金额-分 | 折扣上限 |
| secret_code | varchar(8) | 兑换码 | 线下码分析 |
| op_name | varchar(64) | 操作人 | 人工发放追踪 |

---

## 核心用途

1. **优惠券发放与核销率**：`ticket_user` 按 `ticket_conf_id` 分组，统计发放数(总行数) vs 已使用数(status=1)
2. **优惠券来源渠道分析**：`ticket_user.come_from` 统计各渠道发放量和核销率
3. **优惠券金额统计**：`ticket_user.ticket_price` 汇总发放/核销优惠总额
4. **过期率分析**：`ticket_user` 中 `status = 0` 且 `ticket_valid_end_time < NOW()` 为已过期未使用
5. **异常补偿券追踪**：`ticket_config.ticket_use_source = 1` 筛选异常订单补偿券

## 常用关联

| 关联表 | JOIN 键 | 场景 |
|--------|--------|------|
| ticket_config | `ticket_user.ticket_conf_id = ticket_config.id` | 获取优惠券配置信息 |
| order | `ticket_user.order_no = order.order_no` | 获取使用优惠券的订单详情 |
| users | `ticket_user.user_id = users.id` | 获取用户信息 |
| ticket_config_point | `ticket_config.id = ticket_config_point.ticket_conf_id` | 获取优惠券适用点位 |

---

## Few-shot SQL

### 示例1: 优惠券发放与核销统计（按优惠券维度）

```sql
WITH ticket_stats AS (
    SELECT
        tu.ticket_conf_id,
        tc.title AS 优惠券名称,
        CASE tc.offer_type WHEN 0 THEN '金额优惠' WHEN 1 THEN '折扣优惠' END AS 优惠类型,
        CASE tc.ticket_use_source WHEN 0 THEN '营销' WHEN 1 THEN '异常补偿' END AS 使用场景,
        ROUND(tc.ticket_price / 100, 2) AS 面额_SGD,
        COUNT(*) AS 发放数,
        SUM(CASE WHEN tu.status = 1 THEN 1 ELSE 0 END) AS 已使用数,
        SUM(CASE WHEN tu.status = 0 AND tu.ticket_valid_end_time < NOW() THEN 1 ELSE 0 END) AS 已过期数,
        ROUND(SUM(CASE WHEN tu.status = 1 THEN tu.ticket_price ELSE 0 END) / 100, 2) AS 核销金额_SGD
    FROM smart_cooker_sg.ticket_user tu
    JOIN smart_cooker_sg.ticket_config tc ON tu.ticket_conf_id = tc.id
    WHERE DATE(tu.create_time) >= '{开始日期}'
      AND DATE(tu.create_time) < '{结束日期}'
    GROUP BY tu.ticket_conf_id, tc.title, tc.offer_type, tc.ticket_use_source, tc.ticket_price
)
SELECT
    ticket_conf_id,
    优惠券名称,
    优惠类型,
    使用场景,
    面额_SGD,
    发放数,
    已使用数,
    已过期数,
    核销金额_SGD,
    ROUND(已使用数 / NULLIF(发放数, 0) * 100, 2) AS 核销率_pct,
    ROUND(已过期数 / NULLIF(发放数, 0) * 100, 2) AS 过期率_pct
FROM ticket_stats
ORDER BY 发放数 DESC;
```

### 示例2: 分渠道（come_from）优惠券使用率

```sql
SELECT
    come_from AS 来源渠道,
    COUNT(*) AS 发放数,
    SUM(CASE WHEN status = 1 THEN 1 ELSE 0 END) AS 已使用数,
    ROUND(SUM(CASE WHEN status = 1 THEN 1 ELSE 0 END) / NULLIF(COUNT(*), 0) * 100, 2) AS 使用率_pct,
    ROUND(SUM(CASE WHEN status = 1 THEN ticket_price ELSE 0 END) / 100, 2) AS 核销金额_SGD,
    ROUND(AVG(CASE WHEN status = 1 THEN ticket_price END) / 100, 2) AS 平均核销面额_SGD
FROM smart_cooker_sg.ticket_user
WHERE DATE(create_time) >= '{开始日期}'
  AND DATE(create_time) < '{结束日期}'
GROUP BY come_from
ORDER BY 发放数 DESC;
```

### 示例3: 每日优惠券发放与核销趋势

```sql
SELECT
    DATE(tu.create_time) AS dt,
    COUNT(*) AS 发放数,
    SUM(CASE WHEN tu.status = 1 THEN 1 ELSE 0 END) AS 核销数,
    ROUND(SUM(CASE WHEN tu.status = 1 THEN 1 ELSE 0 END) / NULLIF(COUNT(*), 0) * 100, 2) AS 核销率_pct,
    ROUND(SUM(tu.ticket_price) / 100, 2) AS 发放总额_SGD,
    ROUND(SUM(CASE WHEN tu.status = 1 THEN tu.ticket_price ELSE 0 END) / 100, 2) AS 核销总额_SGD
FROM smart_cooker_sg.ticket_user tu
WHERE DATE(tu.create_time) >= '{开始日期}'
  AND DATE(tu.create_time) < '{结束日期}'
GROUP BY DATE(tu.create_time)
ORDER BY dt;
```

## 查询注意事项

1. 金额字段单位为**分**，展示时 `/100`
2. **ticket 系列 status 含义与 activity 不同**：
   - `ticket_config.status`：0=有效，1=禁用
   - `ticket_user.status`：0=有效（未使用），1=已使用
3. `ticket_user.order_no` 仅在 `status = 1`（已使用）时有值
4. `ticket_user.use_time` 为优惠券使用时间，`create_time` 为发放时间
5. `come_from` 字段标识优惠券来源渠道，可用于区分自动发放/活动领取/人工发放等
6. 判断过期未使用：`status = 0 AND ticket_valid_end_time < NOW()`
