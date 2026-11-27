# dws_user_bhv 用户行为漏斗表

## 表基本信息

| 属性 | 值 |
|------|-----|
| 表名 | smart_cooker_dws.dws_user_bhv |
| 所属主题域 | 用户行为 |
| 数据库 | smart_cooker_dws |
| 数据粒度 | 一行 = 一个用户一天的行为汇总 |
| 分区键 | dt (日期) |
| 更新频率 | T+1 |
| 数据范围 | 全量历史 |
| 核心用途 | 转化率、DAU、用户漏斗分析的**唯一正确数据源** |

## 维度字段（WHERE / GROUP BY）

### 基础维度

| 字段名 | 类型 | 业务含义 | 枚举值 | 是否必筛 |
|--------|------|---------|--------|---------|
| dt | date | 日期（分区键） | DATE | ✅ 必须 |
| point_id | varchar | 点位ID | 关联 dws_point_wide.id | - |
| point_name | varchar | 点位名称 | - | - |
| source | varchar | 渠道 | app=App端, offline=点餐屏 | - |
| country | varchar | 地区 | Singapore, USA | 建议带上 |

### 用户属性维度

| 字段名 | 类型 | 业务含义 | 枚举值 |
|--------|------|---------|--------|
| user_type | varchar | 新老用户 | new, old |
| is_member | varchar | 是否会员 | yes, no |
| os | varchar | 操作系统 | 1=iOS, 2=Android, 3=Offline |
| app_version | varchar | App版本 | - |
| has_offline_order | varchar | 是否有线下订单 | yes, no |
| app_active | varchar | 是否App活跃 | yes, no |
| register_source | varchar | 注册来源 | - |

## 漏斗度量字段（核心）

> 每个字段存储的是用户ID，通过 `COUNT(DISTINCT xxx)` 统计人数。

| 字段名 | 类型 | 业务含义 | 漏斗层级 |
|--------|------|---------|---------|
| activity_uid | varchar | 活跃用户ID | 第1层：启动App/访问点餐屏 |
| menu_uid | varchar | 菜单曝光用户ID | 第2层：浏览了菜单页 |
| add_cart_uid | varchar | 加购用户ID | 第3层：加入购物车 |
| order_expose_uid | varchar | 订单确认页用户ID | 第4层：到达订单确认页 |
| order_sucess_uid | varchar | 提单成功用户ID | 第5层：提交订单成功 |
| pay_sucess_uid | varchar | 支付成功用户ID | 第6层：完成支付 |

### 漏斗路径

```
activity_uid → menu_uid → add_cart_uid → order_expose_uid → order_sucess_uid → pay_sucess_uid
  (活跃)       (看菜单)    (加购)         (确认页)           (提单)             (支付)
```

### 转化率公式

| 转化率 | 公式 |
|--------|------|
| 整体转化率 | `COUNT(DISTINCT pay_sucess_uid) / COUNT(DISTINCT activity_uid)` |
| 菜单→支付 | `COUNT(DISTINCT pay_sucess_uid) / COUNT(DISTINCT menu_uid)` |
| 加购率 | `COUNT(DISTINCT add_cart_uid) / COUNT(DISTINCT menu_uid)` |
| 提单率 | `COUNT(DISTINCT order_sucess_uid) / COUNT(DISTINCT order_expose_uid)` |
| 支付率 | `COUNT(DISTINCT pay_sucess_uid) / COUNT(DISTINCT order_sucess_uid)` |

## 查询规则

### 必须遵守
- ✅ **转化率必须用此表**，不能用 dws_order_wide
- ✅ **必须按日维度计算转化率**，先算每日，再取平均
- ✅ 查询必须带 `dt` 条件
- ✅ 统计**绝对人数**时加 `length(xxx_uid) > 4` 排除空值/无效ID（如"支付了多少人"）
- ℹ️ 计算**转化率**时分子分母均含无效ID，影响可抵消，可不加（few-shot 示例采用此策略）

### 禁止事项
- ❌ 跨天汇总直接算转化率（同一用户多天活跃只算1次 activity_uid，但可能支付多次，导致转化率虚高甚至 >100%）
- ❌ 用 dws_order_wide 算转化率（ORDER表只有下单用户，没有活跃未下单用户）

### 正确的平均转化率算法
```
先按天算每日转化率 → 再 AVG() 取平均
❌ 错误：7天汇总 COUNT(DISTINCT pay) / COUNT(DISTINCT activity)
✅ 正确：AVG(每日转化率)
```

