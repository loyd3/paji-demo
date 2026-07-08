# 面试演示 · 国内免费静态托管

纯前端展示足够（设计 / Live2D / 3D）。保存稿、下单仍需后端。

> **注意：Gitee Pages 已下线/暂停**，仓库里不会再出现「Gitee Pages」入口，请改用下面方案。

## 方案对比（免费向）

| 方案 | 费用 | 国内访问 | 适合 |
|------|------|----------|------|
| **腾讯云 CloudBase 静态托管** | 免费额度 | 好 | **面试演示首选** |
| 阿里云 OSS 静态网站 | 试用 / 按量 | 好 | 有阿里云账号时 |
| Vercel（已部署） | 免费 | 常需代理 | 海外面试官 |
| 本机局域网预览 | 免费 | 好（同 WiFi） | 当场演示、手机扫一下 |

---

## 腾讯云 CloudBase（推荐）

环境示例：`joe-cloud-d6g0usvrs92b2b7cd`  
控制台：https://tcb.cloud.tencent.com/dev?envId=joe-cloud-d6g0usvrs92b2b7cd#/static-hosting

### 你刚遇到的错误

```text
Could not read package.json ... /root/cloudbase-workspace/package.json
安装失败
```

原因：创建任务开了 **云端 npm install / 源码构建**，但工作目录不是前端目录（没有可用的 `package.json`）。

**面试演示请关掉云端安装，改传本地已构建好的静态包。**

---

### 方式 A：本地上传 dist（推荐）

1. 本机已构建好（或再执行一次）：

```bash
npm run build
```

产物在：`d:\projects\paji\frontend\dist`（含 `index.html`、`404.html`、`assets/`、`lib/`）

2. 打开静态托管 → **文件管理 / 上传**  
   对应类似：[创建服务/上传包](https://tcb.cloud.tencent.com/dev?envId=joe-cloud-d6g0usvrs92b2b7cd#/static-hosting/service/create?type=package)

3. 关键要点：
   - 选 **本地静态资源包 / 文件夹上传**
   - **不要**勾选「执行安装命令 / RUN_INSTALL / npm install」
   - 上传整个 `frontend\dist` 文件夹内容到站点根目录 `/`

4. 完成后打开控制台里的 **默认域名**，国内可直接访问。

若 `/live2d` 404：错误页回退到 `index.html`（dist 里已有 `404.html`）。

---

### 方式 B：云端构建（仓库选 frontend）

若坚持云端构建，配置必须是：

| 配置 | 值 |
|------|-----|
| 工作目录 / 根目录 | `frontend`（不要用仓库根） |
| 安装命令 | `npm install` |
| 构建命令 | `npm run build` |
| 产物目录 | `dist` |

如果日志出现 `vite: Permission denied`：  
已把 `frontend/package.json` 的 build 改成 `node ./node_modules/vite/bin/vite.js build`，绕过 shell 可执行权限问题。  
**把最新 `frontend/package.json` 推到你关联的 Git 仓库后再重新部署。**

---

### CLI（需先登录）

```bash
npm run cloudbase:login
npm run deploy:cloudbase -- joe-cloud-d6g0usvrs92b2b7cd
```

---

## 本机当场演示（零费用、最稳）

```bash
npm run build
npm run preview --prefix frontend -- --host 0.0.0.0 --port 4173
```

同 WiFi 访问 `http://192.168.x.x:4173`，或直接投屏。

---

## 已有海外链接（备用）

```
https://frontend-murex-five-24.vercel.app
```

大陆访问常需代理。

---

## （废弃）Gitee Pages

平台已暂停，无法开通。
