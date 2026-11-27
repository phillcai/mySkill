# point_close_log 点位停业记录

> 库名：`smart_cooker_sg` | 一行 = 一次停业/恢复事件 | 通过 `point_id` 关联点位表
>
> **底层明细数据，未经审计，仅供参考。**

## 表基本信息

| 属性 | 值 |
|------|-----|
| 表名 | `smart_cooker_sg.point_close_log` |
| SQL 引用数 | 7（低频） |
| 数据粒度 | 一行 = 一次停业事件 |
| 主键 | id（bigint） |
| 数据量级 | 万级 |
| 时间字段 | create_time（停业开始时间）、recover_time（恢复时间） |

## 核心字段

| 字段名 | 类型 | 说明 | 分析用途 |
|--------|------|------|---------|
| point_id | int | 点位id | 关联 point.id |
| op_type | tinyint | 停业类型（见枚举） | 区分停业原因大类 |
| close_reason | tinyint | 停业原因（见枚举） | 停业原因细分分析 |
| close_second | int | 停业秒数 | 停业时长计算 |
| peak_minutes | int | 高峰时段停业分钟 | 高峰时段影响分析 |
| off_peak_minutes | int | 非高峰时段停业分钟 | 非高峰时段影响 |
| recover_time | datetime | 恢复时间 | 停业时长 = recover_time - create_time |
| close_timeout | tinyint | 停业超时 1:超时(>30分钟) | 超时停业筛选 |
| close_timeout_price | int | 停业超时赔付(分) | 赔付金额统计 |
| create_time | datetime | 停业开始时间 | 时间筛选主字段 |
| status | int | 状态 -1:已删除 | 排除已删除记录 |

## op_type 枚举（停业类型）

| op_type | 说明 |
|---------|------|
| 0 | 设备恢复 |
| 1 | 后台手动暂停 |
| 2 | 设备异常导致的暂停 |
| 3 | 超温停业 |
| 4 | 点餐屏点击暂停 |
| 5 | 打包袋不足 |
| 6 | 运维工具暂停 |

## close_reason 枚举（停业原因）

| close_reason | 说明 |
|-------------|------|
| 0 | 默认 |
| 1 | 补货 |
| 2 | 停电 |
| 3 | 自然灾害 |
| 4 | 假期 |
| 5 | 维护中 |
| 6 | 关店 |
| 7 | 设备异常 |
| 8 | 网络异常 |

## 其他字段

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| update_time | timestamp | - | NO | - |
| op_name | varchar(256) | 操作人 | NO | - |
| op_id | int | 操作人id | NO | - |
| check_time | datetime | 检查时间 | NO | - |
| repair_time | datetime | 开始上门维修时间 | NO | - |
| remark | varchar(256) | 记录 | NO | - |
| error_code | int | 设备异常时异常的code | YES | - |

## 核心用途

| 场景 | 说明 |
|------|------|
| 停业时长分析 | 按天/点位统计总停业时长、平均停业时长 |
| 故障诊断 | 按 op_type 和 close_reason 分析停业原因分布 |
| 停业原因分布 | 按 close_reason 统计各原因的频次和时长占比 |
| 高峰时段影响 | 利用 peak_minutes 评估停业对高峰时段销售的影响 |
| 超时停业监控 | close_timeout=1 筛选超过30分钟的停业事件 |
| 维修效率 | TIMESTAMPDIFF(repair_time, recover_time) 计算维修到恢复的时长 |

## Few-shot SQL

### 示例1: 每日停业时长趋势

```sql
WITH daily_close AS (
    SELECT
        DATE(cl.create_time) AS dt,
        cl.point_id,
        SUM(cl.close_second) AS total_close_seconds,
        COUNT(*) AS 停业次数,
        SUM(cl.peak_minutes) AS 高峰停业分钟,
        SUM(cl.off_peak_minutes) AS 非高峰停业分钟
    FROM smart_cooker_sg.point_close_log cl
    WHERE cl.status != -1
      AND DATE(cl.create_time) >= '{开始日期}'
      AND DATE(cl.create_time) < '{结束日期}'
      AND cl.op_type != 0  -- 排除恢复记录
    GROUP BY DATE(cl.create_time), cl.point_id
)
SELECT
    dt,
    COUNT(DISTINCT point_id) AS 受影响点位数,
    SUM(停业次数) AS 总停业次数,
    ROUND(SUM(total_close_seconds) / 3600, 2) AS 总停业小时,
    ROUND(AVG(total_close_seconds) / 60, 2) AS 平均每点位停业分钟,
    SUM(高峰停业分钟) AS 总高峰停业分钟
FROM daily_close
GROUP BY dt
ORDER BY dt;
```

