# PAJI Cloud 微服务

详见根目录 [README.md](../README.md)。

## 模块

| 模块 | 容器内端口 | 职责 |
|------|-----------|------|
| paji-gateway | 8080 | 网关 + JWT |
| paji-auth | 9200 | 登录认证 |
| paji-business | 9201 | 设计稿/订单 |
| paji-system | 9202 | 运营后台 |

## 本地开发

```bash
# 基础设施
docker compose up -d

# 编译
mvn clean install -DskipTests

# 启动（MySQL 映射端口 3307）
start-all.bat
```

## Docker 全栈

在**项目根目录**执行：

```bash
docker compose up -d --build
```
