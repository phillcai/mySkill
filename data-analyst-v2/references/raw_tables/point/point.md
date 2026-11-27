# point 点位主表

> 库名：`smart_cooker_sg` | 一行 = 一个点位 | 通过 `id` 关联所有点位子表和订单表
>
> **底层明细数据，未经审计，仅供参考。**

## 表基本信息

| 属性 | 值 |
|------|-----|
| 表名 | `smart_cooker_sg.point` |
| SQL 引用数 | 596（超高频） |
| 数据粒度 | 一行 = 一个点位 |
| 主键 | id（bigint unsigned） |
| 数据量级 | 千级 |
| 时间字段 | create_time（创建时间）、update_time（更新时间） |

## 核心字段

| 字段名 | 类型 | 说明 | 分析用途 |
|--------|------|------|---------|
| id | bigint unsigned | 点位ID（主键） | 关联所有子表和订单表的 point_id |
| point_name | varchar(128) | 点位名称 | 分组/筛选/展示 |
| short_name | varchar(64) | 点位简称 | 报表展示用 |
| status | int | 状态 1:营业中 2:停业 | 筛选营业中点位 |
| point_district | varchar(32) | 点位邮区 | 按区域分组 |
| point_address | varchar(255) | 点位地址 | 展示/定位 |
| company_id | int | 商户id | 1=新加坡主体 |
| menu_id | int | 菜单id | 关联 menu_commodity 获取菜单商品 |
| is_monitor | int | 是否监控 1:监控 | 排除非监控点位（核心筛选） |
| longitude | float | 经度 | 地理分析 |
| latitude | float | 纬度 | 地理分析 |
| is_smart | tinyint | 是否无人模式 1:无人 | 区分运营模式 |
| payment_type | tinyint | 支付方式 | 0:刷卡 9:adyen终端 10:adyen线上 等 |
| order_mode | int | 订单模式 1:正常 2:测试 | 排除测试点位 |
| is_test | tinyint | 是否测试 0:真实 1:测试 | 排除测试点位 |
| is_show | tinyint | 是否显示 0:隐藏 1:显示 | App 可见性 |
| tax_rate | float | 税率 | 税费计算 |
| tag_id | varchar(64) | 标签id 逗号分割 1:outsiders | 点位标签筛选 |
| open_status | int | 开业状态 1:审核中 2:安装中 3:待开业 4:开业中 5:已关店 | 点位生命周期分析 |
| is_halal | tinyint | 是否清真 1:是 2:否 | 清真分类 |
| father_id | int | 0默认 -1聚合点位 >0父点位id | 父子点位聚合分析 |

## 其他字段

| 字段名 | 类型 | 说明 | 可空 | 键 |
|--------|------|------|------|-----|
| create_time | datetime | 创建时间 | NO | - |
| update_time | datetime | 更新时间 | YES | - |
| detailed_location | varchar(255) | 地址详情 | YES | - |
| investor_id | int | 投资商id | NO | - |
| alarm_email | varchar(2000) | 异常报警邮箱 | YES | - |
| order_mode_time | datetime | 模式切换时间 | NO | - |
| ticket_image | varchar(256) | 小票图 | YES | - |
| package_style | tinyint | 打包风格 0:菜菜 1:菜饭 | NO | - |
| menu_style | tinyint | 菜单风格 0:只按分类 1:新增售罄 | NO | - |
| screen_style | int | 点餐屏首页 0:广告页 1:菜单页 | YES | - |
| online_order | tinyint | 是否在线点餐 0:线上和线下 1:仅线下 | NO | - |
| order_notify_email | varchar(256) | 订单通知邮箱 | YES | - |
| open_booked | tinyint | 1:开放预约 其他关闭 | YES | - |
| ad_style | int | 广告屏模板 0全屏 1上下分屏 | NO | - |
| pickup_type | int | 0:自动出餐 1:取餐码取调料 2:取餐码+扫码取调料 | NO | - |
| address_image | varchar(256) | 地址图片 | YES | - |
| print_receipt | tinyint | 打印小票 1需要打印 | NO | - |
| spice_cabinet_status | tinyint | 调料柜状态 0:上架 1:下架 | NO | - |
| code_door_enable_status | tinyint | 冷柜门信号启用状态 0:启用 1:禁用 | NO | - |
| is_delete | tinyint | 是否删除 0:否 1:是 | NO | - |
| spice_cabinet_postion | int | 调料柜位置 0:右 1:左 | YES | - |
| is_show_investor | tinyint | 是否对投资商展示 0:否 1:是 | NO | - |
| create_user_name | varchar(64) | 创建人 | NO | - |
| update_user_name | varchar(64) | 最后操作人 | NO | - |

## 核心用途

