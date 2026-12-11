<h1 align="center">Drive</h1>

<p align="center">
  <strong>基于 Go 微服务的现代化网络云盘</strong>
</p>

<p align="center">
  分片断点续传 · 多格式在线预览 · 异步解耦 · 一键 Docker 部署
</p>

<p align="center">
  <a href="#功能亮点">功能亮点</a> ·
  <a href="#系统架构">系统架构</a> ·
  <a href="#技术栈">技术栈</a> ·
  <a href="#快速开始">快速开始</a> ·
  <a href="#本地开发">本地开发</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Go-1.26+-00ADD8?style=flat-square&logo=go&logoColor=white" alt="Go" />
  <img src="https://img.shields.io/badge/go--zero-1.11-blue?style=flat-square" alt="go-zero" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/PostgreSQL-MinIO-336791?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/license-open--source-green?style=flat-square" alt="license" />
</p>

---

<img width="1000" style="border-radius:12px" src="https://raw.githubusercontent.com/world56/static/main/drive/1.png" alt="资源管理" />

<img width="1000" style="border-radius:12px" src="https://raw.githubusercontent.com/world56/static/main/drive/2.png" alt="数据看板" />

<img width="1000" style="border-radius:12px" src="https://raw.githubusercontent.com/world56/static/main/drive/3.png" alt="文件预览" />

---

## 功能亮点

| 能力 | 说明 |
| --- | --- |
| **分片断点续传** | 前端按 5MB 切分，后端对接 MinIO Multipart；支持暂停 / 继续 / 失败重试 |
| **多格式在线预览** | 图片、视频（Range 流式）、音频波形、PDF 原生渲染；Office 等文档经 kkFileView 在线预览 |
| **文件夹与资源管理** | 目录树、批量移动、重命名、多维度排序与搜索 |
| **收藏 / 回收站** | 收藏夹一键达；软删除进回收站，可恢复或彻底清理（联动对象存储异步删除） |
| **数据看板** | 磁盘用量、访问趋势、热词、最近打开与热门收藏，ECharts 可视化 |
| **账户与权限** | 超级管理员初始化、角色守卫、RSA 传输加密 + 服务端解密落库 |
| **操作审计** | 关键行为异步写入日志，可查询与清理 |
| **统一网关** | Gateway 聚合鉴权、反向代理与前端静态资源，对外只暴露一个入口 |

## 系统架构

```text
                              ┌──────────────┐
                              │   Browser    │
                              │ React + Vite │
                              └──────┬───────┘
                                     │  /api  /static
                              ┌──────▼───────┐
                              │   Gateway    │  :2000
                              │ JWT · Proxy  │
                              │ SPA · Preview│
                              └──┬───┬───┬───┘
               ┌─────────────────┼───┼───┼─────────────────┐
               │                 │   │   │                 │
        ┌──────▼──────┐   ┌──────▼──────┐ │ ┌──────▼──────┐ ┌──────▼──────┐
        │    Auth     │   │    Asset    │ │ │    Stats    │ │   Storage   │
        │ api/rpc/mq  │   │ api/rpc/mq  │ │ │ api/rpc/mq  │ │ api/rpc/mq  │
        └──────┬──────┘   └──────┬──────┘ │ └──────┬──────┘ └──────┬──────┘
               │                 │        │        │               │
               │          ┌──────▼────────▼────────▼──────┐        │
               │          │         PostgreSQL            │        │
               │          └───────────────────────────────┘        │
               │                                                   │
        ┌──────▼──────┐     ┌──────────┐            ┌──────────────▼──┐
        │    Redis    │     │ RabbitMQ │            │      MinIO      │
        └─────────────┘     └──────────┘            └─────────────────┘
                                                              ▲
                                                    ┌─────────┴─────────┐
                                                    │    kkFileView     │
                                                    │  文档在线预览回源   │
                                                    └───────────────────┘
```

### 服务职责

| 服务 | 职责 | 进程形态 |
| --- | --- | --- |
| **gateway** | HTTP 入口、JWT 鉴权、反向代理、SPA、文档预览代理 | 单进程 |
| **auth** | 注册登录、用户管理、RSA 密钥、操作日志 | api + rpc + mq |
| **asset** | 资源 / 文件夹 / 收藏 / 回收站元数据 | api + rpc + mq |
| **storage** | 分片上传、Range 下载 / 预览、对象删除 | api + rpc + mq |
| **stats** | 存储用量、访问趋势、热词与最近资源 | api + rpc + mq |
| **kkFileView** | Office / 文档类在线预览 | 独立镜像 |

服务间通过 **gRPC** 同步调用，跨服务副作用（上传落库、下载计数、删对象、写日志、统计计数 / 访问）走 **RabbitMQ** 异步解耦。

## 技术栈

**后端**

