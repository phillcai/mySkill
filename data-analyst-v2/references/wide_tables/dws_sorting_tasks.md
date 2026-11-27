# dws_sorting_tasks 分拣补货宽表

## 表基本信息

| 属性 | 值 |
|------|-----|
| 表名 | smart_cooker_dws.dws_sorting_tasks |
| 所属主题域 | 补货物流 |
| 数据库 | smart_cooker_dws |
| 数据粒度 | 一行 = 一次补货任务中对一个点位的分拣上架记录 |
| 分区键 | 无（按 sorting_start_time 过滤） |
| 更新频率 | 实时 |
| 数据范围 | 全量历史补货任务 |

## 维度字段（WHERE / GROUP BY）

### 基础维度

| 字段名 | 类型 | 业务含义 | 枚举值 | 是否必筛 |
|--------|------|---------|--------|---------|
| id | int | 任务记录ID（主键） | - | - |
| task_id | int | 补货任务ID | 关联 central_kitchen_car_task.id | - |
| batch_no | varchar | 批次编号 | 同一批次=同一辆车同一轮补货 | - |
| car_number | varchar | 车牌号 | 如 GBH 5351 M, YQ 441 A 等 | - |
| op_name | varchar | 操作员姓名 | - | - |

### 点位维度

| 字段名 | 类型 | 业务含义 | 枚举值 | 是否必筛 |
|--------|------|---------|--------|---------|
| point_id | varchar | 点位ID | 关联 dws_point_wide.id；'0'=央厨，需排除 | 建议 `point_id <> '0'` |
| current_point | varchar | 当前点位名称 | CK=央厨，需排除 | - |
| previous_point | varchar | 前一个点位名称 | CK=央厨（首站） | - |

### 时间维度

> 本表无 dt 分区键，时间过滤基于 `sorting_start_time` 或 `shelving_finish_time`

| 字段名 | 类型 | 业务含义 | 使用说明 |
|--------|------|---------|---------|
| sorting_start_time | datetime | 开始分拣时间 | 主要时间过滤字段，`DATE(sorting_start_time)` 做日期维度 |
| sorting_end_time | datetime | 分拣完成时间 | - |
| shelving_finish_time | datetime | 点位完成上架时间 | 补货任务最终完成时间 |
| previous_point_finish_time | datetime | 前一个点位完成补货（上架）时间 | 用于计算点位间间隔 |

## 度量字段（聚合计算）

### 时长字段

| 字段名 | 类型 | 业务含义 | 单位 | 使用说明 |
|--------|------|---------|------|---------|
| sorting_duration_minutes | decimal | 分拣时长 | 分钟 | SUM 或 AVG 聚合 |
| shelving_duration_minutes | decimal | 上架时长 | 分钟 | SUM 或 AVG 聚合 |
| interval_minutes | decimal | 当前点位开始分拣与前一点位完成分拣的间隔时长 | 分钟 | 含行驶+等待 |
| walking_time_to_point | decimal | 货车步行至点位所需时长 | 分钟 | 单程，实际往返需 ×2 |
| navigation_time_to_current_point | decimal | 导航到当前点位所需时间 | 分钟 | 系统导航预估值 |

### 距离字段

| 字段名 | 类型 | 业务含义 | 单位 | 使用说明 |
|--------|------|---------|------|---------|
| distance_to_current_point | decimal | 前一点位到当前点位的距离 | km | SUM 可得总行程 |

### 效率字段

| 字段名 | 类型 | 业务含义 | 单位 | 使用说明 |
|--------|------|---------|------|---------|
| sorting_efficiency | decimal | 分拣效率 | 分钟/盒 | (分拣时长+上架时长) / 盒菜数 |

### 补货数量字段

