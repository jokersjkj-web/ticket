---
title: 票据管家
emoji: 🧾
colorFrom: green
colorTo: blue
sdk: docker
app_port: 7860
---

# 票据管家（简易发票管理系统）

一个纯个人、可零费用公网部署的发票台账与额度管理系统。

## 功能特性

- **账号注册与登录**：基于 **Sa-Token** 实现 Token 鉴权（`Authorization: Bearer <token>`），密码使用 BCrypt 哈希存储，用户数据严格隔离。
- **发票管理**：支持录入、编辑、删除发票，支持按关键字、分类、使用状态筛选，顶部实时汇总总额度、已用额度与剩余可用额度。
- **额度部分使用（分次核销）**：
  - 录入发票后，可以对总额度进行多次部分核销，系统自动维护 `UNUSED`（未使用）/ `PARTIAL`（部分使用）/ `USED`（已用完）状态和进度条。
  - 支持查看每张发票的历史核销明细，支持撤销单条核销记录、一键全部用完、重置为未使用。
  - 严格防超额：本次使用金额不能超过剩余额度，修改总额度时也不能小于已使用额度。
- **双模式持久化**：
  - **本地开发**：默认 H2 文件数据库（`./data/ticket.mv.db`），零配置启动且重启不丢数据。
  - **公网部署**：通过 `SPRING_PROFILES_ACTIVE=prod` 连接免费云 MySQL（如 **TiDB Cloud Starter**），启动时自动初始化表结构。

## 目录结构

```text
ticket/
├── backend/            # Spring Boot 3 + MyBatis-Plus + Sa-Token 后端
├── frontend/           # 零构建原生前端（Maven 打包时自动打入 static/）
├── Dockerfile          # 多阶段单容器构建，适配 Render / Hugging Face Spaces
├── render.yaml         # Render 免费部署配置
└── docker-compose.yml  # 本地 Docker 启动配置
```

## 本地运行

需要 **JDK 17+** 和 **Maven 3.9+**（本机若默认 JDK 8，请先指定 `JAVA_HOME`）：

```bash
export JAVA_HOME=/Library/Java/JavaVirtualMachines/openjdk-17.jdk/Contents/Home
cd backend
mvn spring-boot:run
```

启动后访问：<http://localhost:8080>

## 零费用公网部署方案（无需信用卡）

### 第 1 步：创建免费永久云数据库（TiDB Cloud Starter）

1. 注册并登录 [TiDB Cloud](https://tidbcloud.com/)（Starter 套餐永久免费，5GB 存储，标准 MySQL 协议）。
2. 创建一个免费 Serverless 集群，并新建数据库 `ticket`。
3. 在集群的 **Connect** 页面获取连接信息，拼装 JDBC URL：
   ```text
   jdbc:mysql://<HOST>:4000/ticket?useSSL=true&requireSSL=true&serverTimezone=Asia/Shanghai&characterEncoding=UTF-8
   ```

### 第 2 步：部署到免费公网容器（二选一）

#### 方案 A：Render.com（推荐，支持 GitHub 自动部署）

1. 将本 `ticket` 目录推送到你的 GitHub 仓库（公开或私有均可）。
2. 登录 [Render](https://render.com/) -> **New** -> **Blueprint**（或 **Web Service** 选择 Docker），关联该仓库。
3. 在环境变量中填入：
   - `SPRING_PROFILES_ACTIVE` = `prod`
   - `DB_URL` = 上一步的 TiDB Cloud JDBC URL
   - `DB_USERNAME` = TiDB Cloud 用户名
   - `DB_PASSWORD` = TiDB Cloud 密码
4. 部署完成后即可通过 Render 分配的 `https://<your-app>.onrender.com` 公网访问。

#### 方案 B：Hugging Face Spaces（2 vCPU / 16GB RAM 免费）

1. 登录 [Hugging Face](https://huggingface.co/spaces) -> **Create new Space** -> SDK 选择 **Docker (Blank)**。
2. 将本项目代码推送到该 Space 仓库。
3. 在 Space **Settings -> Variables and secrets** 中配置：
   - Variable: `PORT` = `7860`
   - Variable: `SPRING_PROFILES_ACTIVE` = `prod`
   - Secret: `DB_URL` / `DB_USERNAME` / `DB_PASSWORD`
4. 等待自动构建完成，即可获得公网 HTTPS 地址。
