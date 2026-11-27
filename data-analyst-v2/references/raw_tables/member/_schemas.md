# 会员域 — 低频/未使用表 Schema

> 完整字段定义。仅在高频表未命中时参考。

---

### member_users_scores

> 会员积分余额表（1 个 SQL 引用）

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | bigint | PRI |
| user_id | bigint | uid |
| company_id | int | 商户 id |
| base_scores | int | 基础积分 |
| member_scores | int | 会员积分 |
| activity_scores | int | 活动积分 |
| locked_scores | int | 锁定积分 |
| status | tinyint | 状态 |
| create_time | timestamp | - |
| update_time | timestamp | - |

---

### member_users_scores_record

> 会员积分流水（1 个 SQL 引用）

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | bigint | PRI |
| user_id | bigint | uid |
| company_id | int | 商户 id |
| point_id | int | 点位 id |
| source | int | 1:订单新增 2:订单消耗 3:活动新增 4:取消订单新增 5:取消订单扣回 |
| order_no | varchar(64) | 订单号 |
| base_scores | int | 基础积分 |
| member_scores | int | 会员积分 |
| activity_scores | int | 活动积分 |
| record_type | int | -1:消耗 1:获取 |
| scores_type | tinyint | 0:永久 -1:临时积分 |
| remain_scores | int | 临时剩余积分 |
| expire_time | timestamp | 过期时间 |
| status | tinyint | -2:废弃 -1:预操作 1:完成 |
| create_time | timestamp | - |
| update_time | timestamp | - |

---

### member_users_task

> 会员任务表（未使用）

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | bigint | PRI |
| user_id | bigint | uid |
| company_id | int | 商户 id |
| task_key | varchar(32) | 任务 key |
| task_period | int | 1:周 2:月 |
| task_type | int | 1:下单 |
| task_num | int | 任务数量 |
| finish_num | int | 完成数量 |
| task_scores | int | 任务赠送积分 |
| finish_time | timestamp | 完成时间 |
| submit_time | timestamp | 领取时间 |
| status | tinyint | 1:初始化 2:完成 3:已领取 |
| create_time | timestamp | - |
| update_time | timestamp | - |

---

### member_users_pause_record

> 会员暂停记录表（未使用）

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | bigint | PRI |
| user_id | bigint | uid |
| status | tinyint | 0:正常 1:即将暂停 2:已暂停 |
| pause_begin_time | timestamp | 暂停开始时间 |
| pause_end_time | timestamp | 暂停结束时间 |
| member_day | int | 还剩会员天数 |
| create_time | timestamp | - |
| update_time | timestamp | - |

---

### member_company

> 会员商户配置表（未使用）

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | bigint | PRI |
| company_id | int | 商户 id（UNI） |
| base_scores | int | 1 元基础积分 |
| member_scores | int | 1 元会员积分 |
| month_price | int | 月卡价格（分） |
| quarter_price | int | 季卡价格（分） |
| half_year_price | int | 半年卡价格（分） |
| desc_url | varchar(256) | 描述图片 |
| desc_url_order | varchar(256) | 订单图片 |
| next_ticket_conf_id | int | 下月优惠券 id |
| next_activity_id | int | 下月活动 id |
| status | tinyint | 状态 |
| create_time | timestamp | - |
| update_time | timestamp | - |

---

### member_point_scores

> 点位积分汇总表（未使用）

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | bigint | PRI |
| point_id | int | 点位 id（UNI） |
| send_base_scores | int | 发基础积分 |
| send_member_scores | int | 发会员积分 |
| off_base_scores | int | 核销基础积分 |
| off_member_scores | int | 核销会员积分 |
| status | tinyint | 状态 |
| create_time | timestamp | - |
| update_time | timestamp | - |