| 字段名 | 类型 | 业务含义 | 使用说明 |
|--------|------|---------|---------|
| veg_box_count | int | 盒菜数量 | 主要补货量指标，SUM 聚合 |
| veg_sku_count | int | 盒菜SKU数量 | 品类丰富度 |
| drink_count | int | 饮料数量 | - |
| drink_sku_count | int | 饮料SKU数量 | - |
| dessert_count | int | 甜品数量 | - |
| dessert_sku_count | int | 甜品SKU数量 | - |
| snack_count | int | 小吃数量 | - |
| snack_sku_count | int | 小吃SKU数量 | - |

### 补货前车辆库存字段

| 字段名 | 类型 | 业务含义 | 使用说明 |
|--------|------|---------|---------|
| truck_remaining_sku | int | 分拣前货车剩余SKU数量 | 车辆负载分析 |
| truck_remaining_veg | int | 分拣前货车剩余盒菜数 | 车辆负载分析 |

### 补货前点位库存字段

| 字段名 | 类型 | 业务含义 | 使用说明 |
|--------|------|---------|---------|
| point_remaining_veg_sku | int | 分拣前点位剩余盒菜SKU数量 | 补货前库存状态 |
| point_remaining_veg | int | 分拣前点位剩余盒菜数 | 补货前库存状态 |
| point_remaining_drink_sku | int | 分拣前点位剩余饮料SKU数量 | - |
| point_remaining_drink | int | 分拣前点位剩余饮料数 | - |
| point_remaining_dessert_sku | int | 分拣前点位剩余甜品SKU数量 | - |
| point_remaining_dessert | int | 分拣前点位剩余甜品数 | - |
| point_remaining_snack_sku | int | 分拣前点位剩余小吃SKU数量 | - |
| point_remaining_snack | int | 分拣前点位剩余小吃数 | - |

### 其他字段

| 字段名 | 类型 | 业务含义 |
|--------|------|---------|
| bak | varchar | 备注 |

## 关联字段

| 字段名 | 关联表 | 关联方式 | 说明 |
|--------|--------|---------|------|
| point_id | dws_point_wide.id | LEFT JOIN | 获取点位属性（类型、投资商等），需加 dt 最新快照 |
| car_number | central_kitchen_car.car_no | LEFT JOIN | 获取车辆ID、车辆分组等信息 |
| task_id | central_kitchen_car_task.id | LEFT JOIN | 获取任务级信息（出发时间、到达时间、完成时间等） |
| point_id | point_ext.point_id | LEFT JOIN | 获取点位扩展属性（点位规模 point_size 等） |
| batch_no + point_id | central_kitchen_car_task | LEFT JOIN | 批次+点位联合关联，获取任务维度的到达/完成时间 |

## 查询规则

### 必须遵守
- ✅ 时间过滤使用 `DATE(sorting_start_time)` 或 `DATE(shelving_finish_time)`
- ✅ 排除央厨记录：`point_id <> 0` 或 `current_point <> 'CK'`
- ✅ 排除测试点位：`point_id NOT IN (242, 243, 244, 245, 246, 247)`（根据业务需要）
- ✅ 关联 point 表时加 `is_monitor = 1` 过滤运营中点位
- ✅ 统计补货点位数用 `COUNT(DISTINCT point_id)`

### 禁止事项
- ❌ 不带时间条件查询（无分区键，全表扫描严重）
- ❌ 把 `COUNT(*)` 当作补货次数（需确认粒度，同批次同点位只算一次）
- ❌ 直接使用 `walking_time_to_point` 作为往返时间（单程值，往返需 ×2）
- ❌ 虚拟车数据混入正式分析（排除 `car_number NOT LIKE '%虚%'`）

### 班次日期规则
> 补货跨天运营，需要用班次日期（shift_date）而非自然日期

```sql
-- 车辆 14/15 号：早 8 点前算前一天班次，其他车辆：早 9 点前算前一天班次
CASE
    WHEN car_id IN (14, 15) AND HOUR(sorting_start_time) < 8
        THEN DATE_SUB(DATE(sorting_start_time), INTERVAL 1 DAY)
    WHEN car_id NOT IN (14, 15) AND HOUR(sorting_start_time) < 9
        THEN DATE_SUB(DATE(sorting_start_time), INTERVAL 1 DAY)
    ELSE DATE(sorting_start_time)
END AS shift_date
```

