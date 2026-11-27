# ai_device 智能零售柜主表

> 库名：`smart_cooker_sg` | 一行 = 一台设备 | 通过 `id` 关联所有设备子表，通过 `point_id` 关联点位
>
> **底层明细数据，未经审计，仅供参考。**

## 表基本信息

| 属性 | 值 |
|------|-----|
| 表名 | `smart_cooker_sg.ai_device` |
| SQL 引用数 | 314（超高频） |
| 数据粒度 | 一行 = 一台设备 |
| 主键 | id（int） |
| 数据量级 | 千级 |
| 时间字段 | create_time（创建时间）、heartbeat_time（心跳时间）、error_time（异常时间） |

## 核心字段

| 字段名 | 类型 | 说明 | 分析用途 |
|--------|------|------|---------|
| id | int | 设备id（主键） | 关联所有子表的 device_id |
| name | varchar(64) | 设备名字 | 展示/筛选 |
| status | int | 设备状态 | 0=未激活, 1=已激活（正常运行）, -1=异常 |
| device_type | int | 设备类型 | 0=未知款, 1=X系列, 2=Y系列, 5=Xmini, 7=X1.5, 8=饮料机, 9=果昔 |
| point_id | int | 点位id（MUL） | 关联 point.id，获取点位名称/区域 |
| company_id | int | 商户id | 1=新加坡主体 |
| spice_cabinet_type | tinyint | 调料柜类型 | 1=旧五易调料柜, 2=赤普调料柜, 3=伍易调料柜, 4=赤普饮料柜, **5=自研冷食柜(Chill Spark)** |
| heartbeat_time | timestamp | 心跳时间 | 判断设备是否在线（与当前时间差值） |
| version_code | varchar(32) | app版本号 | 版本分布分析 |
| firmware_version | varchar(200) | 炒菜固件版本号 | 固件升级追踪 |
| error_code | int | 异常码 | 0=默认正常, 1=主控异常 |
| error_time | timestamp | 异常发生时间 | 异常持续时间分析 |
| payment_type | tinyint | 支付方式 | 9=adyen, 12=nets, 14=ascan |
| device_code | varchar(32) | 设备编码 | 唯一标识 |
| imei | varchar(64) | 设备imei码 | 硬件唯一标识 |

## device_type 枚举详解

| 值 | 设备类型 | 说明 |
|----|---------|------|
| 0 | 未知款 | 历史数据或未分类 |
| 1 | X系列 | 第一代热食机 |
| 2 | Y系列 | 第二代热食机 |
| 5 | Xmini | 小型热食机 |
| 7 | X1.5 | X系列升级版 |
| 8 | 饮料机 | 冷食/饮料售卖柜（Chill Spark 也是此类型） |
| 9 | 果昔 | 果昔机 |

## spice_cabinet_type 枚举详解

| 值 | 类型 | 说明 |
|----|------|------|
| 1 | 旧五易调料柜 | 老款调料柜 |
| 2 | 赤普调料柜 | - |
| 3 | 伍易调料柜 | 新款 |
| 4 | 赤普饮料柜 | - |
| **5** | **自研冷食柜** | **即 Chill Spark，必须同时满足 device_type=8** |

## Chill Spark 设备判断

> **核心规则**：Chill Spark 设备 = `spice_cabinet_type = 5 AND device_type = 8`
>
> 在 Chill Spark 场景下，需额外排除盒菜：搭配商品表使用 `commodity_type != '1'`