---

## Few-shot SQL 示例

> ⚠️ 示例中的 `'{日期}'` 等为占位符，实际查询时必须替换为具体日期值。

### 示例1: 每日转化漏斗（最高频）

> 场景：查看每日各层级用户数和整体转化率

```sql
SELECT
    dt,
    COUNT(DISTINCT activity_uid) AS DAU,
    COUNT(DISTINCT menu_uid) AS 菜单曝光,
    COUNT(DISTINCT add_cart_uid) AS 加购,
    COUNT(DISTINCT order_expose_uid) AS 确认页,
    COUNT(DISTINCT order_sucess_uid) AS 提单,
    COUNT(DISTINCT pay_sucess_uid) AS 支付,
    ROUND(COUNT(DISTINCT pay_sucess_uid) / NULLIF(COUNT(DISTINCT activity_uid), 0) * 100, 2) AS 整体转化率
FROM smart_cooker_dws.dws_user_bhv
WHERE dt >= DATE_SUB('{日期}', INTERVAL 7 DAY)
  AND country = 'Singapore'
  AND source = 'app'
GROUP BY dt
ORDER BY dt;
```

### 示例2: 7天平均转化率（正确写法）

> 场景：计算最近 7 天的平均转化率

```sql
SELECT
    ROUND(AVG(daily_rate), 2) AS 平均转化率
FROM (
    SELECT
        dt,
        ROUND(COUNT(DISTINCT pay_sucess_uid) / NULLIF(COUNT(DISTINCT activity_uid), 0) * 100, 2) AS daily_rate
    FROM smart_cooker_dws.dws_user_bhv
    WHERE dt >= DATE_SUB('{日期}', INTERVAL 7 DAY)
      AND country = 'Singapore'
      AND source = 'app'
    GROUP BY dt
) daily;
```

### 示例3: 分渠道转化率对比

> 场景：App vs 点餐屏的转化率对比

```sql
SELECT
    dt,
    source AS 渠道,
    COUNT(DISTINCT activity_uid) AS DAU,
    COUNT(DISTINCT pay_sucess_uid) AS 支付用户,
    ROUND(COUNT(DISTINCT pay_sucess_uid) / NULLIF(COUNT(DISTINCT activity_uid), 0) * 100, 2) AS 转化率
FROM smart_cooker_dws.dws_user_bhv
WHERE dt >= DATE_SUB('{日期}', INTERVAL 7 DAY)
  AND country = 'Singapore'
GROUP BY dt, source
ORDER BY dt, source;
```

### 示例4: 会员 vs 非会员转化率

> 场景：按会员状态拆解转化率

```sql
SELECT
    dt,
    is_member AS 会员状态,
    COUNT(DISTINCT activity_uid) AS DAU,
    COUNT(DISTINCT pay_sucess_uid) AS 支付用户,
    ROUND(COUNT(DISTINCT pay_sucess_uid) / NULLIF(COUNT(DISTINCT activity_uid), 0) * 100, 2) AS 转化率
FROM smart_cooker_dws.dws_user_bhv
WHERE dt >= DATE_SUB('{日期}', INTERVAL 7 DAY)
  AND country = 'Singapore'
  AND source = 'app'
GROUP BY dt, is_member
ORDER BY dt;
```

### 示例5: 分步漏斗（逐层流失分析）

> 场景：分析漏斗每层的流失点

```sql
SELECT
    dt,
    ROUND(COUNT(DISTINCT menu_uid) / NULLIF(COUNT(DISTINCT activity_uid), 0) * 100, 2) AS '活跃→菜单',
    ROUND(COUNT(DISTINCT add_cart_uid) / NULLIF(COUNT(DISTINCT menu_uid), 0) * 100, 2) AS '菜单→加购',
    ROUND(COUNT(DISTINCT order_expose_uid) / NULLIF(COUNT(DISTINCT add_cart_uid), 0) * 100, 2) AS '加购→确认',
    ROUND(COUNT(DISTINCT order_sucess_uid) / NULLIF(COUNT(DISTINCT order_expose_uid), 0) * 100, 2) AS '确认→提单',
    ROUND(COUNT(DISTINCT pay_sucess_uid) / NULLIF(COUNT(DISTINCT order_sucess_uid), 0) * 100, 2) AS '提单→支付'
FROM smart_cooker_dws.dws_user_bhv
WHERE dt = DATE_SUB('{日期}', INTERVAL 1 DAY)
  AND country = 'Singapore'
  AND source = 'app'
GROUP BY dt;
```