### 车辆分组规则
> 部分分析需要按逻辑车辆分组，而非物理车牌

```sql
CASE car_number
    WHEN 'GBH 5351 M' THEN 'GBH 5351 M'
    WHEN 'YQ 441 A'   THEN 'YQ 441 A'
    WHEN 'YQ 5378 S'  THEN 'YQ 5378 S'
    WHEN 'YQ 5378 S替' THEN 'YQ 5378 S'   -- 替班车归入主车
    ELSE '其他'
END AS grouped_car
```

### P90 异常检测规则
> 分拣和上架时长超 P90 判定为异常

```sql
-- 先计算 P90 阈值
WITH p90 AS (
    SELECT
        PERCENT_RANK() OVER (ORDER BY sorting_duration_minutes) AS sorting_pct,
        PERCENT_RANK() OVER (ORDER BY shelving_duration_minutes) AS shelving_pct,
        sorting_duration_minutes,
        shelving_duration_minutes
    FROM smart_cooker_dws.dws_sorting_tasks
)
-- 异常分类
CASE
    WHEN sorting_duration_minutes > sorting_p90 AND shelving_duration_minutes > shelving_p90
        THEN '分拣+上架均异常'
    WHEN sorting_duration_minutes > sorting_p90
        THEN '车辆分拣到小推车时间异常'
    WHEN shelving_duration_minutes > shelving_p90
        THEN '点位上架时间异常'
    ELSE '正常'
END AS anomaly_type
```

### 已知缺陷
- 无 dt 分区键，大范围查询需注意性能（建议控制在 90 天内）
- `sorting_efficiency` 仅基于盒菜数计算，不含饮料/甜品
- 部分早期数据的 `snack_count`、`snack_sku_count` 等字段可能为 NULL

## 去重注意
- **统计补货次数（点位维度）**：`COUNT(DISTINCT CONCAT(batch_no, '-', point_id))`
- **统计补货轮次**：`COUNT(DISTINCT batch_no)`
- **统计服务点位数**：`COUNT(DISTINCT point_id)` + `point_id <> 0`
- **统计运营车辆数**：`COUNT(DISTINCT car_number)` + 排除虚拟车

---

## Few-shot SQL 示例

> ⚠️ 示例中的 `'{日期}'` 等为占位符，实际查询时必须替换为具体日期值。

### 示例1: 每日补货效率汇总（最高频）

> 场景：按天统计补货量、分拣时长、上架时长、平均效率

```sql
SELECT
    DATE(sorting_start_time) AS dt,
    COUNT(DISTINCT point_id) AS 补货点位数,
    SUM(veg_box_count) AS 盒菜总量,
    ROUND(AVG(sorting_duration_minutes), 1) AS 平均分拣时长,
    ROUND(AVG(shelving_duration_minutes), 1) AS 平均上架时长,
    ROUND(AVG(sorting_duration_minutes + shelving_duration_minutes), 1) AS 平均总时长,
    ROUND(AVG(CASE WHEN veg_box_count > 0
        THEN (sorting_duration_minutes + shelving_duration_minutes) / veg_box_count END), 2) AS 平均效率_分钟每盒
FROM smart_cooker_dws.dws_sorting_tasks
WHERE DATE(sorting_start_time) >= DATE_SUB('{日期}', INTERVAL 30 DAY)
  AND DATE(sorting_start_time) < '{日期}'
  AND point_id <> 0
GROUP BY DATE(sorting_start_time)
ORDER BY dt;
```

### 示例2: 分车辆补货效率对比

> 场景：对比各车辆的补货效率和服务点位数

