# 宽表总览

> 当指标表未命中时，Agent 读取此文件确定该查哪张宽表。

## 选表决策树

```
用户要查什么？
│
├─ 订单 / 销售 / GMV / 客单价
│   └─ → [dws_order_wide.md](dws_order_wide.md)
│
├─ 用户转化率 / 整体转化率 / DAU / 活跃用户 / 漏斗 / 加购率 / 提单率
│   └─ → [dws_user_bhv.md](dws_user_bhv.md)
│
├─ 点位信息 / 点位筛选
│   └─ → [dws_point_wide.md](dws_point_wide.md)
│
├─ 用户画像 / 会员状态
│   └─ → [dws_user_wide.md](dws_user_wide.md)
│
├─ 分拣 / 上架 / 补货效率 / 运力
│   └─ → [dws_sorting_tasks.md](dws_sorting_tasks.md)
│
├─ 评价 / 评分 / 差评 / 食品安全
│   └─ → [dws_order_evaluate_commodity.md](dws_order_evaluate_commodity.md)
│
├─ session转化率 / 缺货率 / Session数 / 菜品充足度 / 商品曝光 / 活跃session数
│   └─ → [dws_point_session_log.md](dws_point_session_log.md)
│
├─ 会员订阅 / 续费率 / 会员取消 / 积分 / 会员收入
│   └─ → 无 dws 宽表覆盖，直接跳到 SKILL.md 第三步 → 底层明细 member/ 域
│
└─ 以上都不匹配 → 返回 SKILL.md 第三步（记录未命中）
```

## 宽表清单

| 主题域 | 表名 | 数据库 | 粒度 | 分区键 | 更新频率 | 文档 |
|--------|------|--------|------|--------|---------|------|
| 订单 | dws_order_wide | smart_cooker_dws | 一行一商品 | dt | T+1 | [dws_order_wide.md](dws_order_wide.md) |
| 用户行为 | dws_user_bhv | smart_cooker_dws | 一行一用户一天 | dt | T+1 | [dws_user_bhv.md](dws_user_bhv.md) |
| 用户画像 | dws_user_wide | smart_cooker_dws | 一行一用户(快照) | dt | T+1 | [dws_user_wide.md](dws_user_wide.md) |
| 点位 | dws_point_wide | smart_cooker_dws | 一行一点位(快照) | dt | 日更新 | [dws_point_wide.md](dws_point_wide.md) |
| 分拣补货 | dws_sorting_tasks | smart_cooker_dws | 一行一点位一次分拣 | 无(按时间过滤) | T+1 | [dws_sorting_tasks.md](dws_sorting_tasks.md) |
| 评价 | dws_order_evaluate_commodity | smart_cooker_dws | 一行一商品评价 | 无(按时间过滤) | T+1 | [dws_order_evaluate_commodity.md](dws_order_evaluate_commodity.md) |
| 点位Session | dws_point_session_log | smart_cooker_dws | 一行一次Session | 无(按时间过滤) | T+1 | [dws_point_session_log.md](dws_point_session_log.md) |

## 公共规则

1. **统一库名**：所有宽表统一查 `smart_cooker_dws` 库
2. **必须带分区键**：有 dt 分区的表，查询 WHERE 必须包含 dt 条件
3. **金额字段**：dws_order_wide 的 `product_price`（GMV/原价）和 `dish_pay_price`（实付/实收）均为**元**（SGD），直接 SUM 不需要 /100
4. **快照表查最新**：dws_point_wide、dws_user_wide 等快照表必须加 `dt = DATE_SUB(CURDATE(), INTERVAL 1 DAY)` 获取最新数据（⚠️ 禁止用 `dt IN (SELECT MAX(dt) ...)`，ADB 自引用子查询结果不完整）
