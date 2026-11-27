# central_kitchen_car / car_task 货车配送

> 库名：`smart_cooker_sg` | 货车基础信息 + 货车分拣/补货任务 | 配送效率分析、行驶时间分析
>
> **底层明细数据，未经审计，仅供参考。**

## 表基本信息

### central_kitchen_car 货车表

| 属性 | 值 |
|------|-----|
| 表名 | `smart_cooker_sg.central_kitchen_car` |
| 数据粒度 | 一行 = 一辆货车 |
| 主键 | id |
| 数据量级 | 百级（车队规模） |
| SQL 引用频率 | 超高（49 文件） |

### central_kitchen_car_task 货车任务表

| 属性 | 值 |
|------|-----|
| 表名 | `smart_cooker_sg.central_kitchen_car_task` |
| 数据粒度 | 一行 = 一个货车在某点位的一次任务 |
| 主键 | id |
| 数据量级 | 百万级 |
| 时间字段 | create_time（任务创建）、start_pick（开始分拣）、finish_pick（完成分拣）、start_shelve（开始上架）、finish_shelve（完成上架）、outset_time（出发）、arrive_time（到达） |
| SQL 引用频率 | 高（29 文件） |

## 核心字段 — central_kitchen_car

| 字段名 | 类型 | 说明 | 枚举值 |
|--------|------|------|--------|
| id | int unsigned | 货车ID（主键） | - |
| car_no | varchar(64) | 车牌号 | - |
| car_type | int | 车类型 | 1=大货车, 2=小货车 |
| frame_num | int | 货架数量 | - |
| max_shift_number | int | 最多班次 | 1/2/3 班 |
| is_chill | tinyint | 是否Chill车 | 1=支持chill |
| father_id | int | 父id（大车拆分小车） | - |
| handover | tinyint | 交接班状态 | 0=默认, 1=交接中 |
| route_type | tinyint | 路径类型 | 1=算法, 2=近距离 |
| route_begin_time | varchar(10) | 路径开始时间 | 如 00:00 |
| route_end_time | varchar(10) | 路径结束时间 | 如 23:59 |
| handover_morning | varchar(10) | 早上交接时间 | - |
| handover_night | varchar(10) | 晚上交接时间 | - |
| handover_address | varchar(256) | 交接地址 | - |
| callback_sku1 | int | 回库任务sku1阈值 | - |
| callback_total1 | int | 回库任务盒菜1阈值 | - |
| callback_sku2 | int | 回库任务sku2阈值 | - |
| callback_total2 | int | 回库任务盒菜2阈值 | - |
| create_time | datetime | 创建时间 | - |

## 核心字段 — central_kitchen_car_task

| 字段名 | 类型 | 说明 | 枚举值 |
|--------|------|------|--------|
| id | int unsigned | 任务ID（主键） | - |
| car_id | int | 货车id | 关联 central_kitchen_car.id |
| task_type | int | 任务类型 | 1=央厨处理过期, 2=央厨装车, 3=饮料装车, 4=点位分拣, 5=点位冷柜上架, 6=点位内置调料柜上架, 7=点位外置调料柜上架, 8=回央厨 |
| point_id | int | 点位id | 关联 point.id |
| state | int | 任务状态 | 1=待处理, 2=已完成 |
| op_state | int | 操作步骤 | 0=未操作, 1=开始分拣, 2=分拣完成, 3=上架完成 |
| shift_number | int | 班次号 | 1=早班, 2=晚班 |
| is_jump | tinyint | 是否跳过 | 1=跳过 |
| is_last | int | 是否兜底任务 | 1=最后兜底 |
| start_pick | datetime | 开始分拣时间 | - |
| finish_pick | datetime | 完成分拣时间 | - |
| start_shelve | datetime | 开始上架时间 | - |
| finish_shelve | datetime | 完成上架时间 | - |
| outset_time | datetime | 出发时间 | - |
| arrive_time | datetime | 到达时间 | - |
| google_map | int | Google地图预估时长（秒） | - |
| ext | text | 扩展（JSON，含商品明细） | - |
| bi_ext | text | BI 计算扩展（留档） | - |
| point_ext | text | 点位扩展 | - |
| car_ext | text | 车辆扩展 | - |
| add_point_ext | text | 补完后的盒菜 | - |
| drink_ext | text | 饮料扩展 | - |
| charity_ext | text | 慈善扩展 | - |
| op_name | varchar(256) | 操作人 | - |
| op_id | int | 操作人ID | - |
| batch_no | varchar(32) | 批次 | - |
| picking_no | varchar(32) | 分拣单号 | - |
| transfer_state | tinyint | 转存状态 | 0=老回库, 1=需要转存, 2=转存完成 |
| complete_tally | tinyint | 完成理货 | 0=未完成, 1=完成, 2=跳过完成 |
| return_dessert | tinyint | 甜品是否回库 | 1=回库 |
| origin_car_id | int | 原车ID | - |
| create_time | datetime | 任务创建时间 | - |

