# Fullstack PostgreSQL Chain

一个最小化的全栈示例项目，用来验证从浏览器到前端、后端 API、PostgreSQL 数据库，再到 Render 公开部署地址的完整链路。

项目包含：

- React 前端，使用 Vite 开发服务器
- Express 后端，提供 `/api` 接口
- PostgreSQL 数据库，用于保存消息
- Render 部署配置思路，部署后别人可以通过公开 URL 访问网站

## 项目结构

```text
.
├── client/              # React 前端
│   ├── index.html
│   ├── vite.config.js
│   └── src/
├── server/              # Express 后端
│   ├── app.js
│   ├── api.js
│   ├── db.js
│   └── index.js
├── tests/               # Node 内置 test runner 测试
├── .env.example         # 环境变量示例
├── package.json
└── README.md
```

## 运行原理

本地开发时有两个服务：

```text
浏览器
  |
  v
http://127.0.0.1:5173      Vite 前端开发服务器
  |
  | /api 请求会被代理到
  v
http://127.0.0.1:3000      Express 后端 API
  |
  v
PostgreSQL 数据库
```

部署到 Render 后，前端会先被打包进 `server/public`，然后由 Express 同时托管前端页面和 API：

```text
别人浏览器
  |
  v
https://your-app.onrender.com
  |
  v
Render Web Service，Express + 静态前端文件
  |
  v
Render PostgreSQL
```

所以本地服务和线上服务不是同一个运行实例，但它们可以连接同一个 PostgreSQL 数据库。

## 环境要求

- Node.js 22 或更高版本
- npm
- PostgreSQL 数据库

查看本机 Node 版本：

```bash
node --version
```

安装依赖：

```bash
npm install
```

## 配置环境变量

复制环境变量示例文件：

```bash
cp .env.example .env
```

然后编辑 `.env`：

```env
PORT=3000
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE
```

`DATABASE_URL` 必须换成真实的 PostgreSQL 连接地址。

### 使用 Render PostgreSQL 时的 URL 区别

Render PostgreSQL 会提供两种数据库地址：

- **Internal Database URL**：给 Render 上的 Web Service 使用
- **External Database URL**：给你的本地电脑、pgAdmin、外部工具使用

本地开发时不要使用 Internal Database URL。Internal URL 的主机名通常类似：

```text
dpg-xxxxx-a
```

这个地址只能在 Render 内部网络访问。你的 Mac 本地连它会失败，常见错误是：

```text
Error: Connection terminated unexpectedly
```

或者后续前端出现：

```text
connect ECONNREFUSED 127.0.0.1:3000
```

本地 `.env` 应该使用 Render 的 **External Database URL**。Render 线上 Web Service 的环境变量应该使用 **Internal Database URL**。

## 本地开发

启动前端和后端：

```bash
npm run dev
```

启动成功后访问：

```text
http://127.0.0.1:5173
```

本地开发命令会同时启动：

- Express API：`http://127.0.0.1:3000`
- Vite 前端：`http://127.0.0.1:5173`

Vite 会把 `/api` 请求代理到 Express，所以前端代码可以直接请求 `/api/health`、`/api/messages`。

关闭本地服务时，在运行 `npm run dev` 的终端按：

```text
Ctrl + C
```

## API

### `GET /api/health`

检查服务和数据库连接。

本地测试：

```bash
curl -i http://127.0.0.1:3000/api/health
```

成功响应示例：

```json
{
  "ok": true,
  "database": {
    "connected": true
  }
}
```

如果数据库不可用，状态码会是 `503`，`connected` 会是 `false`。

### `GET /api/messages`

返回最新 50 条消息。

```bash
curl -i http://127.0.0.1:3000/api/messages
```

成功响应示例：

```json
{
  "messages": [
    {
      "id": 1,
      "text": "hello",
      "created_at": "2026-05-28T00:00:00.000Z"
    }
  ]
}
```

### `POST /api/messages`

创建一条消息，请求体格式：

```json
{
  "text": "hello"
}
```

本地测试：

```bash
curl -i -X POST http://127.0.0.1:3000/api/messages \
  -H "Content-Type: application/json" \
  -d '{"text":"hello"}'
```

成功时返回 `201`：

```json
{
  "message": {
    "id": 1,
    "text": "hello",
    "created_at": "2026-05-28T00:00:00.000Z"
  }
}
```

空消息会返回 `400`：

```bash
curl -i -X POST http://127.0.0.1:3000/api/messages \
  -H "Content-Type: application/json" \
  -d '{"text":"   "}'
```

响应示例：

```json
{
  "error": "Message text is required."
}
```

## 测试

运行自动化测试：

```bash
npm test
```

测试文件在 `tests/` 目录下。当前测试使用 fake database 测试 API 逻辑，不需要连接真实 PostgreSQL。