## 其他字段

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| bind_time | timestamp | - | YES | - |
| create_time | timestamp | - | NO | - |
| update_time | timestamp | - | NO | - |
| device_key | varchar(32) | 设备密钥 | YES | - |
| tmp_id | int | 绑定的模板id | NO | - |
| drink_tmp_id | int | 饮料机模板id | NO | - |
| self_tmp_id | int | 内置调料模板id | NO | - |
| temp_type | int | 发热仓温度 0:240度 1:280度 | YES | - |
| package_type | int | 0:不分包 1:2个一包不能两菜，2:2个一包任意 | YES | - |
| has_microwave | tinyint | 0:无微波仓，1:有微波仓 | YES | - |
| cook_num | tinyint | 炒菜仓数量 | NO | - |
| weibo_num | tinyint | 微波仓数量 | NO | - |
| pack_num | tinyint | 打包仓数 | NO | - |
| putout_num | tinyint | 出餐口类型 1:普通（1.2）2:滑道 3:滑道带检测 | NO | - |
| buffer_num | tinyint | 缓冲仓数 | NO | - |
| system_password | varchar(32) | 设备设置页面密码 | NO | - |
| main_version | varchar(64) | 主控版本 | YES | - |
| pay_device | varchar(32) | 支付设备号 | YES | - |
| wechat_qr | varchar(256) | 微信小程序二维码 | YES | - |
| magnetic_num | tinyint | 电磁仓数 | NO | - |
| open_config_sync | tinyint | 是否开启配置同步 0：不开启 1：开启 | YES | - |
| pack_type | int | 打包仓类型 1弹簧装置,2电动装置 3:xmini | NO | - |
| power_control | tinyint | 电量控制 | YES | - |
| device_number | varchar(32) | 设备唯一码 | YES | - |
| device_version | varchar(32) | 硬件版本 | YES | - |
| temporary_num | tinyint | 暂存仓数 | NO | - |
| output_tableware_num | tinyint | 出餐具口数 | NO | - |
| single_cabinet_version | varchar(64) | 丰巢柜版本 | NO | - |
| spice_cabinet_version | varchar(64) | 调料柜版本 | NO | - |
| wave_type | int | 微波类型 1:固定功率 2:非固定功率 | YES | - |
| is_multi_channel | int | 双微波组合货道机器 | YES | - |
| last_ip | varchar(64) | 最后活跃ip | YES | - |
| control_system | tinyint | 控制系统 0:默认mcu控制 1:app控制 | NO | - |
| control_stock | tinyint | 控制库存 0:默认服务端控制 1:app控制 | NO | - |

## 常用指标

| 指标 | 业务含义 | 计算方式 |
|------|---------|---------|
| 设备总数 | 某商户下设备总量 | `COUNT(*) WHERE status = 1` |
| 设备类型分布 | 各类型设备占比 | `GROUP BY device_type` |
| Chill Spark 设备数 | 自研冷食柜数量 | `COUNT(*) WHERE spice_cabinet_type = 5 AND device_type = 8` |
| 离线设备数 | 心跳超过 N 分钟的设备 | `COUNT(*) WHERE TIMESTAMPDIFF(MINUTE, heartbeat_time, NOW()) > N` |
| 异常设备数 | 当前有异常的设备 | `COUNT(*) WHERE error_code != 0` |

## 常用关联

| 关联表 | JOIN 键 | 场景 |
|--------|--------|------|
| ai_device_ext | `id = device_id` | 获取电池/SIM/路由器信息（1:1） |
| point | `point_id = id` | 获取点位名称/区域 |
| ai_device_container | `id = device_id` | 获取子柜信息 |
| ai_device_container_temperature | `id = device_id` | 获取温度记录 |
| ai_device_screen | `id = device_id` | 获取点餐屏信息 |
| device_cook_record | `device_number = device_number` | 获取炒制记录 |
| device_fault_log | `id = device_id` | 获取故障日志 |
| device_error_log | `id = device_id` | 获取Ping异常日志 |

## Few-shot SQL

### 示例1: 分点位设备列表（JOIN point）