## ext JSON 字段解析

`central_kitchen_car_task.ext` 存储任务的商品分拣明细，常见结构：

```json
[
  {
    "commodity_id": 123,
    "commodity_name": "宫保鸡丁",
    "qty": 5,
    "actual_qty": 4
  }
]
```

解析方式（MySQL 5.7+）：
```sql
JSON_EXTRACT(ext, '$[*].commodity_id')   -- 商品ID数组
JSON_EXTRACT(ext, '$[*].qty')            -- 计划分拣数量
JSON_EXTRACT(ext, '$[*].actual_qty')     -- 实际分拣数量
```

使用 `JSON_TABLE`（MySQL 8.0+）展开为行：
```sql
JSON_TABLE(t.ext, '$[*]' COLUMNS(
    commodity_id INT PATH '$.commodity_id',
    commodity_name VARCHAR(64) PATH '$.commodity_name',
    qty INT PATH '$.qty',
    actual_qty INT PATH '$.actual_qty'
)) AS jt
```

## 核心用途

| 分析场景 | 筛选条件 |
|---------|---------|
| 点位补货任务 | `task_type IN (4, 5, 6, 7)` |
| 已完成任务 | `state = 2` |
| 非跳过任务 | `is_jump != 1` |
| 回央厨任务 | `task_type = 8` |
| 央厨装车 | `task_type = 2` |
| 大货车 | `car.car_type = 1` |
| 小货车 | `car.car_type = 2` |
| Chill 车 | `car.is_chill = 1` |

## 常用关联

| 关联表 | JOIN 键 | 场景 |
|--------|--------|------|
| central_kitchen_car | `car_task.car_id = car.id` | 获取车牌号/车类型 |
| point | `car_task.point_id = point.id` | 获取点位名称 |
| central_kitchen_car_tallyman | `car.id = car_tallyman.car_id` | 获取司机/理货员 |
| central_kitchen_car_task_ext | `car_task.id = car_task_ext.task_id` | 获取清理时间 |
| central_kitchen_driver_time | `car_task.id = driver_time.task_id` | 获取延误详情 |
| commodity | `JSON_EXTRACT(ext, ...) = commodity.id` | 解析商品名 |

## Few-shot SQL

### 示例1: 每辆车每天补货效率（点位数 / 总耗时）

