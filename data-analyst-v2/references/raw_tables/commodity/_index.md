# 商品域

> 库名：`smart_cooker_sg` | 商品信息、套餐、推荐、菜单、价格策略
>
> **底层明细数据，未经审计，仅供参考。**

## 表间关联关系

```
commodity (商品主表)
├── commodity_extend          ← ON commodity.id = commodity_id     (成分/营养/过敏)
├── commodity_image           ← ON commodity.id = commodity_id     (商品图片)
├── commodity_meal            ← ON commodity.id = meal_id          (套餐子商品)
├── commodity_spices          ← ON commodity.id = commodity_id     (搭配调料)
├── commodity_recommend       ← ON commodity.id = commodity_id     (推荐商品-旧)
├── commodity_recommend_new   ← ON commodity.id = commodity_id     (推荐商品-新)
├── commodity_repurchase_adjusted ← ON commodity.id = commodity_id (复购/评分)
├── commodity_update_log      ← ON commodity.id = commodity_id     (修改记录)
├── commodity_virtual_events  ← ON commodity.id = commodity_id     (虚拟商品事件)
└── commodity_virtual_soldout_users ← ON commodity.id = commodity_id (虚拟商品售罄)

menu_commodity (菜单商品桥接表)
├── menu           ← ON menu_commodity.menu_id = menu.id          (菜单信息)
├── commodity      ← ON menu_commodity.commodity_id = commodity.id (商品信息)
├── menu_category  ← ON menu_commodity.menu_category_id = menu_category.id (菜单分类)
└── menu_point     ← ON menu_commodity.menu_id = menu_point.menu_id (点位-菜单关系)

menu (菜单表)
├── menu_commodity        ← ON menu.id = menu_id
├── menu_point            ← ON menu.id = menu_id        (点位授权)
├── menu_price_strategy   ← ON menu.id = menu_id        (价格策略)
└── menu_restriction      ← ON menu.id = menu_id        (销售限制)

price_strategy (价格策略)
└── menu_price_strategy   ← ON price_strategy.id = price_strategy_id
```

## 高/中频表（独立文档）

| 表名 | 说明 | SQL 引用数 | 使用频率 | 详细文档 |
|------|------|-----------|---------|---------|
| commodity | 商品库（核心字典表） | 9 | 高 | [commodity.md](commodity.md) |
| menu_commodity | 菜单商品表（桥接） | 23 | 高 | [menu_commodity.md](menu_commodity.md) |
| commodity_repurchase_adjusted | 商品复购调整转化表 | 8 | 中 | [commodity_repurchase.md](commodity_repurchase.md) |

## 查询规则

- 所有表名必须带库名前缀：`smart_cooker_sg.表名`
- `commodity_type` 枚举：1=盒菜, 2=米饭, 3=调料, 4=餐具, 5=饮料, 6=甜品, 7=打包袋, 8=小吃
- 金额字段单位为**分**，展示时 `/100`
- 在售商品：`status = 1`；下架商品：`status = 2`
- 虚拟商品：`is_virtual = 2`（正常商品 `is_virtual = 1`）

---

## 低频/未使用表

> 完整 schema 见 [_schemas.md](_schemas.md)

| 表名 | 说明 |
|------|------|
| commodity_extend | 商品扩展（成分/营养/过敏源信息） |
| commodity_image | 商品图片表 |
| commodity_meal | 套餐商品 |
| commodity_spices | 商品配置调料关联表 |
| commodity_recommend | 推荐商品（旧版） |
| commodity_recommend_new | 推荐商品（新版，一对一关系） |
| commodity_repurchase_adjusted_list | 商品复购调整转化表 list（按点位、按天） |
| commodity_update_log | 商品修改记录（字段级变更审计） |
| commodity_virtual_events | 虚拟商品事件（曝光、点击、加购等埋点） |
| commodity_virtual_soldout_users | 虚拟商品售罄用户记录 |
| menu | 菜单表 |
| menu_category | 菜单分类表 |
| menu_point | 点位授权菜单表（点位与菜单的多对多关系） |
| menu_price_strategy | 菜单价格策略表 |
| menu_restriction | 菜单销售限制表 |
| price_strategy | 价格策略配置表 |
