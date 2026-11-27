# 分析流程

## 第一步：项目结构

```bash
# 查找入口点
Glob: **/main.{ts,js,py,go}
Glob: **/app.{ts,js,py}
Glob: **/index.{ts,js}

# 查找路由/控制器
Glob: **/routes/**/*.{ts,js}
Glob: **/controllers/**/*.{ts,js}
Grep: @Controller|@Get|@Post|router\.|app\.get
```

## 第二步：数据模型

```bash
# 数据库 Schema
Glob: **/models/**/*.{ts,js,py}
Glob: **/schema*.{ts,js,py,sql}
Glob: **/migrations/**/*
Grep: @Entity|class.*Model|schema\s*=
```

## 第三步：业务逻辑

```bash
# 服务与逻辑
Glob: **/services/**/*.{ts,js}
Grep: async.*function|export.*class
```

## 第四步：认证与安全

```bash
# 认证模式
Glob: **/auth/**/*
Glob: **/guards/**/*
Grep: @Guard|middleware|passport|jwt
```

## 第五步：外部集成

```bash
# 外部调用
Grep: fetch\(|axios\.|HttpService|request\(
Glob: **/integrations/**/*
Glob: **/clients/**/*
```

## 第六步：配置

```bash
# 配置文件
Glob: **/*.config.{ts,js}
Glob: **/.env*
Glob: **/config/**/*
```

## 快速参考

| 模式 | 用途 |
|------|------|
| `**/main.{ts,js,py}` | 入口点 |
| `**/routes/**/*` | API 路由 |
| `**/models/**/*` | 数据模型 |
| `@Controller\|@Get` | NestJS 模式 |
| `router.\|app.get` | Express 模式 |