```sql
SELECT
    car_number AS 车牌号,
    COUNT(1) AS 停靠次数,
    COUNT(DISTINCT point_id) AS 服务点位数,
    SUM(veg_box_count) AS 盒菜总量,
    ROUND(AVG(veg_box_count), 1) AS 平均单点盒菜量,
    ROUND(AVG(sorting_duration_minutes), 1) AS 平均分拣时长,
    ROUND(AVG(shelving_duration_minutes), 1) AS 平均上架时长
FROM smart_cooker_dws.dws_sorting_tasks
WHERE DATE(sorting_start_time) >= DATE_SUB('{日期}', INTERVAL 7 DAY)
  AND DATE(sorting_start_time) < '{日期}'
  AND point_id <> 0
GROUP BY car_number
ORDER BY 盒菜总量 DESC;
```

### 示例3: 分点位补货明细

> 场景：查看各点位的补货频次、补货量和补货前库存

```sql
SELECT
    s.point_id,
    s.current_point AS 点位名称,
    COUNT(1) AS 补货次数,
    SUM(s.veg_box_count) AS 盒菜补货量,
    SUM(s.drink_count) AS 饮料补货量,
    SUM(s.dessert_count) AS 甜品补货量,
    ROUND(AVG(s.point_remaining_veg), 1) AS 平均补货前盒菜余量,
    ROUND(AVG(s.sorting_duration_minutes), 1) AS 平均分拣时长,
    ROUND(AVG(s.shelving_duration_minutes), 1) AS 平均上架时长
FROM smart_cooker_dws.dws_sorting_tasks s
WHERE DATE(s.sorting_start_time) >= DATE_SUB('{日期}', INTERVAL 7 DAY)
  AND DATE(s.sorting_start_time) < '{日期}'
  AND s.point_id <> 0
GROUP BY s.point_id, s.current_point
ORDER BY 盒菜补货量 DESC;
```

### 示例4: 补货时间分配占比分析

> 场景：拆解补货全流程各环节的时间占比（行驶/步行/分拣/上架）

```sql
SELECT
    DATE(s.sorting_start_time) AS dt,
    s.car_number,
    -- 实际行驶时间 = 出发到到达
    ROUND(SUM(TIMESTAMPDIFF(MINUTE, t.outset_time, t.arrive_time)), 1) AS 行驶时长_分钟,
    -- 步行时间 ×2（来回）
    ROUND(SUM(s.walking_time_to_point * 2), 1) AS 步行时长_分钟,
    -- 分拣时间
    ROUND(SUM(s.sorting_duration_minutes), 1) AS 分拣时长_分钟,
    -- 上架时间
    ROUND(SUM(s.shelving_duration_minutes), 1) AS 上架时长_分钟,
    -- 总任务时间
    ROUND(SUM(TIMESTAMPDIFF(MINUTE, t.outset_time, s.shelving_finish_time)), 1) AS 总任务时长_分钟
FROM (
    SELECT task_id, car_number, point_id, sorting_start_time,
           walking_time_to_point, sorting_duration_minutes,
           shelving_duration_minutes, shelving_finish_time
    FROM smart_cooker_dws.dws_sorting_tasks
    WHERE DATE(sorting_start_time) >= DATE_SUB('{日期}', INTERVAL 7 DAY)
      AND DATE(sorting_start_time) < '{日期}'
      AND point_id <> 0
) s
LEFT JOIN (
    SELECT id, outset_time
    FROM smart_cooker_sg.central_kitchen_car_task
) t ON s.task_id = t.id
GROUP BY DATE(s.sorting_start_time), s.car_number
ORDER BY DATE(s.sorting_start_time), s.car_number;
```

### 示例5: 补货异常检测（分拣/上架超时）

> 场景：识别分拣或上架时长超过 P90 的异常记录

