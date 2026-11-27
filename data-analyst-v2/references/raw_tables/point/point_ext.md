# point_ext 点位扩展表

> 库名：`smart_cooker_sg` | 一行 = 一个点位的扩展属性 | 通过 `point_id` 与 point 表 1:1 关联
>
> **底层明细数据，未经审计，仅供参考。**

## 表基本信息

| 属性 | 值 |
|------|-----|
| 表名 | `smart_cooker_sg.point_ext` |
| SQL 引用数 | 100（高频） |
| 数据粒度 | 一行 = 一个点位 |
| 主键 | id（bigint unsigned） |
| 唯一键 | point_id（UNI） |
| 数据量级 | 千级（与 point 表 1:1） |
| 时间字段 | create_time（创建时间）、update_time（更新时间） |

## 核心字段

| 字段名 | 类型 | 说明 | 分析用途 |
|--------|------|------|---------|
| point_id | int | 点位id（唯一） | 关联 point.id |
| point_type | tinyint | 点位类型枚举（见下方） | 按场景类型分组 |
| point_size | tinyint | 点位规模 1:大 2:中 3:小 | 按规模分组、缺货满配标准 |
| is_esg | tinyint | 是否ESG 0:否 1:是 | ESG 筛选 |
| open_date | date | 开业日期 | 新开点位分析、营业天数计算 |
| operating_cost | int | 运营成本：设备租赁(分/月) | 成本分析 |
| logistic_cost | int | 物流成本(分/盒菜) | 单盒成本 |
| location_leasing_cost | int | 位置租赁成本(分/月) | 场地成本 |
| utility_cost | int | 水电成本(分/月) | 水电分析 |
| utility_cost_type | int | 水电收费方式 0:固定 1:读我们表 2:读对方表 3:不收费 | 成本分类 |
| sale_commission_cost | int | 销售提成成本(百分比/月) | 提成分析 |
| machine_depreciation_cost | int | 设备折旧成本 | 折旧计算 |
| fiexed_cost | int | 固定成本 | 固定成本核算 |
| sales | varchar(32) | 所属Sales | 按 Sales 分组 |
| bd_sales | varchar(32) | 所属BD | 按 BD 分组 |

## point_type 枚举详细说明

| point_type | 类型名称 | 场景特征 |
|-----------|---------|---------|
| 3 | 商业空间 - 中央商务区（CBD） | 白领午餐、工作日高峰 |
| 7 | 宗教场所 | 特定时段、清真需求 |
| 8 | 住宅 - 私人公寓 | 全天候、晚餐为主 |
| 9 | 学校 - 中学 | 午餐时段集中、假期低谷 |
| 10 | 学校 - 大学/理工学院/国际学校 | 午晚餐、假期低谷 |
| 11 | 政府 - 机构 | 工作日午餐 |
| 12 | 政府 - 医院 | 全天候、24小时 |
| 13 | 政府 - 军事 | 特殊管理、通行证需求 |
| 14 | 住宅 - 政府组屋（HDB） | 全天候、晚餐为主 |
| 15 | 交通枢纽 - 地铁/巴士转换站 | 通勤时段、高流量 |
| 16 | 商业空间 - 工厂 | 午餐为主、工作日 |
| 17 | 酒店/服务公寓/共居空间 | 全天候 |
| 18 | 医院 - 私立 | 全天候 |
| 19 | 私人机构 | 工作日为主 |
| 20 | 交通枢纽 - 渡轮码头/机场 | 全天候、高流量 |
| 21 | 24小时工作场所 | 全天候、夜间需求 |

### 常用分组简写

| 分组 | 对应 point_type |
|------|----------------|
| 学校 | 9, 10 |
| 住宅 | 8, 14 |
| 政府/医院 | 11, 12, 13 |
| 办公/商业 | 3, 16 |
| 交通枢纽 | 15, 20 |

## 其他字段

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| id | bigint unsigned | id | NO | PRI |
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |
| near_point | tinyint | 附近是否多点位 1:多点位 | NO | - |
| order_pre | varchar(32) | 附近多点位 订单前缀 | YES | - |
| holiday_status | tinyint | 休假状态 1正常营业 2部分休假 3休假中 | NO | - |
| day7_avg_dish_cnt | int | 7日平均销量 | YES | - |
| car_type_limit | int | 0:不限制 1:限制小车 2:限制大车 | YES | - |
| need_passport | tinyint | 是否需要通行证 0:否 1:是 | NO | - |
| has_led_screen | tinyint | 是否有LED屏 1:有 | NO | - |
| new_power_cost | int | 拉电成本 | YES | - |
| device_install_cost | int | 设备安装成本 | YES | - |
| device_move_cost | int | 设备移动成本 | YES | - |
| security_deposit | int | 保证金(分) | YES | - |
| restock_remark | varchar(255) | 补货备注 | NO | - |
| restock_contacts | varchar(255) | 补货联系人 | NO | - |
| restock_escort | varchar(255) | 补货随行人 | NO | - |
| first_stock_time | datetime | 首次补货时间 | YES | - |

