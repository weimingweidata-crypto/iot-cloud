<div align="center">

# 物联网 · CloudDynamics EV Smart IoT Cloud Platform

**工业级两轮电动车智能网联云平台（Web 运营管理平台 27 菜单 + C 端车主 App 50 屏全景闭环）**

[![Release](https://img.shields.io/github/v/release/weimingweidata-crypto/iot-cloud?color=2563eb)](https://github.com/weimingweidata-crypto/iot-cloud/releases/tag/v1.0.0)
[![Stars](https://img.shields.io/github/stars/weimingweidata-crypto/iot-cloud?style=social)](https://github.com/weimingweidata-crypto/iot-cloud/stargazers)
[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)
[![Java](https://img.shields.io/badge/Java-21_LTS-orange.svg)](https://openjdk.org/projects/jdk/21/)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.4.5-6DB33F.svg)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-19_%2B_TypeScript-61DAFB.svg)](https://react.dev/)
[![Architecture](https://img.shields.io/badge/Architecture-Hexagonal_DDD-8B5CF6.svg)](docs/PLUGIN_SPI_GUIDE.md)
[![Spec-Driven](https://img.shields.io/badge/Methodology-GitHub_Spec_Kit-111827.svg)](.specify/memory/constitution.md)

[简体中文](README.md) · [English](README_EN.md) · [部署指南](docs/DEPLOYMENT.md) · [插件 SPI 扩展指南](docs/PLUGIN_SPI_GUIDE.md) · [贡献指南](CONTRIBUTING.md) · [更新日志](CHANGELOG.md) · [社区讨论](https://github.com/weimingweidata-crypto/iot-cloud/discussions)

</div>

> 如果这个项目对你有帮助，欢迎点一个 ⭐ [Star](https://github.com/weimingweidata-crypto/iot-cloud) 支持一下，这是持续更新的动力！

<p align="center">
  <img src="docs/screenshots/demo.gif" alt="CloudDynamics IoT Cloud 全景演示" width="900" />
</p>

---

## ✨ 项目简介

**CloudDynamics（物联网）IoT Cloud** 是一套面向两轮电动车全生命周期管理的开源工业级智能网联平台，基于 **六边形架构（Hexagonal Architecture）+ DDD 领域驱动设计 + GitHub Spec Kit 规约驱动开发** 构建。

平台完整打通 **车端 T-Box 遥测接入 → 云端领域事件与风控规则引擎 → Web B 端 8 大组 27 菜单（含全量右侧子 Tab 闭环） → C 端车主 App 10 大旅程 50 屏交互 → PostgreSQL / Flyway 真库持久化** 全链路，支持 3 分钟本地一键启动体验与生产级容器化部署。

### 核心亮点

- **严格六边形 DDD 分层（ArchUnit 门禁守护）**：`cloud-domain` 零 Spring / JPA / Jackson 依赖，所有核心业务不变量（如 GB 17761 车速/限速安全门禁、OTA 双校验、BMS 热失控告警规则、围栏几何判定）均沉淀在纯 Java 领域模型中，由 `HexagonalArchitectureTest` 编译测试强制校验。
- **开闭原则插件化 SPI 扩展**：内置 `AlarmRulePipeline` 可插拔风控规则管线（附参考插件 `LowTempBatteryProtectionPlugin`），支持零改动核心引擎接入自定义遥测告警、指令策略与 EMQX MQTT 车云网关适配器。
- **Web 运营端 27/27 全菜单 + 全量右侧多 Tab 闭环**：覆盖驾驶舱、车辆档案（8 Tab）、实时监控（8 Tab）、轨迹回放（8 Tab）、异常告警（4 Tab）、电子围栏（8 Tab 含模板市场一键导入）、电池 BMS/RWA/V2G/碳交易（6 Tab）、OTA 升级（3 Tab）、售后工单（含 SLA 监控）、用户运营、数据分析（4 Tab）、AI 智能引擎中心（12 Tab 含一键预派工单）、PaaS 开放平台、SDV 软件定义、8 大创新中心（共 45 子 Tab）及系统设置（4 Tab）。
- **C 端车主 App 50/50 全屏 · 10 大旅程**：支持远程解锁/寻车/设防、电池 BMS 健康度、蓝牙/NFC 1 车 5 钥匙分享、积分商城签到兑换、SDV 功能订阅、家庭账号 Pro（GB 17761 儿童 15km/h 限速守护）、智能场景、骑行社区、碳交易及 AI 出行助理。
- **生产级安全与工程底座**：Access（24h）+ Refresh（30d）双令牌无感刷新、`prod` 环境密钥 Fail-Fast 启动守卫、API 限流与安全响应头过滤器、Flyway `V1/V2/V3` 版本化迁移与示例数据自动保活调度器、GitHub Actions CI 流水线。

---

## 📸 产品界面预览（核心 P0 业务 & 创新 AI）

### 1. P0 核心业务闭环（运营驾驶舱 & 实时车联网监控）

| P0 · 运营驾驶舱（CLOUD ENERGY + MaaS 双驾驶舱） | P0 · 车联网实时监控中心 & 远程控车 ACK 闭环 |
| :---: | :---: |
| ![运营驾驶舱](docs/screenshots/admin-dashboard.png) | ![车联网实时监控中心](docs/screenshots/admin-monitor.png) |

### 2. 创新 AI 与整车数字孪生（12 大 AI 子中心 & E/E 架构孪生）

| 创新 AI · 智能引擎中心（预测维护 / 能源调度 / 12 子中心） | 创新中心 · 整车数字孪生（E/E 架构 / CAN 实时数据流） |
| :---: | :---: |
| ![AI 智能引擎中心](docs/screenshots/admin-ai-engine.png) | ![整车数字孪生](docs/screenshots/admin-digital-twin.png) |

### 3. C 端车主 App（50 屏全景 · 桌面真机实操 & 手机全屏原生）

| 物联网智行 App · 沉浸式真机交互视口（真库控车） | 物联网智行 App · 移动端 390×844 原生全屏适配 |
| :---: | :---: |
| ![C 端车主 App 桌面真机](docs/screenshots/rider-app-home.png) | <img src="docs/screenshots/rider-app-mobile.png" width="260" alt="C 端车主 App 手机全屏" /> |

---

## 🏗️ 系统架构与 DDD 限界上下文

### 系统分层架构（六边形 / 整洁架构）

```mermaid
flowchart TB
  subgraph Clients["前端应用层 (pnpm Monorepo · React 19 + TypeScript + Vite 6)"]
    ADMIN["Web 运营管理平台\n@cloud/admin-web :5180\n(27 菜单 · 全量右侧子 Tab)"]
    RIDER["C 端车主 App\n@cloud/rider-app :5181\n(10 大旅程 · 50 屏全景)"]
    SHARED["共享契约与双令牌刷新 SDK\n@cloud/shared-api"]
    ADMIN --> SHARED
    RIDER --> SHARED
  end

  subgraph Backend["后端六边形架构 (Java 21 · Spring Boot 3.4.5 · 6-Module Maven)"]
    IF["cloud-interfaces\nREST Controllers · DTO · 统一错误码 · ApiSecurityHardeningFilter"]
    APP["cloud-application\nUseCase 编排 · 事务边界 · 数据权限过滤 · Demo 保活调度"]
    DOM["cloud-domain (纯 Java 零框架依赖)\nAggregate Roots · Value Objects · Domain Services · AlarmRulePipeline SPI · Outbound Ports"]
    INFRA["cloud-infrastructure\nSpring Data JDBC · Flyway · JWT 双令牌 · SPI 插件配置 · T-Box 网关适配器"]
    BOOT["cloud-bootstrap\nSpring Boot 启动组装 · ArchUnit 六边形架构门禁测试"]

    IF --> APP
    APP --> DOM
    INFRA -.实现 Outbound Ports / 注入 SPI 插件.-> DOM
    BOOT --> IF
    BOOT --> INFRA
  end

  subgraph Data["存储与中间件"]
    PG[("PostgreSQL 16/17\nFlyway V1/V2/V3\n真库持久化")]
    RD[("Redis 7\nToken / 限流 / 缓存")]
  end

  SHARED -->|REST + Bearer JWT| IF
  INFRA --> PG
  INFRA --> RD
```

### DDD 战略限界上下文映射

```mermaid
flowchart LR
  IAM["通用域：身份与权限\nIAM Context\n(双 JWT · RBAC · 数据权限域)"]
  VEH["核心域：车辆资产与绑定\nVehicle Asset Context\n(车辆档案 · 一车多钥匙 · 家庭守护)"]
  TEL["核心域：遥测监控与风控\nTelemetry & Risk Context\n(实时心跳 · 轨迹 · 电子围栏 · SPI 告警管线)"]
  CTL["核心域：远程控车与 OTA\nControl & OTA Context\n(解锁/锁车/寻车 · 安全门禁 · 固件灰度)"]
  BAT["支撑域：电池能源与碳资产\nBattery & Energy Context\n(BMS SOH · RWA · V2G · 绿碳交易)"]
  OPS["支撑域：运营、售后与 AI\nService & AI Ops Context\n(售后工单 SLA · AI 预派工单 · 积分商城 · 创新中心)"]

  IAM -->|鉴权与数据域| VEH
  IAM -->|鉴权与数据域| CTL
  VEH -->|VIN/SN 主数据| TEL
  VEH -->|VIN/SN 主数据| CTL
  TEL -->|告警事件| OPS
  TEL -->|SOC/温度/压差| BAT
  BAT -->|预测告警| OPS
```

---

## 📦 核心功能矩阵

### 1. Web 运营管理平台（`http://localhost:5180` · 8 大菜单组 · 27 菜单）

| 菜单组 | 覆盖模块（含右侧主题子 Tab 闭环） |
| :--- | :--- |
| **概览** | 运营驾驶舱（实时 KPI、车队健康度、告警热区、快捷下发） |
| **核心资产** | 车辆档案（8 Tab：全量列表/车型规格/激活统计/批次管理/绑定记录/SIM卡池/数字钥匙/回收站）、实时监控（8 Tab：地图大屏/实时列表/热力分布/在线统计/电子围栏联动/指令队列/信号诊断/视频监控）、轨迹回放（8 Tab：轨迹回放/行程列表/超速分析/里程统计/驻车热点/能耗曲线/异常轨迹/导出中心） |
| **安全与能源** | 异常告警（4 Tab：实时告警/规则引擎/告警统计/应急响应）、电子围栏（8 Tab：围栏列表/模板市场一键导入/越界日志/区域统计/限速区管理/禁停区管理/批量下发/围栏联动）、电池 BMS 管理（6 Tab：电池监控/健康度 SOH/充放电统计/换电柜网点/RWA 资产化/V2G 绿碳交易） |
| **升级与售后** | OTA 升级管理（3 Tab：升级任务/固件包库/灰度策略）、售后工单（2 Tab：全部工单/SLA 监控） |
| **用户与数据** | 用户与车主运营、数据分析（4 Tab：车辆分析/用户分析/故障分析/电池分析） |
| **AI 与开放** | AI 智能引擎中心（12 Tab：驾驶行为/续航预测/故障预测/电池衰减/热失控预警/AI 客服/选址推荐/路线优化/欺诈检测/一键预派工单/模型广场/算力监控）、PaaS 开放平台、SDV 软件定义汽车 |
| **创新中心（8 项）** | 数字孪生（4 Tab）、V2X 车路协同（5 Tab）、碳资产与 ESG（8 Tab）、边缘计算（5 Tab）、智慧工厂（5 Tab）、人因与健康（6 Tab）、全球合规认证（6 Tab）、全球化运营（6 Tab） |
| **系统治理** | 系统设置（4 Tab：账号与角色/数据权限域/操作审计/参数配置） |

### 2. C 端车主 App（`http://localhost:5181` · 10 大旅程 · 50 屏全景）

- **快捷控车与仪表盘**：远程解锁/锁车、一键寻车、防盗设防/撤防、胎压/续航/定位实时刷新、在线状态保活。
- **50 屏全功能全景抽屉**：顶部一键唤起，覆盖「车辆控制 / 蓝牙 NFC 1 车 5 钥匙 / 电池与充电 / 行程与防盗围栏 / 售后报修 / 积分商城签到兑换 / SDV 功能订阅 / 家庭账号 Pro（GB 17761 儿童 15km/h 限速守护）/ 智能场景与骑行社区 / 碳交易与 AI 出行助理」完整闭环。

---

## 🚀 3 分钟快速开始（Quick Start）

### 方式一：Docker Compose 一键启动（推荐）

```bash
# 1. 克隆仓库
git clone <your-repo-url> iot-cloud && cd iot-cloud

# 2. 复制环境变量模板（生产环境请务必修改 JWT_SECRET 与数据库密码）
cp deploy/.env.example deploy/.env

# 3. 启动 PostgreSQL + Redis + 后端 + Web 运营端 + C 端 App
docker compose -f deploy/docker-compose.yml --env-file deploy/.env up -d --build
```

### 方式二：本地开发模式运行

**前置环境**：`Java 21`、`Maven 3.9+`、`Node.js 22+`、`pnpm 10+`、`PostgreSQL 16/17`、`Redis 7`

```bash
# 1. 初始化数据库（确保 PostgreSQL 与 Redis 已运行）
createdb cloud_iot_cloud || true
psql -d postgres -c "CREATE USER cloud WITH PASSWORD 'cloud_dev_pass';" 2>/dev/null || true
psql -d postgres -c "GRANT ALL PRIVILEGES ON DATABASE cloud_iot_cloud TO cloud;"
psql -d cloud_iot_cloud -c "GRANT ALL ON SCHEMA public TO cloud;"

# 2. 编译、运行全部单元测试 + ArchUnit 架构守卫测试，并启动后端 (:8088)
mvn -f backend/pom.xml test package
java -jar backend/cloud-bootstrap/target/cloud-bootstrap-0.1.0-SNAPSHOT.jar

# 3. 新终端启动前端（Web 运营端 :5180 与 C 端 App :5181）
cd frontend && pnpm install
pnpm dev:admin   # http://localhost:5180
pnpm dev:app     # http://localhost:5181
```

### 一键自动化冒烟验证

```bash
./scripts/smoke-test.sh          # 验证 Stage 1 P0 全链路（鉴权/绑车/控车/遥测/告警/围栏/OTA/工单）
./scripts/smoke-test-stage2.sh   # 验证 Stage 2/3 全量能力（双令牌刷新/AI 预派/积分兑换/家庭守护/合规统计等）
```

---

## 🔑 演示账号与预置数据

Flyway 在首次启动时自动执行 `V1`（核心表结构）、`V2`（基础种子数据）、`V3`（27 菜单 & 50 屏全量业务数据），并由 `DemoHeartbeatKeepAliveScheduler` 每 4 分钟刷新示例车辆心跳，确保开箱即见在线车辆。

| 端 | 访问地址 | 账号 / 手机号 | 密码 / 验证码 | 角色与数据域说明 |
| :--- | :--- | :--- | :--- | :--- |
| **Web 运营管理端** | `http://localhost:5180` | `admin` | `Cloud@2026` | 超级管理员（`ALL` 全局数据域） |
| **Web 运营管理端** | `http://localhost:5180` | `store.xz` | `Cloud@2026` | 门店店长（`STORE` 门店隔离数据域） |
| **Web 运营管理端** | `http://localhost:5180` | `zhang.m` | `Cloud@2026` | 售后客服（`CUSTOMER_SERVICE`） |
| **C 端车主 App** | `http://localhost:5181` | `13800136211` | `8866` | 预置车主（已绑定示范车辆，亦支持任意 11 位手机号注册并扫码绑定 `YD2026080123990`） |
| **后端健康检查** | `http://localhost:8088/actuator/health` | — | — | Spring Boot Actuator 健康探针 |

---

## ⚙️ 环境变量说明

完整配置见 [`deploy/.env.example`](deploy/.env.example) 与 [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)。

| 变量名 | 默认值（仅开发） | 说明 |
| :--- | :--- | :--- |
| `SPRING_PROFILES_ACTIVE` | `dev` | 运行环境；设为 `prod` 时自动激活 `JWT_SECRET` Fail-Fast 安全守卫 |
| `SERVER_PORT` | `8088` | 后端 HTTP 服务端口 |
| `DB_HOST` / `DB_PORT` / `DB_NAME` | `localhost` / `5432` / `cloud_iot_cloud` | PostgreSQL 连接信息 |
| `DB_USER` / `DB_PASSWORD` | `cloud` / `cloud_dev_pass` | PostgreSQL 凭据（生产环境必须通过 Secret 注入） |
| `REDIS_HOST` / `REDIS_PORT` / `REDIS_PASSWORD` | `localhost` / `6379` / 空 | Redis 连接信息 |
| `JWT_SECRET` | 开发占位符（`prod` 禁止） | HS256 签名密钥，生产环境必须 ≥ 32 字节高熵随机串 |
| `JWT_ACCESS_TTL_SECONDS` | `86400`（24h） | Access Token 有效期 |
| `JWT_REFRESH_TTL_SECONDS` | `2592000`（30d） | Refresh Token 有效期 |
| `VITE_API_BASE_URL` | `http://localhost:8088` | 前端构建/运行期后端 API 基址 |

---

## 📂 工程目录结构

```text
iot-cloud/
├── backend/                          # Java 21 + Spring Boot 3.4.5 六边形 DDD 后端
│   ├── cloud-common/                 # 统一返回结构、错误码、基础值对象
│   ├── cloud-domain/                 # 纯 Java 领域核心（零框架依赖）+ SPI 接口定义
│   ├── cloud-application/            # 用例编排、事务边界、权限过滤与保活调度
│   ├── cloud-infrastructure/         # PostgreSQL/Flyway 持久化、JWT 适配器、SPI 插件装配
│   ├── cloud-interfaces/             # Web/App REST 控制器、DTO 与安全限流过滤器
│   └── cloud-bootstrap/              # 启动入口与 ArchUnit 架构约束测试
├── frontend/                         # pnpm Monorepo (React 19 + TypeScript + Vite 6)
│   ├── packages/shared-api/          # 共享类型定义、API 客户端与 401 无感双令牌刷新器
│   ├── apps/admin-web/               # Web B 端运营管理平台（27 菜单 + 全量右侧子 Tab）
│   └── apps/rider-app/               # C 端车主 App（10 大旅程 · 50 屏交互）
├── deploy/                           # Docker Compose、前后端 Dockerfile 与 .env.example
├── docs/                             # 生产部署指南与插件 SPI 扩展指南
├── scripts/                          # 一键全链路冒烟测试脚本
├── specs/ & .specify/                # GitHub Spec Kit 宪法、蓝图与分阶段规约文档
└── .github/workflows/ci.yml          # GitHub Actions 自动化编译、ArchUnit 与构建流水线
```

---

## 🔌 插件化扩展（SPI）与二次开发

平台在领域层暴露清晰的扩展边界（详情见 [`docs/PLUGIN_SPI_GUIDE.md`](docs/PLUGIN_SPI_GUIDE.md)）：

- **`AlarmDetectionRule` / `AlarmRulePipeline`**：新增 Spring `@Component` 实现 `AlarmDetectionRule` 即可自动注入遥测告警管线，无需修改核心服务（参考内置插件 `LowTempBatteryProtectionPlugin`）。
- **`DeviceCommandGatewayPort`**：默认内置本地模拟 T-Box 网关，生产环境可直接替换为 EMQX MQTT 5.0 / JT808 协议适配器。
- **`CommandExecutionPolicy` / `FenceGeometryMatcher`**：可独立扩展车型安全控车规则与多边形/行政区围栏算法。

---

## 🤝 参与贡献与开源协议

- 欢迎提交 Issue 与 Pull Request！提交前请阅读 [`CONTRIBUTING.md`](CONTRIBUTING.md)，遵守六边形 DDD 分层约定（`mvn test` 内置 ArchUnit 自动拦截违规依赖）与 Conventional Commits 提交规范。
- 本项目基于 [Apache License 2.0](LICENSE) 开源发布。
