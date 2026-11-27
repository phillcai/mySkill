# ai_device_ext 设备扩展表

> 库名：`smart_cooker_sg` | 一行 = 一台设备的硬件配置 | 通过 `device_id` 1:1 关联 ai_device
>
> **底层明细数据，未经审计，仅供参考。**

## 表基本信息

| 属性 | 值 |
|------|-----|
| 表名 | `smart_cooker_sg.ai_device_ext` |
| SQL 引用数 | 255（超高频） |
| 数据粒度 | 一行 = 一台设备的扩展信息（与 ai_device 1:1） |
| 主键 | id（int），device_id 有唯一索引 |
| 数据量级 | 千级（与 ai_device 同量级） |
| 时间字段 | create_time、update_time |

## 核心字段

| 字段名 | 类型 | 说明 | 分析用途 |
|--------|------|------|---------|
| device_id | int | 设备id（UNI） | 1:1 关联 ai_device.id |
| battery_size | smallint | 电池最大容量 | 电池配置分析 |
| battery_remain | smallint | 电池剩余百分比 | 电池健康度监控 |
| battery_type | tinyint | 电池类型 | 1=德业, 2=万洋 |
| battery_limit | varchar(1000) | 限制配置 | 电池限制规则 |
| has_led_screen | tinyint | 是否有LED屏 | 0=否, 1=是 |
| has_battery | tinyint | 是否有电池 | 0=否, 1=是 |
| sim_card_type | tinyint | SIM卡类型 | 1=M1, 2=Singtel |
| sim_card_num | varchar(64) | SIM卡号 | SIM卡管理 |
| sim_card_signal | varchar(64) | 信号强度 | 网络质量分析 |
| sim_iccid | varchar(64) | ICCID | SIM卡唯一标识 |
| router_type | tinyint | 路由器品牌 | 0=其他, 1=四信, 2=智联物联 |
| router_sn_code | varchar(64) | 路由器SN号 | 路由器资产管理 |
| wifi_password | varchar(64) | WiFi密码 | 运维参考 |

## 重要说明

- **ai_device_ext 主要存储设备硬件配置**：电池、SIM卡、路由器信息
- **温度数据不在此表**：温度记录在 `ai_device_container_temperature` 表
- 与 ai_device 是严格 1:1 关系，通过 `device_id` 关联

## 其他字段

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | int | 自增主键 | NO | PRI |
| create_time | datetime | - | YES | - |
| update_time | datetime | - | YES | - |

## 常用指标

| 指标 | 业务含义 | 计算方式 |
|------|---------|---------|
| 电池设备占比 | 有电池的设备比例 | `SUM(has_battery) / COUNT(*)` |
| LED屏设备占比 | 有LED屏的设备比例 | `SUM(has_led_screen) / COUNT(*)` |
| SIM卡类型分布 | M1 vs Singtel 占比 | `GROUP BY sim_card_type` |
| 路由器品牌分布 | 各品牌路由器占比 | `GROUP BY router_type` |
| 低电量设备数 | 电池余量低于阈值的设备 | `COUNT(*) WHERE has_battery = 1 AND battery_remain < N` |

## 常用关联

| 关联表 | JOIN 键 | 场景 |
|--------|--------|------|
| ai_device | `device_id = id` | 获取设备名称/类型/点位（必须） |
| point | `ai_device.point_id = id` | 获取点位名称（需先 JOIN ai_device） |

## Few-shot SQL

### 示例1: 设备硬件配置汇总

```sql
WITH device_config AS (
    SELECT d.id AS device_id,
           d.name AS device_name,
           d.point_id,
           d.device_type,
           ext.has_battery,
           ext.has_led_screen,
           ext.battery_type,
           ext.battery_remain,
           ext.sim_card_type,
           ext.router_type
    FROM smart_cooker_sg.ai_device d
    JOIN smart_cooker_sg.ai_device_ext ext ON d.id = ext.device_id
    WHERE d.status = 1
      AND d.company_id = 1
)
SELECT
    CASE dc.device_type
        WHEN 1 THEN 'X系列'
        WHEN 2 THEN 'Y系列'
        WHEN 5 THEN 'Xmini'
        WHEN 7 THEN 'X1.5'
        WHEN 8 THEN '饮料机'
        WHEN 9 THEN '果昔'
        ELSE '未知'
    END AS 设备类型,
    COUNT(*) AS 设备数,
    SUM(dc.has_battery) AS 有电池数,
    SUM(dc.has_led_screen) AS 有LED屏数,
    ROUND(SUM(dc.has_battery) / COUNT(*), 2) AS 电池覆盖率,
    ROUND(SUM(dc.has_led_screen) / COUNT(*), 2) AS LED屏覆盖率
FROM device_config dc
GROUP BY dc.device_type
ORDER BY 设备数 DESC;
```

### 示例2: SIM卡类型分布

```sql
WITH sim_info AS (
    SELECT d.id AS device_id,
           d.name AS device_name,
           d.point_id,
           ext.sim_card_type,
           ext.sim_card_num,
           ext.sim_card_signal
    FROM smart_cooker_sg.ai_device d
    JOIN smart_cooker_sg.ai_device_ext ext ON d.id = ext.device_id
    WHERE d.status = 1
      AND d.company_id = 1
)
SELECT
    CASE si.sim_card_type
        WHEN 1 THEN 'M1'
        WHEN 2 THEN 'Singtel'
        ELSE '未设置'
    END AS SIM卡类型,
    COUNT(*) AS 设备数,
    ROUND(COUNT(*) / SUM(COUNT(*)) OVER (), 2) AS 占比
FROM sim_info si
GROUP BY si.sim_card_type
ORDER BY 设备数 DESC;
```

### 示例3: 电池设备列表（低电量预警）

```sql
WITH battery_devices AS (
    SELECT d.id AS device_id,
           d.name AS device_name,
           d.point_id,
           d.device_type,
           ext.battery_size,
           ext.battery_remain,
           ext.battery_type
    FROM smart_cooker_sg.ai_device d
    JOIN smart_cooker_sg.ai_device_ext ext ON d.id = ext.device_id
    WHERE d.status = 1
      AND d.company_id = 1
      AND ext.has_battery = 1
)
SELECT
    p.point_name AS 点位名称,
    bd.device_id,
    bd.device_name AS 设备名称,
    CASE bd.battery_type
        WHEN 1 THEN '德业'
        WHEN 2 THEN '万洋'
        ELSE '未知'
    END AS 电池品牌,
    bd.battery_size AS 电池容量,
    bd.battery_remain AS 剩余百分比,
    CASE
        WHEN bd.battery_remain >= 50 THEN '正常'
        WHEN bd.battery_remain >= 20 THEN '偏低'
        ELSE '告警'
    END AS 电量状态
FROM battery_devices bd
JOIN smart_cooker_sg.point p ON bd.point_id = p.id
WHERE p.is_monitor = 1
ORDER BY bd.battery_remain ASC
LIMIT 100;
```

## 查询注意事项

- `device_id` 是唯一索引，与 ai_device.id 严格 1:1
- 查询硬件配置时，通常需要 JOIN ai_device 获取设备类型和点位信息
- `has_battery = 0` 时，battery_size / battery_remain / battery_type 无实际意义
- 温度相关查询请使用 `ai_device_container_temperature` 表，而非本表
- SIM卡信号强度（sim_card_signal）为文本格式，比较时需注意类型转换
