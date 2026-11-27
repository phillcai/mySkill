# 报表域（已预聚合）

> 库名：`smart_cooker_sg` | 系统预聚合的报表数据，覆盖点位日报/月报/小时报、商品销售报、用户支付报等
>
> **底层明细数据，未经审计，仅供参考。**
>
> 这些表是业务系统预聚合的汇总报表。在 ads/dws 层未命中时可作为补充数据源。
> 大多数分析场景应优先使用 ads/dws 层数据。

## 全部表清单（按版本分区）

### 最新版本（推荐）

| 表名 | 说明 | 使用频率 | 字段数 |
|------|------|---------|--------|
| report_point_day_v6 | 点位日报V6（最新） | 低(2) | 98 |
| report_point_month_v6 | 点位月报V6（最新） | 低(3) | 94 |
| report_point_hour_v4 | 点位小时报V4 | 低 | 22 |
| report_point_hour_YYYYMM | 点位小时级库存报表（**按年月分表**） | 低 | 16 |
| report_point_week | 点位周报 | 低 | 14 |
| report_commodity_day_v5 | 商品销售日报V5（最新） | 低 | 19 |
| report_commodity_hour_v4 | 销售商品小时报V4 | 低 | 17 |
| report_user_pay_log | 用户支付统计表 | 低 | 13 |
| report_new_user_pay_log | 用户新客支付统计表 | 低 | 28 |
| report_user_commodity_pay_log | 用户购买商品表 | 低 | 11 |
| report_new_user_commodity_pay_log | 用户新客商品统计表 | 低 | 11 |

### 历史版本（仅参考，优先使用最新版）

| 表名 | 说明 | 字段数 |
|------|------|--------|
| report_point_day | 点位日报（初版） | 51 |
| report_point_day_v2 | 点位日报V2 | 30 |
| report_point_day_v3 | 点位日报V3 | 39 |
| report_point_day_v4 | 点位日报V4 | 22 |
| report_point_day_v5 | 点位日报V5 | 59 |
| report_point_day_230911 | 点位日报（旧备份） | 50 |
| report_point_day_action_v3 | 点位UV日报V3 | 42 |
| report_point_hour | 点位小时报（初版） | 16 |
| report_point_month | 点位月报（初版） | 20 |
| report_point_month_v5 | 点位月报V5 | 79 |
| report_point_month_config | 点位月报配置 | 22 |
| report_company_month_config | 商户月报配置 | 45 |
| report_commodity_day | 商品销售日报（初版） | 26 |
| report_commodity_day_v2 | 商品销售日报V2 | 12 |


> 完整 schema 见 [_schemas.md](_schemas.md)

## 查询规则

### 必须遵守
- 所有表名必须带库名前缀：`smart_cooker_sg.表名`
- 底层数据**未经审计**，查询前必须获得用户明确确认
- 大表加 LIMIT，避免全表扫描
- 时间字段注意时区（UTC+8）
- 金额单位为**分**，展示时需 `/100`
- 优先使用最新版报表（v6/v5/v4），历史版本仅在需要回溯旧数据时使用
- 按年月分表（report_point_hour_YYYYMM）查询时，必须拼接年月后缀
- 跨月查询需 UNION ALL 多张分表

### 禁止事项
- 禁止执行 DDL/DML
- 禁止未经用户确认直接查底层表
- 禁止将底层数据作为「准确指标」输出（必须标注「仅供参考」）