```sql
WITH thresholds AS (
    SELECT
        sorting_duration_minutes AS sorting_val,
        shelving_duration_minutes AS shelving_val,
        PERCENT_RANK() OVER (ORDER BY sorting_duration_minutes) AS sorting_pct,
        PERCENT_RANK() OVER (ORDER BY shelving_duration_minutes) AS shelving_pct
    FROM smart_cooker_dws.dws_sorting_tasks
    WHERE DATE(sorting_start_time) >= DATE_SUB('{日期}', INTERVAL 30 DAY)
      AND point_id <> 0
),
p90 AS (
    SELECT
        MAX(sorting_val) AS sorting_p90,
        MAX(shelving_val) AS shelving_p90
    FROM thresholds
    WHERE sorting_pct <= 0.9 AND shelving_pct <= 0.9
)
SELECT
    DATE(s.sorting_start_time) AS dt,
    s.car_number,
    s.current_point,
    s.veg_box_count,
    s.sorting_duration_minutes,
    s.shelving_duration_minutes,
    CASE
        WHEN s.sorting_duration_minutes > p.sorting_p90
         AND s.shelving_duration_minutes > p.shelving_p90 THEN '分拣+上架均异常'
        WHEN s.sorting_duration_minutes > p.sorting_p90 THEN '车辆分拣到小推车时间异常'
        WHEN s.shelving_duration_minutes > p.shelving_p90 THEN '点位上架时间异常'
    END AS 异常类型
FROM smart_cooker_dws.dws_sorting_tasks s
CROSS JOIN p90 p
WHERE DATE(s.sorting_start_time) >= DATE_SUB('{日期}', INTERVAL 7 DAY)
  AND s.point_id <> 0
  AND (s.sorting_duration_minutes > p.sorting_p90 OR s.shelving_duration_minutes > p.shelving_p90)
ORDER BY dt, s.car_number;
```

### 示例6: 按班次统计车辆运力

> 场景：按班次日期统计各车辆的补货量和效率

```sql
SELECT
    -- 班次日期计算
    CASE
        WHEN c.id IN (14, 15) AND HOUR(s.sorting_start_time) < 8
            THEN DATE_SUB(DATE(s.sorting_start_time), INTERVAL 1 DAY)
        WHEN c.id NOT IN (14, 15) AND HOUR(s.sorting_start_time) < 9
            THEN DATE_SUB(DATE(s.sorting_start_time), INTERVAL 1 DAY)
        ELSE DATE(s.sorting_start_time)
    END AS shift_date,
    s.car_number,
    COUNT(DISTINCT s.point_id) AS 服务点位数,
    SUM(s.veg_box_count) AS 盒菜总量,
    ROUND(SUM(s.sorting_duration_minutes + s.shelving_duration_minutes), 1) AS 总作业时长_分钟,
    ROUND(SUM(s.distance_to_current_point), 1) AS 总行驶距离_km
FROM (
    SELECT car_number, point_id, sorting_start_time,
           veg_box_count, sorting_duration_minutes,
           shelving_duration_minutes, distance_to_current_point
    FROM smart_cooker_dws.dws_sorting_tasks
    WHERE DATE(sorting_start_time) >= DATE_SUB('{日期}', INTERVAL 7 DAY)
      AND point_id <> 0
) s
LEFT JOIN (
    SELECT id, car_no FROM smart_cooker_sg.central_kitchen_car
) c ON s.car_number = c.car_no
GROUP BY shift_date, s.car_number
ORDER BY shift_date, s.car_number;
```

### 示例7: 物流成本分摊分析

> 场景：关联点位宽表，按点位类型分析物流补货成本