```sql
WITH active_devices AS (
    SELECT d.id AS device_id,
           d.name AS device_name,
           d.device_type,
           d.spice_cabinet_type,
           d.status,
           d.heartbeat_time,
           d.point_id
    FROM smart_cooker_sg.ai_device d
    WHERE d.status = 1
      AND d.company_id = 1
)
SELECT
    p.point_name AS 点位名称,
    ad.device_id,
    ad.device_name AS 设备名称,
    CASE ad.device_type
        WHEN 1 THEN 'X系列'
        WHEN 2 THEN 'Y系列'
        WHEN 5 THEN 'Xmini'
        WHEN 7 THEN 'X1.5'
        WHEN 8 THEN '饮料机'
        WHEN 9 THEN '果昔'
        ELSE '未知'
    END AS 设备类型,
    ad.heartbeat_time AS 最近心跳
FROM active_devices ad
JOIN smart_cooker_sg.point p ON ad.point_id = p.id
WHERE p.is_monitor = 1
ORDER BY p.point_name, ad.device_id;
```

### 示例2: Chill Spark 设备点位筛选

```sql
WITH chill_spark AS (
    SELECT d.id AS device_id,
           d.name AS device_name,
           d.point_id,
           d.status,
           d.heartbeat_time,
           d.version_code
    FROM smart_cooker_sg.ai_device d
    WHERE d.spice_cabinet_type = 5
      AND d.device_type = 8
      AND d.company_id = 1
)
SELECT
    p.point_name AS 点位名称,
    p.point_district AS 邮区,
    cs.device_id,
    cs.device_name AS 设备名称,
    CASE cs.status
        WHEN 1 THEN '正常'
        WHEN 0 THEN '未激活'
        WHEN -1 THEN '异常'
    END AS 设备状态,
    cs.version_code AS App版本,
    cs.heartbeat_time AS 最近心跳
FROM chill_spark cs
JOIN smart_cooker_sg.point p ON cs.point_id = p.id
WHERE p.is_monitor = 1
ORDER BY p.point_name;
```

### 示例3: 设备离线检测（heartbeat_time 与当前时间差）

```sql
WITH device_heartbeat AS (
    SELECT d.id AS device_id,
           d.name AS device_name,
           d.device_type,
           d.point_id,
           d.heartbeat_time,
           TIMESTAMPDIFF(MINUTE, d.heartbeat_time, NOW()) AS offline_minutes
    FROM smart_cooker_sg.ai_device d
    WHERE d.status = 1
      AND d.company_id = 1
)
SELECT
    p.point_name AS 点位名称,
    dh.device_id,
    dh.device_name AS 设备名称,
    CASE dh.device_type
        WHEN 1 THEN 'X系列'
        WHEN 2 THEN 'Y系列'
        WHEN 5 THEN 'Xmini'
        WHEN 7 THEN 'X1.5'
        WHEN 8 THEN '饮料机'
        WHEN 9 THEN '果昔'
        ELSE '未知'
    END AS 设备类型,
    dh.heartbeat_time AS 最近心跳,
    dh.offline_minutes AS 离线分钟数,
    CASE
        WHEN dh.offline_minutes <= 10 THEN '在线'
        WHEN dh.offline_minutes <= 30 THEN '短暂离线'
        WHEN dh.offline_minutes <= 120 THEN '离线'
        ELSE '长时间离线'
    END AS 在线状态
FROM device_heartbeat dh
JOIN smart_cooker_sg.point p ON dh.point_id = p.id
WHERE p.is_monitor = 1
  AND dh.offline_minutes > 10
ORDER BY dh.offline_minutes DESC
LIMIT 100;
```

## 查询注意事项

- 金额字段单位为**分**，展示时 `/100`
- Chill Spark 设备判断：`spice_cabinet_type = 5 AND device_type = 8`（两个条件缺一不可）
- `heartbeat_time` 判断设备在线状态，超过 10 分钟无心跳通常视为离线
- 设备与点位是多对一关系（一个点位可有多台设备）
- `device_number` 是设备唯一码，`device_code` 是设备编码，两者均可唯一标识设备
- 炒制记录通过 `device_number`（非 `id`）关联 device_cook_record