- [go-zero](https://go-zero.dev) — API / RPC 代码生成与微服务骨架
- gRPC + Protobuf（[buf](https://buf.build)）
- PostgreSQL + GORM
- Redis — 会话、上传分片状态缓存
- RabbitMQ — 可靠投递（Confirm / DLX）
- MinIO — S3 兼容对象存储（Multipart + Range）
- chi — Gateway 路由与中间件
- Snowflake — 分布式 ID

**前端**

- React 19 + TypeScript + Vite
- Ant Design 6 + Redux Toolkit / Saga
- react-pdf / media-chrome / wavesurfer.js — 多类型预览
- ECharts — 看板可视化
- react-window — 大列表虚拟滚动

## 目录结构

```text
drive/
├── common/                 # 公共库：DB / Redis / MinIO / MQ / JWT 拦截器 / ID 生成
├── service/
│   ├── gateway/            # 统一网关 + 前端静态资源托管
│   ├── auth/               # 认证与用户（api / rpc / mq）
│   ├── asset/              # 资源元数据（api / rpc / mq）
│   ├── storage/            # 对象存取（api / rpc / mq）
│   └── stats/              # 统计看板（api / rpc / mq）
├── web/                    # React 前端
├── deploy/
│   ├── sql/                # 数据库初始化脚本
│   └── container/          # 容器内多进程启动脚本
├── docker-compose.yaml     # 一键启动（含中间件，源码构建）
├── .env.example            # 可选环境变量覆盖
└── buf.yaml                # Protobuf 模块配置
```

## 快速开始

只需 Docker / Docker Compose：

```bash
git clone https://github.com/world56/drive.git
cd drive
docker compose up -d --build
```

首次会构建各服务镜像（含前端），完成后打开：**http://localhost:2000**

默认账号体系为空：首次进入页面按引导注册超级管理员即可。

内置中间件与默认账号（仅开发用，生产请改掉）：

| 组件 | 说明 |
| --- | --- |
| PostgreSQL | `drive` / `drive`，库名 `drive`，自动执行 `deploy/sql/schema.sql` |
| Redis | 无密码，`redis:6379/0` |
| RabbitMQ | `drive` / `drive`，vhost `drive`（管理台镜像自带，未对外暴露） |
| MinIO | `drive` / `drive123456`，bucket `drive` 由服务自动创建 |
| kkFileView | 文档预览，Gateway 经内网代理 |

Compose 内网地址已写死，本机 `.env`（给 `dev.sh` 用）不会干扰一键启动。若要改端口 / JWT，可设 `DRIVE_PORT`、`JWT_SECRET`；更深定制用未入库的 `docker-compose.override.yaml`。

停止并清理：

```bash
docker compose down          # 保留数据卷
docker compose down -v       # 连同数据一并删除
```

### 端口一览

对外默认只映射 **gateway:2000**（可用 `DRIVE_PORT` 修改）。容器网络内部：

| 服务 | HTTP | gRPC |
| --- | --- | --- |
| gateway | 2000 | — |
| auth | 2001 | 2011 |
| asset | 2002 | 2021 |
| stats | 2003 | 2031 |
| storage | 2004 | 8081 |
| kkFileView | 8012 | — |

### 使用已有中间件（可选）

若 PostgreSQL / Redis / RabbitMQ / MinIO 已在外部运行，可跳过 Compose 内置依赖，用 `docker-compose.override.yaml` 定制，或只跑应用服务。外部 Postgres 先建库 `drive`，再导入表结构：

```bash
psql "host=<HOST> user=<USER> dbname=drive port=<PORT> sslmode=disable" \
  -v ON_ERROR_STOP=1 -f deploy/sql/schema.sql
```

## 本地开发

### 后端

每个服务目录下提供 `dev.sh`（依赖 [air](https://github.com/air-verse/air) 热重载）：

```bash
go install github.com/air-verse/air@latest

# 在对应服务目录执行，例如：
./service/auth/dev.sh
./service/asset/dev.sh
./service/storage/dev.sh
./service/stats/dev.sh
./service/gateway/dev.sh
```

`dev.sh` 会自动加载仓库根目录的 `.env`。

### 前端

```bash
cd web
npm install
npm run dev
```

开发服务器默认 `http://localhost:8001`，已将 `/api`、`/static` 代理到 Gateway / Asset。

### 单独构建前端

```bash
cd web
npm run build
```

产物由 Gateway 容器内的 `WEB_ROOT`（默认 `/app/web`）托管。

## 核心设计说明

### 上传链路

1. 浏览器按 `UPLOAD_SLICE_SIZE`（5MB）切分文件，支持暂停与重试  
2. Storage API 对接 MinIO Multipart，分片状态缓存在 Redis  
3. 合并完成后通过 RabbitMQ 发布 `resource/upload`  
4. Asset MQ 消费并写入资源元数据（文件夹路径展开、类型识别等）

### 预览链路

- **音视频 / 图片 / PDF**：Storage 支持 HTTP Range，前端按类型选用专用播放器  
- **Office 等文档**：Gateway `/api/preview/{objectName}` 代理到 kkFileView，并由 kkFileView 回源 Storage 拉取原文件

### 删除链路

回收站彻底删除 → Asset 发消息 → Storage MQ 批量清理 MinIO 对象，避免同步阻塞。