### 示例6: 关联点位表 — 分点位类型转化率

> 场景：按点位类型比较转化率

```sql
WITH filtered_users AS (
    SELECT point_id, activity_uid, pay_sucess_uid
    FROM smart_cooker_dws.dws_user_bhv
    WHERE dt >= DATE_SUB('{日期}', INTERVAL 7 DAY)
      AND country = 'Singapore'
      AND source = 'app'
),
target_points AS (
    SELECT id, point_type_name
    FROM smart_cooker_dws.dws_point_wide
    WHERE dt = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
      AND is_monitor = 1
)
SELECT
    p.point_type_name AS 点位类型,
    COUNT(DISTINCT u.activity_uid) AS DAU,
    COUNT(DISTINCT u.pay_sucess_uid) AS 支付用户,
    ROUND(COUNT(DISTINCT u.pay_sucess_uid) / NULLIF(COUNT(DISTINCT u.activity_uid), 0) * 100, 2) AS 转化率
FROM filtered_users u
INNER JOIN target_points p ON u.point_id = p.id
GROUP BY p.point_type_name
ORDER BY 转化率 DESC;
```

### 示例7: 新老用户转化率对比

> 场景：新用户 vs 老用户的转化率差异

```sql
SELECT
    dt,
    user_type AS 用户类型,
    COUNT(DISTINCT activity_uid) AS DAU,
    COUNT(DISTINCT pay_sucess_uid) AS 支付用户,
    ROUND(COUNT(DISTINCT pay_sucess_uid) / NULLIF(COUNT(DISTINCT activity_uid), 0) * 100, 2) AS 转化率
FROM smart_cooker_dws.dws_user_bhv
WHERE dt >= DATE_SUB('{日期}', INTERVAL 7 DAY)
  AND country = 'Singapore'
  AND source = 'app'
GROUP BY dt, user_type
ORDER BY dt;
```

### 示例8: 7日App留存率

> 场景：计算 App 用户 7 日留存

```sql
SELECT
    a.dt AS 基准日期,
    COUNT(DISTINCT a.activity_uid) AS 基准用户数,
    COUNT(DISTINCT b.activity_uid) AS 留存用户数,
    ROUND(COUNT(DISTINCT b.activity_uid) / NULLIF(COUNT(DISTINCT a.activity_uid), 0) * 100, 2) AS 留存率
FROM (
    SELECT dt, activity_uid
    FROM smart_cooker_dws.dws_user_bhv
    WHERE source = 'app' AND country = 'Singapore'
      AND dt >= DATE_SUB('{日期}', INTERVAL 30 DAY)
      AND dt <= DATE_SUB('{日期}', INTERVAL 8 DAY)
) a
LEFT JOIN (
    SELECT dt, activity_uid
    FROM smart_cooker_dws.dws_user_bhv
    WHERE source = 'app' AND country = 'Singapore'
) b ON a.activity_uid = b.activity_uid
    AND DATEDIFF(b.dt, a.dt) BETWEEN 1 AND 7
GROUP BY a.dt
ORDER BY a.dt;
```

---

## 常用 WHERE 条件速查

| 场景 | WHERE 条件 |
|------|-----------|
| App渠道 | `source = 'app'` |
| 点餐屏 | `source = 'offline'` |
| 新加坡 | `country = 'Singapore'` |
| 会员 | `is_member = 'yes'` |
| 新用户 | `user_type = 'new'` |
| 有效支付用户 | `length(pay_sucess_uid) > 4` |
| 有效活跃用户 | `length(activity_uid) > 4` |

## 常用聚合模式速查

| 指标 | 公式 |
|------|------|
| DAU | `COUNT(DISTINCT activity_uid)` |
| 支付用户数 | `COUNT(DISTINCT pay_sucess_uid)` |
| 整体转化率 | `COUNT(DISTINCT pay_sucess_uid) / NULLIF(COUNT(DISTINCT activity_uid), 0)` |
| 加购率 | `COUNT(DISTINCT add_cart_uid) / NULLIF(COUNT(DISTINCT menu_uid), 0)` |
| 支付率 | `COUNT(DISTINCT pay_sucess_uid) / NULLIF(COUNT(DISTINCT order_sucess_uid), 0)` |
| N天平均转化率 | 先按天 GROUP BY dt 算日转化率，再 `AVG(daily_rate)` |
