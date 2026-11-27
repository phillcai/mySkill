# dws_user_wide 用户宽表

## 表基本信息

| 属性 | 值 |
|------|-----|
| 表名 | smart_cooker_dws.dws_user_wide |
| 所属主题域 | 用户画像 |
| 数据库 | smart_cooker_dws |
| 数据粒度 | 一行 = 一个用户（每日全量快照） |
| 分区键 | dt (日期) |
| 更新频率 | T+1 |
| 数据范围 | 全量注册用户 |
| 核心用途 | 用户属性维度表，提供用户注册、会员、消费、积分等画像数据 |

## 维度字段（WHERE / GROUP BY）

### 用户身份

| 字段名 | 类型 | 业务含义 | 枚举值 | 是否必筛 |
|--------|------|---------|--------|---------|
| dt | date | 快照日期 | DATE | ✅ 必须指定单日 |
| user_id | varchar | 用户ID | - | - |
| phone | varchar | 手机号 | - | - |
| phone_region | varchar | 手机区号 | 如 65 (新加坡) | - |
| country | varchar | 地区 | Singapore, USA | 建议带上 |
| nickname | varchar | 用户昵称 | - | - |

### 会员信息

| 字段名 | 类型 | 业务含义 | 枚举值 |
|--------|------|---------|--------|
| is_member | varchar | 是否会员 | '0'=否, '1'=是（⚠️ dws_order_wide/dws_user_bhv 中同名字段值为 'yes'/'no'，跨表不可直接比较） |
| member_begin_dt | datetime | 当前会员开始日期 | - |
| member_first_begin_dt | datetime | 首次成为会员日期 | - |
| memeber_subscription_status | varchar | 会员订阅状态 | - |
| memeber_order_days | int | 会员已订阅天数 | - |
| if_used_free_order | varchar | 是否用过会员免费首单 | 0=否, 1=是 |

### 注册信息

| 字段名 | 类型 | 业务含义 | 枚举值 |
|--------|------|---------|--------|
| app_register_dt | datetime | App注册时间 | - |
| app_register_days | int | 注册至今天数 | - |
| register_source | varchar | 注册来源 | app=App直接, invite=邀请, terminal_before_app=先线下后App, terminal=仅线下 |
| invite_code | varchar | 邀请码 | - |
| version_code | varchar | 最后使用App版本 | - |

### 联系信息

| 字段名 | 类型 | 业务含义 | 枚举值 |
|--------|------|---------|--------|
| email | varchar | 邮箱 | length > 3 判断是否填写 |
| email_rule | varchar | 邮件通知偏好 | 1=订单通知, 2=营销, 1,2=都开启 |

## 度量字段

### 消费统计

| 字段名 | 类型 | 业务含义 | 使用说明 |
|--------|------|---------|---------|
| total_order_cnt | int | 累计订单数 | 历史总计 |
| this_week_order_cnt | int | 本周订单数 | - |
| this_month_order_cnt | int | 本月订单数 | - |
| first_order_dt | datetime | 首次下单时间 | - |
| last_order_days | int | 距上次下单天数 | 越大越久未下单 |
| scores | int | 当前积分余额 | - |

### 活跃度

| 字段名 | 类型 | 业务含义 | 使用说明 |
|--------|------|---------|---------|
| last_app_days | int | 距上次打开App天数 | 越大越不活跃 |
| last_lunch_order_days | int | 距上次午餐下单天数 | - |
| last_dinner_order_days | int | 距上次晚餐下单天数 | - |
| last_night_order_days | int | 距上次夜宵下单天数 | - |
| last_lunch_app_days | int | 距上次午餐时段打开App天数 | - |
| last_dinner_app_days | int | 距上次晚餐时段打开App天数 | - |
| last_night_app_days | int | 距上次夜宵时段打开App天数 | - |

### 点位关联

| 字段名 | 类型 | 业务含义 | 使用说明 |
|--------|------|---------|---------|
| first_point_id | varchar | 首次下单点位ID | 关联 dws_point_wide |
| last_point_id | varchar | 最近下单点位ID | 关联 dws_point_wide |

## 关联字段

