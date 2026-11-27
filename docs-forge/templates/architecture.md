# 架构文档 - {{PROJECT_NAME}}

最后更新：{{LAST_UPDATED}}  
适用范围：{{SCOPE}}  
文档类型：Architecture Design Document (ADD)

---

## 1. 架构总览

### 1.1 架构目标
- 支撑的核心业务：{{CORE_BUSINESS}}
- 主要质量属性：
  - 可扩展性（Scalability）
  - 可维护性（Maintainability）
  - 可用性（Availability）
  - 安全性（Security）

### 1.2 架构风格
- 架构模式：{{ARCH_STYLE}}（单体 / 模块化单体 / 微服务 / 事件驱动 / Serverless）
- 通信方式：{{COMM_STYLE}}（HTTP / gRPC / MQ / Event）

---

## 2. 系统上下文

### 2.1 系统上下文图

```mermaid
flowchart LR
    User[User / Client]
    App[{{PROJECT_NAME}}]
    Ext1[External Service]
    DB[(Database)]

    User --> App
    App --> Ext1
    App --> DB
```

### 2.2 外部依赖说明

| 依赖系统 | 类型 | 用途 | 关键风险 |
|---|---|---|---|
| {{EXT_SYS_1}} | API / MQ / DB | {{PURPOSE_1}} | {{RISK_1}} |
| {{EXT_SYS_2}} | API / MQ / DB | {{PURPOSE_2}} | {{RISK_2}} |

补充说明：
- 鉴权方式：{{EXT_AUTH}}
- 限流/配额：{{EXT_RATE_LIMIT}}
- 失败策略：{{EXT_FAILURE_MODE}}（重试 / 降级 / 熔断 / 旁路）

---

## 3. 组件与模块划分

### 3.1 逻辑组件划分

| 组件 | 职责 | 关键目录 / 文件 |
|---|---|---|
| API Layer | 接口暴露、参数校验、返回组装 | {{PATH_API}} |
| Service Layer | 核心业务编排、事务边界 | {{PATH_SERVICE}} |
| Domain / Model | 领域模型、业务规则 | {{PATH_DOMAIN}} |
| Infrastructure | DB / MQ / 外部服务适配 | {{PATH_INFRA}} |

### 3.2 模块依赖原则
- API → Service → Domain
- Service → Infrastructure
- Domain 不直接依赖 Infrastructure（避免领域污染）

---

## 4. 核心业务流程

### 4.1 流程一：{{FLOW_NAME_1}}

```mermaid
sequenceDiagram
    participant U as User
    participant A as API
    participant S as Service
    participant D as Database

    U->>A: Request
    A->>S: Validate & Call
    S->>D: Query / Write
    D-->>S: Result
    S-->>A: Response DTO
    A-->>U: HTTP Response
```

说明：
- 触发条件：{{TRIGGER_1}}
- 成功路径：{{SUCCESS_PATH_1}}
- 异常情况：
  - 参数非法
  - 资源不存在
  - 并发冲突

---

## 5. 数据架构

### 5.1 核心数据实体
- {{ENTITY_1}}：{{ENTITY_DESC_1}}
- {{ENTITY_2}}：{{ENTITY_DESC_2}}

### 5.2 数据流说明
- 写路径：Client → API → Service → DB
- 读路径：Client → API → Service → Cache → DB

---

## 6. 部署与运行

### 6.1 运行环境
- 语言 / 框架：{{LANG_FRAMEWORK}}
- 运行时：{{RUNTIME}}
- 操作系统：{{OS}}

### 6.2 部署架构

```mermaid
flowchart TD
    Client --> LB[Load Balancer]
    LB --> App1[App Instance]
    LB --> App2[App Instance]
    App1 --> DB[(Database)]
    App2 --> DB
```

### 6.3 配置与密钥管理
- 配置方式：ENV / Config File / Config Service
- 密钥管理：{{SECRET_MANAGER}}
- 敏感信息不入库、不进代码

---

## 7. 非功能设计

### 7.1 可用性
- 健康检查：{{HEALTH_CHECK}}
- 重试与降级：{{RETRY_STRATEGY}}

### 7.2 性能
- 缓存策略：{{CACHE_STRATEGY}}
- 并发模型：{{CONCURRENCY_MODEL}}

### 7.3 安全
- 认证：{{AUTHN}}
- 授权：{{AUTHZ}}
- 输入校验与防注入：{{VALIDATION_STRATEGY}}

---

## 8. 可观测性

| 维度 | 方案 |
|---|---|
| Logging | {{LOGGING}} |
| Metrics | {{METRICS}} |
| Tracing | {{TRACING}} |
| Alerting | {{ALERTING}} |

---

## 9. 架构约束与权衡

### 9.1 关键约束
- 团队规模：{{TEAM_SIZE}}
- 上线节奏：{{RELEASE_CADENCE}}
- 成本限制：{{COST_CONSTRAINT}}

### 9.2 技术权衡
- 为什么选择 {{TECH_A}} 而不是 {{TECH_B}}
- 对性能 / 成本 / 复杂度的影响：{{TRADEOFF_IMPACT}}

---

## 10. 架构演进方向

- 可能的拆分点：{{SPLIT_POINT}}
- 可扩展方向：{{EVOLUTION_PATH}}
- 已知技术债：{{TECH_DEBT}}

---

## 11. Open Questions（待确认）
- Q1：{{QUESTION_1}}
- Q2：{{QUESTION_2}}
- Q3：{{QUESTION_3}}

---

## 12. 参考资料
- {{REF_1}}
- {{REF_2}}
- {{REF_3}}