## 核心用途

| 场景 | 说明 |
|------|------|
| 点位维度分析 | 按 point_type（场景类型）或 point_size（大中小）分组统计 |
| 成本核算 | 计算单点位月度总成本（租赁+水电+物流+折旧+固定） |
| 新开点位趋势 | 按 open_date 统计每月新开点位数及 ramp-up 曲线 |
| 缺货率满配标准 | point_size 决定缺货率计算的满配 SKU 数 |
| Sales/BD 绩效 | 按 sales 或 bd_sales 分组统计销售业绩 |

## Few-shot SQL

### 示例1: 分点位类型统计（按 point_type 分组）

```sql
WITH point_stats AS (
    SELECT
        pe.point_type,
        CASE pe.point_type
            WHEN 3  THEN '商业空间-CBD'
            WHEN 8  THEN '住宅-私人公寓'
            WHEN 9  THEN '学校-中学'
            WHEN 10 THEN '学校-大学/理工'
            WHEN 14 THEN '住宅-组屋'
            WHEN 16 THEN '商业空间-工厂'
            ELSE CONCAT('类型', pe.point_type)
        END AS point_type_name,
        COUNT(*) AS 点位数,
        SUM(CASE WHEN pe.point_size = 1 THEN 1 ELSE 0 END) AS 大点位数,
        SUM(CASE WHEN pe.point_size = 2 THEN 1 ELSE 0 END) AS 中点位数,
        SUM(CASE WHEN pe.point_size = 3 THEN 1 ELSE 0 END) AS 小点位数
    FROM smart_cooker_sg.point p
    INNER JOIN smart_cooker_sg.point_ext pe ON p.id = pe.point_id
    WHERE p.is_monitor = 1
      AND p.is_test = 0
    GROUP BY pe.point_type
)
SELECT *
FROM point_stats
ORDER BY 点位数 DESC;
```

### 示例2: 点位成本分析

```sql
WITH point_cost AS (
    SELECT
        p.point_name,
        pe.point_type,
        pe.point_size,
        ROUND(pe.location_leasing_cost / 100, 2) AS 场地租赁_SGD,
        ROUND(pe.utility_cost / 100, 2) AS 水电_SGD,
        ROUND(pe.operating_cost / 100, 2) AS 运营成本_SGD,
        ROUND(pe.machine_depreciation_cost / 100, 2) AS 折旧_SGD,
        ROUND(pe.fiexed_cost / 100, 2) AS 固定成本_SGD,
        ROUND((pe.location_leasing_cost + pe.utility_cost + pe.operating_cost
             + pe.machine_depreciation_cost + pe.fiexed_cost) / 100, 2) AS 月度总成本_SGD
    FROM smart_cooker_sg.point p
    INNER JOIN smart_cooker_sg.point_ext pe ON p.id = pe.point_id
    WHERE p.is_monitor = 1
      AND p.is_test = 0
)
SELECT *
FROM point_cost
ORDER BY 月度总成本_SGD DESC;
```

### 示例3: 新开点位趋势（按 open_date）

```sql
WITH monthly_open AS (
    SELECT
        DATE_FORMAT(pe.open_date, '%Y-%m') AS 月份,
        COUNT(*) AS 新开点位数,
        SUM(CASE WHEN pe.point_size = 1 THEN 1 ELSE 0 END) AS 大点位,
        SUM(CASE WHEN pe.point_size = 2 THEN 1 ELSE 0 END) AS 中点位,
        SUM(CASE WHEN pe.point_size = 3 THEN 1 ELSE 0 END) AS 小点位
    FROM smart_cooker_sg.point p
    INNER JOIN smart_cooker_sg.point_ext pe ON p.id = pe.point_id
    WHERE p.is_test = 0
      AND pe.open_date >= '{开始日期}'
      AND pe.open_date < '{结束日期}'
    GROUP BY DATE_FORMAT(pe.open_date, '%Y-%m')
)
SELECT
    月份,
    新开点位数,
    大点位, 中点位, 小点位,
    SUM(新开点位数) OVER (ORDER BY 月份) AS 累计点位数
FROM monthly_open
ORDER BY 月份;
```

## 查询注意事项

- **point_size 编码注意**：1=大点位、2=中点位、3=小点位（数字越小点位越大，容易混淆）
- **成本字段单位为分**，展示时需 `/100` 转换为 SGD
- **open_date 可能为空**：部分历史点位无开业日期记录
- **与 point 表 1:1 关联**：`point_ext.point_id` 有唯一索引（UNI）
- 推荐优先使用 `dws_point_wide` 宽表，该表已将 point 和 point_ext 合并，且包含 `point_type_name` 等衍生字段