| 字段名 | 关联表 | 关联方式 | 说明 |
|--------|--------|---------|------|
| user_id | dws_order_wide.user_id | LEFT JOIN | App渠道用户匹配 |
| phone | dws_order_wide.order_phone | LEFT JOIN | 线下渠道，格式: `CONCAT(phone_region, '-', phone) = order_phone` |
| first_point_id / last_point_id | dws_point_wide.id | LEFT JOIN | 获取点位名称 |

## 查询规则

### 必须遵守
- ✅ 每个 dt 是**全量用户快照**（一个 dt = 一个分区），无特殊情况默认只查最新分区
- ✅ 查最新状态用 `WHERE dt = DATE_SUB(CURDATE(), INTERVAL 1 DAY)`（⚠️ 禁止用 `dt IN/= (SELECT MAX(dt) ...)`，ADB 自引用子查询结果不完整）
- ✅ `is_member` 在此表中是 `0/1`（数字），不是 `yes/no`

### 禁止事项
- ❌ JOIN 多个 dt（每个 dt 都是全量快照，会导致用户重复）
- ❌ 用此表的 is_member 分析历史订单的会员归属（应直接用 dws_order_wide.is_member）
- ❌ 不筛选 dt 查全表（快照 * 天数 = 数据爆炸）

---

## Few-shot SQL 示例

> ⚠️ 示例中的 `'{日期}'` 等为占位符，实际查询时必须替换为具体日期值。

### 示例1: 当前会员数与渗透率

> 场景：统计最新的会员用户数和占比

```sql
SELECT
    COUNT(DISTINCT user_id) AS 总用户数,
    COUNT(DISTINCT CASE WHEN is_member = 1 THEN user_id END) AS 会员数,
    ROUND(COUNT(DISTINCT CASE WHEN is_member = 1 THEN user_id END) / COUNT(DISTINCT user_id) * 100, 2) AS 会员渗透率
FROM smart_cooker_dws.dws_user_wide
WHERE dt = DATE_SUB('{日期}', INTERVAL 1 DAY)
  AND country = 'Singapore';
```

### 示例2: 每日App注册用户数

> 场景：按注册日期统计新增用户趋势

```sql
SELECT
    DATE(app_register_dt) AS 注册日期,
    COUNT(DISTINCT user_id) AS 注册用户数
FROM smart_cooker_dws.dws_user_wide
WHERE dt = DATE_SUB('{日期}', INTERVAL 1 DAY)
  AND country = 'Singapore'
  AND DATE(app_register_dt) >= DATE_SUB('{日期}', INTERVAL 30 DAY)
GROUP BY DATE(app_register_dt)
ORDER BY 注册日期;
```

### 示例3: 按注册来源分布

> 场景：分析用户注册渠道占比

```sql
SELECT
    register_source AS 注册来源,
    COUNT(DISTINCT user_id) AS 用户数
FROM smart_cooker_dws.dws_user_wide
WHERE dt = DATE_SUB('{日期}', INTERVAL 1 DAY)
  AND country = 'Singapore'
GROUP BY register_source
ORDER BY 用户数 DESC;
```

### 示例4: 会员免费首单使用率

> 场景：统计会员用户中使用过免费首单权益的比例

```sql
SELECT
    COUNT(DISTINCT CASE WHEN if_used_free_order = '1' THEN user_id END) AS 已使用首单,
    COUNT(DISTINCT user_id) AS 会员总数,
    ROUND(COUNT(DISTINCT CASE WHEN if_used_free_order = '1' THEN user_id END) / COUNT(DISTINCT user_id) * 100, 2) AS 使用率
FROM smart_cooker_dws.dws_user_wide
WHERE dt = DATE_SUB('{日期}', INTERVAL 1 DAY)
  AND country = 'Singapore'
  AND is_member = 1;
```

### 示例5: 积分分布

> 场景：查看用户积分余额分布