```sql
WITH daily_tasks AS (
    SELECT
        t.car_id,
        c.car_no,
        DATE(t.create_time) AS dt,
        t.shift_number,
        COUNT(DISTINCT t.point_id) AS point_cnt,
        SUM(CASE WHEN t.state = 2 AND t.is_jump != 1 THEN 1 ELSE 0 END) AS done_cnt,
        SUM(CASE WHEN t.is_jump = 1 THEN 1 ELSE 0 END) AS skip_cnt,
        MIN(t.outset_time) AS first_outset,
        MAX(t.finish_shelve) AS last_shelve
    FROM smart_cooker_sg.central_kitchen_car_task t
    JOIN smart_cooker_sg.central_kitchen_car c ON t.car_id = c.id
    WHERE t.task_type IN (4, 5)
      AND t.state = 2
      AND DATE(t.create_time) >= '{开始日期}'
      AND DATE(t.create_time) < '{结束日期}'
    GROUP BY t.car_id, c.car_no, DATE(t.create_time), t.shift_number
)
SELECT
    dt,
    car_no,
    shift_number,
    point_cnt,
    done_cnt,
    skip_cnt,
    TIMESTAMPDIFF(MINUTE, first_outset, last_shelve) AS total_minutes,
    ROUND(done_cnt / NULLIF(TIMESTAMPDIFF(MINUTE, first_outset, last_shelve), 0) * 60, 2) AS points_per_hour
FROM daily_tasks
ORDER BY dt, car_no, shift_number;
```

### 示例2: 行驶时间分析（出发→到达 vs Google 预估）

```sql
WITH travel AS (
    SELECT
        t.id AS task_id,
        c.car_no,
        c.car_type,
        p.name AS point_name,
        t.outset_time,
        t.arrive_time,
        TIMESTAMPDIFF(SECOND, t.outset_time, t.arrive_time) AS actual_seconds,
        t.google_map AS google_seconds,
        DATE(t.create_time) AS dt
    FROM smart_cooker_sg.central_kitchen_car_task t
    JOIN smart_cooker_sg.central_kitchen_car c ON t.car_id = c.id
    JOIN smart_cooker_sg.point p ON t.point_id = p.id
    WHERE t.task_type IN (4, 5)
      AND t.state = 2
      AND t.outset_time > '2020-01-01'
      AND t.arrive_time > '2020-01-01'
      AND t.google_map > 0
      AND DATE(t.create_time) >= '{开始日期}'
      AND DATE(t.create_time) < '{结束日期}'
)
SELECT
    dt,
    car_no,
    CASE car_type WHEN 1 THEN '大货车' WHEN 2 THEN '小货车' END AS car_type_name,
    point_name,
    ROUND(actual_seconds / 60, 1) AS actual_min,
    ROUND(google_seconds / 60, 1) AS google_min,
    ROUND((actual_seconds - google_seconds) / 60, 1) AS diff_min,
    ROUND(actual_seconds / NULLIF(google_seconds, 0), 2) AS ratio
FROM travel
ORDER BY dt, car_no, task_id;
```

### 示例3: 解析 ext JSON 获取每个任务的商品分拣明细

```sql
WITH task_detail AS (
    SELECT
        t.id AS task_id,
        c.car_no,
        p.name AS point_name,
        DATE(t.create_time) AS dt,
        jt.commodity_id,
        jt.commodity_name,
        jt.qty AS plan_qty,
        jt.actual_qty
    FROM smart_cooker_sg.central_kitchen_car_task t
    JOIN smart_cooker_sg.central_kitchen_car c ON t.car_id = c.id
    JOIN smart_cooker_sg.point p ON t.point_id = p.id,
    JSON_TABLE(t.ext, '$[*]' COLUMNS(
        commodity_id INT PATH '$.commodity_id',
        commodity_name VARCHAR(64) PATH '$.commodity_name',
        qty INT PATH '$.qty',
        actual_qty INT PATH '$.actual_qty'
    )) AS jt
    WHERE t.task_type IN (4, 5)
      AND t.state = 2
      AND t.ext IS NOT NULL
      AND t.ext != ''
      AND t.ext != '[]'
      AND DATE(t.create_time) >= '{开始日期}'
      AND DATE(t.create_time) < '{结束日期}'
)
SELECT
    dt,
    car_no,
    point_name,
    commodity_name,
    plan_qty,
    actual_qty,
    (plan_qty - COALESCE(actual_qty, 0)) AS diff_qty
FROM task_detail
ORDER BY dt, car_no, task_id, commodity_id;
```