```sql
SELECT
    p.point_type_name AS 点位类型,
    COUNT(DISTINCT s.point_id) AS 点位数,
    COUNT(1) AS 补货次数,
    SUM(s.veg_box_count) AS 盒菜总量,
    -- 物流成本估算（按次分摊）
    ROUND(COUNT(1) * 60000 / (50 * 26), 0) AS 物流成本估算_分,
    ROUND(COUNT(1) * 60000 / (50 * 26) / NULLIF(SUM(s.veg_box_count), 0), 2) AS 单盒物流成本_分
FROM (
    SELECT point_id, veg_box_count
    FROM smart_cooker_dws.dws_sorting_tasks
    WHERE DATE(sorting_start_time) >= DATE_SUB('{日期}', INTERVAL 30 DAY)
      AND DATE(sorting_start_time) < '{日期}'
      AND point_id <> 0
) s
LEFT JOIN (
    SELECT id, point_type_name
    FROM smart_cooker_dws.dws_point_wide
    WHERE dt = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
      AND is_monitor = 1
) p ON s.point_id = p.id
GROUP BY p.point_type_name
ORDER BY 盒菜总量 DESC;
```

### 示例8: 点位距离与导航时间周报

> 场景：按周汇总各点位间的实际行驶距离与导航预估对比

```sql
SELECT
    DATE(SUBDATE(s.sorting_start_time, WEEKDAY(s.sorting_start_time))) AS week_start,
    s.previous_point AS 前一点位,
    s.current_point AS 当前点位,
    COUNT(1) AS 次数,
    ROUND(AVG(s.distance_to_current_point), 2) AS 平均距离_km,
    ROUND(AVG(s.navigation_time_to_current_point), 1) AS 平均导航时间_分钟,
    ROUND(AVG(s.interval_minutes), 1) AS 平均实际间隔_分钟
FROM smart_cooker_dws.dws_sorting_tasks s
WHERE DATE(s.sorting_start_time) >= DATE_SUB('{日期}', INTERVAL 30 DAY)
  AND s.point_id <> 0
  AND s.previous_point <> 'CK'
GROUP BY week_start, s.previous_point, s.current_point
ORDER BY week_start, 次数 DESC;
```

---

## 常用 WHERE 条件速查

| 场景 | WHERE 条件 |
|------|-----------|
| 排除央厨 | `point_id <> 0` 或 `current_point <> 'CK'` |
| 排除虚拟车 | `car_number NOT LIKE '%虚%'` |
| 排除测试点位 | `point_id NOT IN (242, 243, 244, 245, 246, 247)` |
| 最近7天 | `DATE(sorting_start_time) >= DATE_SUB('{日期}', INTERVAL 7 DAY)` |
| 最近30天 | `DATE(sorting_start_time) >= DATE_SUB('{日期}', INTERVAL 30 DAY)` |
| 今天的补货 | `DATE(sorting_start_time) = '{日期}'` |
| 排除今天（完整天） | `DATE(sorting_start_time) < '{日期}'` |
| 非首站（排除从央厨出发） | `previous_point <> 'CK'` |
| 仅有盒菜的补货 | `veg_box_count > 0` |

## 常用聚合模式速查

| 指标 | 聚合公式 |
|------|---------|
| 补货点位数 | `COUNT(DISTINCT point_id)` + `point_id <> 0` |
| 补货轮次 | `COUNT(DISTINCT batch_no)` |
| 盒菜总量 | `SUM(veg_box_count)` |
| 饮料+甜品总量 | `SUM(drink_count + dessert_count)` |
| 平均单点盒菜量 | `AVG(veg_box_count)` |
| 平均分拣时长 | `AVG(sorting_duration_minutes)` |
| 平均上架时长 | `AVG(shelving_duration_minutes)` |
| 平均总作业时长 | `AVG(sorting_duration_minutes + shelving_duration_minutes)` |
| 分拣效率（分钟/盒） | `AVG(CASE WHEN veg_box_count > 0 THEN (sorting_duration_minutes + shelving_duration_minutes) / veg_box_count END)` |
| 总行驶距离 | `SUM(distance_to_current_point)` |
| 运营车辆数 | `COUNT(DISTINCT car_number)` + 排除虚拟车 |
| 物流成本估算 | `COUNT(1) * 60000 / (50 * 26)` |