| 场景 | 说明 |
|------|------|
| 点位维度分组 | 按点位名称、邮区、类型分组统计订单/销售 |
| 点位筛选 | 按名称模糊匹配、按状态/区域筛选 |
| 点位基础信息查询 | JOIN point_ext 获取类型/规模/成本 |
| 地理分析 | 按经纬度计算距离、区域分布 |
| 菜单关联 | 通过 menu_id JOIN menu_commodity 获取菜单商品列表 |
| 父子点位聚合 | father_id > 0 的点位聚合到父点位统计 |

## 常用 JOIN 模式

| 关联表 | JOIN 键 | 场景 |
|--------|--------|------|
| order | `point.id = order.point_id` | 获取点位的订单数据 |
| point_ext | `point.id = point_ext.point_id` | 获取点位类型、规模、成本（1:1） |
| menu_commodity | `point.menu_id = menu_commodity.menu_id` | 获取点位菜单商品列表 |
| point_close_log | `point.id = point_close_log.point_id` | 获取停业记录 |
| point_session_log | `point.id = point_session_log.point_id` | 获取 Session 数据 |
| dws_point_wide | `point.id = dws_point_wide.id` | 宽表维度关联（推荐优先用宽表） |

## 关键筛选条件

| 场景 | WHERE 条件 | 说明 |
|------|-----------|------|
| 排除非监控点位 | `is_monitor = 1` | 最常用，排除停业/测试/内部点位 |
| 排除测试点位 | `is_test = 0` | 排除测试数据 |
| 仅营业中 | `status = 1` | 排除停业点位 |
| 正常模式 | `order_mode = 1` | 排除测试下单模式 |
| 排除已知测试 | `id NOT IN (已知测试点位列表)` | 结合业务维护的测试列表 |

## Few-shot SQL

### 示例1: 点位基础信息查询（JOIN point_ext 获取类型/规模）

```sql
WITH point_info AS (
    SELECT
        p.id AS point_id,
        p.point_name,
        p.status,
        p.point_district,
        p.point_address,
        pe.point_type,
        CASE pe.point_type
            WHEN 3  THEN '商业空间-CBD'
            WHEN 9  THEN '学校-中学'
            WHEN 10 THEN '学校-大学/理工'
            WHEN 14 THEN '住宅-组屋'
            WHEN 16 THEN '商业空间-工厂'
            ELSE CONCAT('类型', pe.point_type)
        END AS point_type_name,
        CASE pe.point_size
            WHEN 1 THEN '大'
            WHEN 2 THEN '中'
            WHEN 3 THEN '小'
        END AS point_size_name,
        pe.open_date,
        pe.sales,
        pe.bd_sales
    FROM smart_cooker_sg.point p
    INNER JOIN smart_cooker_sg.point_ext pe ON p.id = pe.point_id
    WHERE p.is_monitor = 1
      AND p.is_test = 0
)
SELECT *
FROM point_info
ORDER BY point_name;
```

### 示例2: 分点位销售统计（JOIN order）

```sql
WITH daily_sales AS (
    SELECT
        o.point_id,
        DATE(o.create_time) AS dt,
        COUNT(DISTINCT o.order_no) AS 订单数,
        ROUND(SUM(o.paid) / 100, 2) AS 实付金额_SGD
    FROM smart_cooker_sg.`order` o
    WHERE o.order_mode = 1
      AND o.status IN (7, 8)
      AND o.company_id = 1
      AND DATE(o.create_time) >= '{开始日期}'
      AND DATE(o.create_time) < '{结束日期}'
    GROUP BY o.point_id, DATE(o.create_time)
)
SELECT
    p.point_name,
    ds.dt,
    ds.订单数,
    ds.实付金额_SGD
FROM daily_sales ds
INNER JOIN smart_cooker_sg.point p
    ON ds.point_id = p.id
WHERE p.is_monitor = 1
  AND p.is_test = 0
ORDER BY p.point_name, ds.dt;
```

### 示例3: 点位筛选（按名称模糊匹配）

```sql
SELECT
    p.id AS point_id,
    p.point_name,
    p.point_address,
    p.status,
    pe.point_type,
    pe.point_size,
    pe.open_date
FROM smart_cooker_sg.point p
LEFT JOIN smart_cooker_sg.point_ext pe ON p.id = pe.point_id
WHERE p.is_monitor = 1
  AND p.is_test = 0
  AND p.point_name LIKE CONCAT('%', '{{point_name}}', '%')
ORDER BY p.point_name;
```

## 查询注意事项

- `point` 不是保留字，无需反引号；但 `order` 表需要反引号 `` `order` ``
- `is_monitor = 1` 是最常用的筛选条件，几乎所有业务查询都应加上
- `father_id > 0` 表示该点位是子点位，聚合分析时需合并到父点位
- `father_id = -1` 表示聚合点位本身（用于展示聚合视图）
- 点位数据量较小（千级），可直接全表扫描，无需特别优化
- 推荐优先使用 `dws_point_wide` 宽表获取点位维度信息，底层表仅在宽表字段不足时使用