```sql
SELECT
    CASE
        WHEN scores <= 0 THEN '0'
        WHEN scores <= 50 THEN '1-50'
        WHEN scores <= 100 THEN '51-100'
        WHEN scores <= 200 THEN '101-200'
        WHEN scores <= 500 THEN '201-500'
        ELSE '500+'
    END AS 积分区间,
    COUNT(DISTINCT user_id) AS 用户数,
    SUM(scores) AS 积分总量
FROM smart_cooker_dws.dws_user_wide
WHERE dt = DATE_SUB('{日期}', INTERVAL 1 DAY)
  AND country = 'Singapore'
  AND scores >= 0
GROUP BY CASE
        WHEN scores <= 0 THEN '0'
        WHEN scores <= 50 THEN '1-50'
        WHEN scores <= 100 THEN '51-100'
        WHEN scores <= 200 THEN '101-200'
        WHEN scores <= 500 THEN '201-500'
        ELSE '500+'
    END
ORDER BY MIN(scores);
```

### 示例6: 关联注册来源 → 转化率分析

> 场景：不同注册来源的用户下单转化率

```sql
SELECT
    a.register_source AS 注册来源,
    COUNT(DISTINCT a.user_id) AS 注册用户数,
    COUNT(DISTINCT b.user_id) AS 下单用户数,
    ROUND(COUNT(DISTINCT b.user_id) / COUNT(DISTINCT a.user_id) * 100, 2) AS 下单转化率
FROM smart_cooker_dws.dws_user_wide a
LEFT JOIN (
    SELECT DISTINCT user_id
    FROM smart_cooker_dws.dws_order_wide
    WHERE dt >= DATE_SUB('{日期}', INTERVAL 30 DAY)
      AND source = 'app'
      AND country = 'Singapore'
) b ON a.user_id = b.user_id
WHERE a.dt = DATE_SUB('{日期}', INTERVAL 1 DAY)
  AND a.country = 'Singapore'
GROUP BY a.register_source
ORDER BY 下单转化率 DESC;
```

### 示例7: 月维度注册用户数（累计趋势）

> 场景：按月统计累计注册用户

```sql
SELECT
    DATE_FORMAT(app_register_dt, '%Y-%m') AS 注册月份,
    COUNT(DISTINCT user_id) AS 注册用户数
FROM smart_cooker_dws.dws_user_wide
WHERE dt = DATE_SUB('{日期}', INTERVAL 1 DAY)
  AND country = 'Singapore'
  AND app_register_dt >= '2024-01-01'
GROUP BY DATE_FORMAT(app_register_dt, '%Y-%m')
ORDER BY 注册月份;
```

### 示例8: 有邮箱用户占比

> 场景：统计填写邮箱的用户比例

```sql
SELECT
    COUNT(DISTINCT user_id) AS 总用户数,
    COUNT(DISTINCT CASE WHEN LENGTH(email) > 3 THEN user_id END) AS 有邮箱用户数,
    ROUND(COUNT(DISTINCT CASE WHEN LENGTH(email) > 3 THEN user_id END) / COUNT(DISTINCT user_id) * 100, 2) AS 邮箱填写率
FROM smart_cooker_dws.dws_user_wide
WHERE dt = DATE_SUB('{日期}', INTERVAL 1 DAY)
  AND country = 'Singapore';
```

---

## 常用 WHERE 条件速查

| 场景 | WHERE 条件 |
|------|-----------|
| 取最新快照 | `dt = DATE_SUB('{日期}', INTERVAL 1 DAY)` |
| 仅会员 | `is_member = 1` |
| 非会员 | `is_member = 0` |
| 有邮箱 | `LENGTH(email) > 3` |
| 有注册来源 | `register_source IN ('app','invite','terminal_before_app','terminal')` |
| 排除线下仅注册 | `register_source <> 'terminal'` |
| 有效积分 | `scores >= 0` |
| 新加坡 | `country = 'Singapore'` |
| 历史截止日 | `DATE(app_register_dt) >= '2024-01-01'` |

## 常用聚合模式速查

| 指标 | 公式 |
|------|------|
| 总用户数 | `COUNT(DISTINCT user_id)` |
| 会员数 | `COUNT(DISTINCT CASE WHEN is_member=1 THEN user_id END)` |
| 会员渗透率 | 会员数 / 总用户数 |
| 注册用户数(按天) | `GROUP BY DATE(app_register_dt)` |
| 注册用户数(按月) | `GROUP BY DATE_FORMAT(app_register_dt, '%Y-%m')` |
| 积分总量 | `SUM(scores)` |
| 线下用户匹配 | `CONCAT(phone_region, '-', phone) = order_phone` |