### 示例2: 停业原因分布

```sql
WITH reason_stats AS (
    SELECT
        cl.close_reason,
        CASE cl.close_reason
            WHEN 0 THEN '默认'
            WHEN 1 THEN '补货'
            WHEN 2 THEN '停电'
            WHEN 3 THEN '自然灾害'
            WHEN 4 THEN '假期'
            WHEN 5 THEN '维护中'
            WHEN 6 THEN '关店'
            WHEN 7 THEN '设备异常'
            WHEN 8 THEN '网络异常'
        END AS 停业原因,
        cl.op_type,
        CASE cl.op_type
            WHEN 1 THEN '后台手动'
            WHEN 2 THEN '设备异常'
            WHEN 3 THEN '超温'
            WHEN 4 THEN '点餐屏'
            WHEN 5 THEN '打包袋不足'
            WHEN 6 THEN '运维工具'
            ELSE '其他'
        END AS 停业类型,
        COUNT(*) AS 停业次数,
        ROUND(SUM(cl.close_second) / 3600, 2) AS 总停业小时,
        ROUND(AVG(cl.close_second) / 60, 2) AS 平均停业分钟
    FROM smart_cooker_sg.point_close_log cl
    WHERE cl.status != -1
      AND cl.op_type != 0
      AND DATE(cl.create_time) >= '{开始日期}'
      AND DATE(cl.create_time) < '{结束日期}'
    GROUP BY cl.close_reason, cl.op_type
)
SELECT
    停业原因,
    停业类型,
    停业次数,
    总停业小时,
    平均停业分钟,
    ROUND(停业次数 / SUM(停业次数) OVER (), 4) AS 频次占比
FROM reason_stats
ORDER BY 停业次数 DESC;
```

### 示例3: 故障处理时长（从停业到维修到恢复）

```sql
WITH repair_stats AS (
    SELECT
        cl.point_id,
        p.point_name,
        cl.create_time AS 停业时间,
        cl.repair_time AS 上门维修时间,
        cl.recover_time AS 恢复时间,
        TIMESTAMPDIFF(MINUTE, cl.create_time, cl.repair_time) AS 响应分钟,
        TIMESTAMPDIFF(MINUTE, cl.repair_time, cl.recover_time) AS 维修分钟,
        TIMESTAMPDIFF(MINUTE, cl.create_time, cl.recover_time) AS 总处理分钟,
        cl.close_second / 60 AS 停业分钟,
        CASE cl.op_type
            WHEN 2 THEN '设备异常'
            WHEN 3 THEN '超温'
            ELSE '其他'
        END AS 停业类型
    FROM smart_cooker_sg.point_close_log cl
    INNER JOIN smart_cooker_sg.point p ON cl.point_id = p.id
    WHERE cl.status != -1
      AND cl.op_type IN (2, 3)  -- 仅设备异常和超温
      AND cl.repair_time > '2020-01-01'  -- 有维修记录
      AND cl.recover_time > cl.create_time
      AND DATE(cl.create_time) >= '{开始日期}'
      AND DATE(cl.create_time) < '{结束日期}'
)
SELECT
    停业类型,
    COUNT(*) AS 故障次数,
    ROUND(AVG(响应分钟), 1) AS 平均响应分钟,
    ROUND(AVG(维修分钟), 1) AS 平均维修分钟,
    ROUND(AVG(总处理分钟), 1) AS 平均总处理分钟,
    ROUND(AVG(停业分钟), 1) AS 平均停业分钟
FROM repair_stats
WHERE 响应分钟 >= 0
  AND 维修分钟 >= 0
GROUP BY 停业类型;
```

## 查询注意事项

- **排除已删除记录**：`status != -1`
- **排除恢复记录**：`op_type != 0`（op_type=0 是设备恢复事件，不是停业）
- **停业时长计算**：优先用 `close_second` 字段（已计算好），或 `TIMESTAMPDIFF(SECOND, create_time, recover_time)`
- **赔付金额单位为分**：`close_timeout_price / 100` 转换为 SGD
- **高峰/非高峰分钟**：`peak_minutes` 和 `off_peak_minutes` 可能为 NULL
- **按天切割版本**：如需按自然日切割停业时长，使用 `point_close_log_day` 表（通过 `log_id` 关联本表）
- **repair_time 含义**：是"开始上门维修时间"，不是"修复完成时间"；修复完成对应 `recover_time`