## 生产构建

构建 React 前端：

```bash
npm run build
```

构建产物会输出到：

```text
server/public
```

启动生产服务器：

```bash
npm start
```

然后访问：

```text
http://localhost:3000
```

生产模式下，Express 会同时提供：

- 前端页面
- `/api/health`
- `/api/messages`

## 部署到 Render

### 1. 推送代码到 GitHub

先把这个项目推送到一个 GitHub 仓库。

### 2. 创建 Render PostgreSQL

在 Render Dashboard 中：

1. 点击 `New`
2. 选择 `PostgreSQL`
3. 创建数据库
4. 创建完成后，复制 **Internal Database URL**

Internal Database URL 是给 Render Web Service 使用的。

### 3. 创建 Render Web Service

在 Render Dashboard 中：

1. 点击 `New`
2. 选择 `Web Service`
3. 连接你的 GitHub 仓库
4. Runtime 选择 Node
5. 填写构建和启动命令

Build Command：

```bash
npm install && npm run build
```

Start Command：

```bash
npm start
```

### 4. 配置环境变量

在 Render Web Service 的 Environment 设置中添加：

```text
NODE_VERSION=22
NODE_ENV=production
DATABASE_URL=<Render PostgreSQL Internal Database URL>
```

通常不需要手动设置 `PORT`。Render 会自动提供端口环境变量，项目里的 `server/index.js` 已经读取 `process.env.PORT` 并监听 `0.0.0.0`。

### 5. 部署并访问

部署完成后，Render 会提供一个公开地址，例如：

```text
https://your-app-name.onrender.com
```

别人打开这个地址就可以访问你的网站。

## 部署后测试

把下面命令里的地址替换成你的 Render 地址。

检查健康状态：

```bash
curl https://your-app-name.onrender.com/api/health
```

创建消息：

```bash
curl -X POST https://your-app-name.onrender.com/api/messages \
  -H "Content-Type: application/json" \
  -d '{"text":"hello from render"}'
```

查看消息：

```bash
curl https://your-app-name.onrender.com/api/messages
```

## 关闭服务

### 关闭本地服务

在运行 `npm run dev` 或 `npm start` 的终端按：

```text
Ctrl + C
```

### 关闭 Render 上的线上服务

进入 Render Dashboard，打开对应的 Web Service，可以选择：

- Suspend：暂停服务，之后可以恢复
- Delete：永久删除这个 Web Service
- Restart service：重启服务，不是关闭

注意：Web Service 和 PostgreSQL 是两个独立资源。关闭或删除 Web Service 不等于删除数据库。如果你不想继续产生费用，也要检查 PostgreSQL 是否需要保留。

## 常见问题

### `Connection terminated unexpectedly`

通常是数据库连接失败。

检查：

- `.env` 里的 `DATABASE_URL` 是否是真实地址
- 本地是否误用了 Render 的 Internal Database URL
- 数据库是否还在运行
- 数据库用户名、密码、库名是否正确

本地开发连接 Render PostgreSQL 时，应该使用 External Database URL。

### `connect ECONNREFUSED 127.0.0.1:3000`

这通常表示 Express 后端没有成功启动。

常见原因：

- 数据库连接失败，导致 `server/index.js` 启动退出
- 端口 `3000` 被占用
- `.env` 配置错误

先看终端里 `[0]` 开头的后端错误。Vite 里的 proxy error 通常只是后端没起来之后的连锁反应。

### `.env` 里还有 `USER`、`PASSWORD`、`HOST`、`DATABASE`

说明还没有填写真实数据库连接信息。项目启动时会拒绝这种占位连接串。

请把：

```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE
```

改成真实连接串。

### 部署后页面能打开，但 API 失败

检查 Render Web Service 的环境变量：

- 是否设置了 `DATABASE_URL`
- 是否使用 Internal Database URL
- Web Service 和 PostgreSQL 是否在同一个 Render 区域
- Render 日志里是否有数据库连接错误

### 本地和线上数据不一致

本地和线上服务可以连接不同数据库，也可以连接同一个数据库。

如果你希望数据一致：

- 本地 `.env` 使用同一个 Render PostgreSQL 的 External Database URL
- Render Web Service 使用同一个 Render PostgreSQL 的 Internal Database URL

如果你希望本地开发不影响线上数据，则本地应该使用单独的开发数据库。

## npm 脚本

```bash
npm run dev
```

同时启动后端和前端开发服务器。

```bash
npm run dev:server
```

只启动 Express 后端。

```bash
npm run dev:client
```

只启动 Vite 前端。

```bash
npm run build
```

构建前端到 `server/public`。

```bash
npm start
```

启动生产 Express 服务。

```bash
npm test
```

运行自动化测试。
