# PAJI 谷圈定制 · 全栈项目

Vue3 前端 + Spring Cloud 微服务后端，支持 Docker 一键部署。

## 项目结构

```
paji/
├── frontend/                 # Vue3 前端（C端定制 + B端管理后台）
│   ├── src/
│   │   ├── views/            # 页面
│   │   ├── api/              # Axios 接口
│   │   ├── core/             # Fabric / Three.js
│   │   └── composables/
│   ├── Dockerfile            # Nginx 静态部署
│   └── nginx.conf
├── backend/                  # Spring Cloud 微服务
│   ├── paji-gateway/         # API 网关 :8080
│   ├── paji-auth/            # 认证服务 :9200
│   ├── paji-modules/
│   │   ├── paji-business/    # 业务服务 :9201
│   │   └── paji-system/      # 系统管理 :9202
│   ├── paji-common/          # 公共模块
│   ├── sql/paji.sql          # 数据库初始化
│   ├── Dockerfile            # 多阶段 Maven 构建
│   └── docker-compose.yml    # 仅 MySQL + Redis（本地开发）
├── docker-compose.yml        # 全栈 Docker 编排
└── package.json              # 根脚本快捷命令
```

## 端口规划

| 服务 | 容器端口 | 宿主机端口 | 说明 |
|------|----------|------------|------|
| 前端 | 80 | **9088** | Nginx + 静态资源 |
| 网关 | 8080 | **9080** | API 入口（避开 8080 冲突） |
| MySQL | 3306 | **3307** | 数据持久化 |
| Redis | 6379 | **6380** | 缓存（预留） |

## 云端展示（前端静态站）

设计页 / Live2D / 平面 / 3D 预览可独立托管。保存稿、下单、管理后台仍依赖后端 API。

### 方案 A：Vercel（推荐，免费长期公网）

1. 打开终端执行：

```bash
npm run deploy:web
```

2. 首次会弹出浏览器登录 Vercel；登录完成后自动得到类似  
   `https://xxx.vercel.app` 的永久演示地址。

本地也可在 Vercel 网站 Import 本仓库，Root Directory 选 `frontend`。

### 方案 B：临时公网隧道（本机在线时分享）

```bash
npm run build
npm run preview --prefix frontend -- --host 0.0.0.0 --port 4173
# 另开终端：
npx --yes cloudflared@latest tunnel --url http://127.0.0.1:4173
```

会生成 `https://xxxx.trycloudflare.com`，关终端即失效。

### 方案 C：全栈上云（含登录 / 下单）

需要一台带 Docker 的云主机（阿里云 / 腾讯云 / Railway 等）：

```bash
docker compose up -d --build
# 开放 9088（前端）与 9080（可选直接打网关）
```

## Docker 本地部署

### 全栈 Docker（推荐）

```bash
docker compose up -d --build
# 或
npm run docker:up
```

### 混合部署（Docker Hub 慢时）

MySQL + Nginx 在 Docker，Java 微服务在宿主机：

```bash
npm run docker:hybrid
```

### 停止

```bash
npm run docker:down
```

## 本地开发（不 Docker 后端）

```bash
# 1. 仅启动 MySQL + Redis
npm run infra:up

# 2. 后端（需改 application.yml 中 MYSQL 端口为 3307）
cd backend && mvn clean install -DskipTests && start-all.bat

# 3. 前端热更新
npm run dev
```

本地开发时前端 Vite 代理到 `localhost:9080`（网关）。

## 技术栈

- **前端**：Vue 3、Fabric.js、Three.js、Vite、Axios
- **后端**：Spring Boot 3.2、Spring Cloud Gateway、JPA、MySQL
- **部署**：Docker Compose、Nginx、Vercel / Cloudflare Tunnel