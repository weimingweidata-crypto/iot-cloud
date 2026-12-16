# 物联网行业 CloudDynamics · 电动车智能网联云平台
## 阶段 0（谋定阶段）整体业务与技术架构蓝图

> **文档状态**：阶段 0 评审稿（已初始化 GitHub Spec Kit 规格驱动底座 `.specify/`，零业务代码写入）  
> **基准依据**：`doc/电动车行业ev-platform-prototype/` 全量原型（`index.html`、`admin-platform.html`、`app-prototype.html`、`assets/admin.js`、`assets/app.js`）及 `doc/DDD_软件开发与AI编码规范.md`  
> **验收门禁**：请审阅本方案，尤其确认 **第 5 节「原型冲突/待拍板架构决策清单」** 后，启动阶段 1（0 → 1 P0 MVP 闭环）开发。

---

# 一、原型深度解析与 P0 / P1 / P2 范围清单

## 1.1 原型资产全量扫描结果

通过对 `doc/` 目录下全部 17,988 行原型与规范文件的逐项解析，项目包含两大终端原型与一套 DDD 编码规范：

| 终端/文档 | 源文件 | 规模统计 | 定位与覆盖域 |
| :--- | :--- | :--- | :--- |
| **原型总览与战略说明** | [index.html](file:///Users/weimingwei/Downloads/mayun/iot-cloud/doc/电动车行业ev-platform-prototype/index.html) | 961 行 | 产品定位、对标矩阵、12 项核心创新、6 阶段车辆生命周期、6 类业务角色、8 大功能域、高并发目标与微服务参考图 |
| **Web 云端管理后台** | [admin-platform.html](file:///Users/weimingwei/Downloads/mayun/iot-cloud/doc/电动车行业ev-platform-prototype/admin-platform.html) + [admin.js](file:///Users/weimingwei/Downloads/mayun/iot-cloud/doc/电动车行业ev-platform-prototype/assets/admin.js) | 27 个页面（8 大菜单组，多个页面含 3~12 个子页签） | 车联网运营驾驶舱、车辆档案、实时监控与远程控车、轨迹回放、报警中心、电子围栏、电池与换电、OTA、用户运营、售后工单、经销商门店、数据分析、AI 引擎、13 个创新中心模块、系统设置（RBAC/数据域/审计） |
| **C 端用户 App** | [app-prototype.html](file:///Users/weimingwei/Downloads/mayun/iot-cloud/doc/电动车行业ev-platform-prototype/app-prototype.html) + [app.js](file:///Users/weimingwei/Downloads/mayun/iot-cloud/doc/电动车行业ev-platform-prototype/assets/app.js) | 50 个屏幕（10 大旅程分组，底部 5 Tab：首页/骑行/服务/消息/我的） | 登录与扫码绑定、实时车况与无感控车、骑行数据与周报轨迹、安全防盗与围栏、车辆体检与 OTA、电池能源与换电、门店服务与报修工单、消息告警、积分会员，以及 30+ 创新/增值/整车智能化扩展屏 |
| **DDD 与 AI 编码规范** | [DDD_软件开发与AI编码规范.md](file:///Users/weimingwei/Downloads/mayun/iot-cloud/doc/DDD_软件开发与AI编码规范.md) | 255 行 | 强制性 DDD 战略/战术红线、原子领域铁律、六边形依赖倒置、5 大扩展模式、AI 自检清单（已固化入 `.specify/memory/constitution.md`） |

---

## 1.2 核心状态机与关键业务规则（提取自原型）

### 1. 车辆状态模型（正交拆分，消除原型单字段歧义）
原型 `VEH_STATUS` 将生命周期、联网状态与运动状态混在一个字段中（`inactive/idle/online/offline/repair/scrap`）。领域建模中正交拆分为 4 个维度，展示层自动映射为原型一致的徽章：
- **生命周期状态 `LifecycleStatus`**：`INACTIVE`（未激活/工厂出厂） → `ACTIVE`（已激活使用中） ⇄ `IN_REPAIR`（维修中） → `SCRAPPED`（已注销/报废，终态）
- **在线状态 `ConnectionStatus`**：`ONLINE`（近 10 分钟内有心跳） ⇄ `OFFLINE`（>10min 无心跳触发离线）
- **运动状态 `MotionStatus`**：`IDLE`（静止） ⇄ `RIDING`（骑行中，车速 > 0）
- **锁车状态 `LockStatus`**：`LOCKED`（已上锁，联动哨兵守护） ⇄ `UNLOCKED`（已解锁，10 分钟无操作自动上锁策略）
- **关键不变量**：
  - 车辆激活（`activate`）必须校验 SN/VIN 合法且未绑定其他车主；激活成功后**自动起算 3 年整车质保**并绑定默认 30 天骑行意外险权益；单个用户**最多绑定 5 台车**（`app.js:L451`）。
  - 仅处于 `ACTIVE` 且 `IDLE`（车速 = 0）状态才允许执行 `整车断电`、`OTA 升级` 等高危/安全敏感操作。

### 2. 远程控车指令状态机与分级风控
提取自 `admin.js` `drawCommandClassTable` 与 `cmdLogTable`：
- **状态流转**：`PENDING_APPROVAL`（P0 高危待审批） → `DISPATCHED`（已下发网关/设备） → `ACK_SUCCESS`（设备 ACK 成功） | `ACK_TIMEOUT`（超时未响应，仅安全类可补偿重试） | `FAILED`（执行拒绝/失败）
- **风险分级（策略驱动）**：
  - `P3 常规车控`（解锁、上锁、寻车鸣笛、开座桶、大灯）：车主/授权人或客服直接下发，强制幂等键 `Idempotency-Key` + 全量指令审计留痕。
  - `P2 诊断/电池指令`（读取故障码、BMS 检测、V2G 调度）：需车辆在线，记录诊断快照。
  - `P1 安全指令`（哨兵模式、围栏策略同步、限速下发）：生效留痕。
  - `P0 紧急高危指令`（整车断电、强制锁死）：**严禁骑行中执行（速度必须为 0）**，Web 后台下发需二次确认/审批流水号，强制写入高危审计日志。

### 3. 报警分级处置状态机
提取自 `admin.js` `initAlarm`：
- **告警类型**：低电量提醒（`<20%`）、超速告警（`>25km/h` 或新国标阈值）、振动异动、出/入电子围栏、BMS 异常（高温 `≥55℃` / 单体压差）、故障码上报（如 `P19 控制器过流`）、设备离线（`>2h`）、摔车检测、拖车模式（未解锁位移 `>30m`）。
- **等级**：`CRITICAL`（紧急，SLA 目标响应最快）/ `IMPORTANT`（重要）/ `NORMAL`（一般）。
- **状态流转**：`WAIT`（待处理） → `DOING`（处理中，客服/安全值守受理，可联动转派售后工单） → `DONE`（已闭环，含系统自动闭环或人工核销记录）。

### 4. 售后工单闭环状态机
提取自 `admin.js` `initTicket` & `app.js` `scrService`：
- **工单类型**：`REPAIR`（维修）、`MAINTENANCE`（保养）、`WARRANTY_CLAIM`（三包理赔）、`ACCIDENT`（事故协查）。
- **状态流转**：`WAIT_DISPATCH`（待派单） → `REPAIRING`（维修中，分配门店与工程师） → `WAIT_QC`（待质检，上传诊断/更换配件记录） → `CLOSED`（已闭环，含用户服务评分 1~5 分与 SLA 超时判定）。

### 5. 电池资产与换电状态机
提取自 `admin.js` `initBattery`：
- **电池状态**：`IN_STOCK`（在库） → `NORMAL`（正常在用/在柜） ⇄ `OVERHEAT_WARN`（高温预警 `≥55℃`） → `RETIRING`（待退役，`SOH < 70%` 自动标记梯次利用评估） → `RETIRED`（已退役回收）。
- **换电柜仓位**：在线 / 离线 / 故障；每个柜机维护总仓数、空仓数、满电仓数（`空仓 + 满电 + 充电中 + 故障仓 ≤ 总仓数` 强不变量）。
- **换电订单**：`IN_PROGRESS`（开仓换电中） → `COMPLETED`（换入/换出电池 SN 交换绑定 + 电量差核算 + 套餐次数扣减或按次计费） | `FAILED`（异常回滚）。

### 6. OTA 固件与灰度升级状态机
提取自 `admin.js` `initOta` & `app.js` `scrHealth`：
- **固件包状态**：`DRAFT`（草稿，未签名禁止建任务） → `SIGNED_READY`（SM2/SHA256 签名校验通过） → `GRAY_RELEASING`（灰度中） → `RELEASED`（已发布） → `DEPRECATED`（已废弃）。
- **升级任务状态**：`CREATED` → `RUNNING`（支持白名单 / 灰度百分比 / 车型定向策略） ⇄ `PAUSED`（暂停） → `COMPLETED`（收敛完成） | `ROLLED_BACK`（一键回滚，高危二次确认）。
- **车端升级前置规约（`OtaUpgradeEligibilitySpec`）**：固件已签名 **AND** 车辆电量 `SOC ≥ 30%` **AND** 车辆静止（`IDLE`） **AND** 基线版本匹配；不满足时拦截并记录失败归因（电量不足 / 信号中断 / 基线不匹配 / 签名失败）。

---

## 1.3 Web 端与 App 端 P0 / P1 / P2 功能优先级矩阵

### A. Web 云端管理平台（27 个原型页面全量映射）

| 优先级 | 交付阶段 | 页面清单（对应 `admin-platform.html`） | 范围界定与核心能力 |
| :--- | :--- | :--- | :--- |
| **P0 核心闭环** | **阶段 1 (0→1)** | 1. `dashboard` 运营驾驶舱（核心 KPI + 实时告警流 + 进行中 OTA + 趋势图 + 分布图）<br>2. `vehicle` 车辆档案中心（主数据 CRUD、多维筛选、状态芯片、车辆详情抽屉、绑定解绑）<br>3. `monitor` 实时监控中心（车辆实时地图点位、设备心跳/在线状态、远程控车下发 + 指令审计表 + **内置设备模拟上报面板**）<br>4. `track` 轨迹回放中心（按 SN/日期查询行程列表 + 轨迹地图回放 + 播放进度条）<br>5. `alarm` 报警中心（分级统计、状态筛选、受理、闭环、一键转派售后工单）<br>6. `fence` 电子围栏中心（圆形/多边形围栏 CRUD、绑定车辆/分组、启停与越界事件流）<br>7. `battery` 电池与换电（电池档案与 SOH 预警、换电柜管理、换电订单记录）<br>8. `ota` OTA 升级管理（固件仓库与签名校验、灰度/定向任务创建、暂停/恢复/回滚、失败归因统计）<br>9. `ticket` 售后工单（工单全流程流转、派单给门店工程师、质检闭环、SLA 状态）<br>10. `dealer` 经销商与门店（组织树 + 门店列表管理与库存/评分概览）<br>11. `system` 系统设置（RBAC 角色/账号管理、数据权限域规则配置、全量操作与指令审计日志） | **完整跑通「车-人-电-店-警-修-OTA-权限审计」工业级物联网主闭环，100% 真实数据库持久化 + 前后端联调。** |
| **P1 重要增强** | **阶段 2 (1→2)** | 12. `user` 用户运营（用户画像、VIP 等级分布、定向推送、营销活动与券包）<br>13. `analytics` 数据分析中心（DAU/骑行热力、留存漏斗、万台报修率与故障码 TOP、电池批次 SOH 衰减曲线）<br>14. `vehicle` 子页②~⑧深度能力（出厂流通溯源、配件替换记录、报废回收）<br>15. `monitor` / `track` / `fence` 进阶子页（失窃协查导出、骑行行为评分、围栏模板市场与双人轨迹查询授权）<br>16. `paas` PaaS 开放平台（AppKey/Secret 签名鉴权、配额限流、Webhook 回调） | 补全经营分析、用户增长、开放生态与生产级安全/可观测加固。 |
| **P2 锦上添花 / 远景创新** | **阶段 2+/3 (2→N)** | 17. `battery` 子页④~⑥（RWA 资产证券化、V2G 电网调峰、碳市场交易）<br>18. `ai` AI 智能引擎中心（预测性维护、MaaS 调度）<br>19. 创新中心 12 项扩展模块：`twin` 数字孪生、`v2x` 5G-V2X、`ubi` 保险 UBI、`carbon` 碳账户、`edge` 边缘计算、`factory` 智能工厂、`data` 数据中台、`charge` 超充微电网、`sdv` 整车 SDV、`human` AI 数字人、`compliance` 隐私计算、`global` 全球出海 | 通过后端插件化扩展点（Extension Point / Strategy）预留领域模型与 API 接口，按业务演进独立孵化，避免阶段 1 范围膨胀沦为纯静态 PPT 页面。 |

### B. C 端用户 App（50 个原型屏幕全量映射）

| 优先级 | 交付阶段 | 屏幕清单（对应 `app.js` `SCREENS`） | 核心闭环交互 |
| :--- | :--- | :--- | :--- |
| **P0 核心闭环** | **阶段 1 (0→1)** | 1. `login` 登录/注册（手机号+验证码，获取 JWT）<br>2. `bind` 绑定车辆（扫码/输入 SN 核验绑定并激活质保）<br>3. `home` 首页·车况（电量环、续航、今日里程、定位、快捷控车 4 键、高温/异常告警横幅、服务入口）<br>4. `control` 车辆控制（深色控车台：大锁键解锁/上锁、开座桶、大灯、鸣笛寻车、感应解锁开关、真实指令 ACK 反馈）<br>5. `riding` 骑行数据（今日里程/时长/均速、本周柱状图、最近行程列表）<br>6. `report` 骑行周报与轨迹回放（周度里程/减排、单次行程地图轨迹回放）<br>7. `security` 安全防盗（哨兵模式/振动/夜间/拖车/充电保护开关、1~5 级灵敏度、个人电子围栏启停与新建、紧急联系人）<br>8. `health` 车辆体检与 OTA 更新（23 项健康评分、各子系统状态、检测并触发可用固件更新）<br>9. `message` 消息告警中心（真实告警/系统通知列表、未读红点、单条/全部已读）<br>10. `service` 服务（附近门店与换电柜列表、**一键报修/预约保养真实创建工单**、**我的工单实时进度与评分**、保修查询）<br>11. `me` 我的（个人信息、已绑定车辆列表与切换/解绑、添加车辆、我的工单入口） | **完整跑通「登录 → 绑车激活 → 实时看车/远程控车 → 骑行与轨迹 → 防盗围栏与告警 → 体检与 OTA → 门店换电与报修工单」C 端 5 Tab 核心闭环，与 Web 端数据实时双向联动。** |
| **P1 重要增强** | **阶段 2 (1→2)** | 12. `keyshare` 数字钥匙分享（1 车最多 5 把临时钥匙，有效期与权限控制）<br>13. `battery` 电池与换电套餐详情（SOH 卡片、换电扫码/模拟换电下单、月卡余次）<br>14. `ota` 整车 OTA 中心（多 ECU 固件详情与升级日志）<br>15. `mall` 积分商城（每日签到、里程任务积分、商品兑换）<br>16. `kyc` 实名认证、`delivery` 交付验收、`charge` 充电网络地图、`subscribe` 功能订阅商城、`family` / `familyGuard` 家庭亲情守护 | 增强车主留存、换电商业化与家庭共享体验。 |
| **P2 锦上添花 / 远景创新** | **阶段 2+/3 (2→N)** | `find` AR寻车、`adas` 智驾L2+、`twin` 数字孪生、`carbon` 碳账户、`assistant` AI助理、`plan` MaaS 顺风调度、`insurance` UBI、`factory` 工厂直播、`dev` 开发者、`privacy` 隐私中心、`global` 海外版、`helmet`、`fleet`、`custom`、`community`、`cockpit`、`academy`、`scenes`、`familyPro`、`academyPro`、`aihelp`、`credit`、`diag`、`cross`、`hud`、`nvh`、`climate`、`coach`、`lca`（共 29 屏） | 保持独立领域扩展边界，按插件/子模块在后续版本迭代接入。 |

### C. 阶段 1（0 → 1）P0 七大端到端黄金闭环（验收演示主线）

```mermaid
flowchart LR
    A["1. 车辆建档<br/>(Web 车辆档案)"] --> B["2. 扫码绑定激活<br/>(App 绑车 -> 质保起算)"]
    B --> C["3. 遥测心跳上报<br/>(模拟 T-Box / MQTT)"]
    C --> D["4. 实时车况与控车<br/>(App/Web 下发 -> 设备 ACK + 审计)"]
    C --> E["5. 行程切分与轨迹<br/>(Web/App 轨迹回放 + 周报)"]
    C --> F["6. 围栏越界/高温告警<br/>(规则引擎 -> App 消息 + Web 报警中心)"]
    F --> G["7. 告警转工单/App 报修<br/>(待派单->维修->质检->闭环 + 评分)"]
    A --> H["8. 电池/换电 & OTA 灰度<br/>(Web 发任务 -> App 体检更新校验)"]
```

---

# 二、DDD 战略与战术设计方案

严格遵守 [DDD_软件开发与AI编码规范.md](file:///Users/weimingwei/Downloads/mayun/iot-cloud/doc/DDD_软件开发与AI编码规范.md) 及 `.specify/memory/constitution.md`。

## 2.1 统一语言（Ubiquitous Language）

| 中文业务术语 | 统一英文命名 | 明确定义与口径 |
| :--- | :--- | :--- |
| 整车 / 车辆档案 | `Vehicle` | 拥有唯一 `VehicleSn`（如 `YD2026080012345`）与 `Vin`（17 位车架号）的电动车资产聚合根 |
| 车载终端 | `TBox` | 车端网联盒子（含 `imei`、`firmwareVersion`），负责遥测上行与指令下行 ACK |
| 车辆激活 | `VehicleActivation` | 车主扫码/核验绑定车辆的业务动作，触发质保期（默认 3 年）起算 |
| 车况遥测快照 | `TelemetrySnapshot` | 某时刻上报的电量 `soc`、位置 `GeoPoint`、车速 `speedKmh`、电池温度 `batteryTempC`、锁态、故障码 |
| 骑行行程 | `RidingTrip` | 由连续遥测点按点火/静默间隔切分的单次骑行记录（起止时间、里程、时长、均速、电耗、轨迹点集） |
| 远程控车指令 | `RemoteCommand` | 由车主或运维人员下发至车辆的异步控制命令，带幂等键、风控等级、执行状态与设备 ACK |
| 电子围栏 | `Geofence` | 圆形或闭环多边形地理区域策略，支持绑定单车/车队/门店及生效时段与告警动作 |
| 车辆告警 | `VehicleAlarm` | 规则引擎检测到的异常安全/故障事件（拖车、越界、高温、低电、超速、摔车、故障码、离线） |
| 电池资产 | `BatteryAsset` | 拥有唯一 `BatterySn`、规格、SOH 健康度、循环次数与实时温度的可流转动力电池 |
| 换电柜 / 换电订单 | `SwapCabinet` / `SwapOrder` | 提供电池充换电的站点柜机及其单次「旧电换入 + 满电换出」交易记录 |
| 固件包 / OTA 任务 | `FirmwarePackage` / `OtaCampaign` | 经加密签名的 ECU 升级镜像及面向目标范围的灰度升级编排任务 |
| 售后工单 | `ServiceTicket` | 围绕维修/保养/三包理赔/事故协查的履约闭环单据，含派单、SLA 倒计时、质检与评价 |
| 渠道组织 / 门店 | `DealerOrg` / `ServiceStore` | 总部→大区→省代→门店的树状渠道体系，同时作为数据权限域隔离的锚点 |
| 数据权限域 | `DataScope` | 基于组织与角色的行列级访问边界（全量/省代/门店/脱敏/轨迹受限） |

---

## 2.2 子域分类与限界上下文（Bounded Context）映射

系统划分为 **8 个高内聚限界上下文**，各上下文物理分模块、严禁跨库表直接 JOIN：

| 序号 | 限界上下文 | 子域类型 | 核心职责（原子领域） | 阶段归属 |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `vehicle-asset`（车辆资产上下文） | **核心域** | 车辆档案、出厂批次、硬件关联、车主绑定/激活/质保起算、生命周期状态流转 | P0（阶段 1） |
| 2 | `telemetry-control`（车联监控与控车上下文） | **核心域** | 遥测上行接入、实时车况影子（Digital Shadow）、行程切分与轨迹回放、远程控车指令与风控 ACK | P0（阶段 1） |
| 3 | `safety-alarm`（安防围栏与告警上下文） | **核心域** | 电子围栏配置、防盗偏好（哨兵/灵敏度）、规则引擎判定、报警分级处置与闭环 | P0（阶段 1） |
| 4 | `energy-battery`（电池与能源上下文） | **核心域** | 电池档案与 SOH 状态、换电柜仓位状态、换电订单与电量差核算（预留 BaaS/V2G/RWA 扩展点） | P0（阶段 1） |
| 5 | `ota-diagnostic`（OTA 与诊断上下文） | **支撑域** | 固件仓库与签名校验、灰度升级任务编排、升级准入规约校验、车辆体检与故障码诊断 | P0（阶段 1） |
| 6 | `aftersales-channel`（售后与渠道上下文） | **支撑域** | 经销商组织树、门店网点、售后工单全流程流转与 SLA 监控 | P0（阶段 1） |
| 7 | `iam-audit`（统一鉴权与审计上下文） | **通用域** | C 端用户与 B 端管理员认证（JWT）、RBAC 角色权限、数据权限域（DataScope）、安全审计与脱敏 | P0（阶段 1） |
| 8 | `member-growth`（会员增长与开放生态上下文） | **支撑域** | 会员成长值/积分商城、营销活动、消息多通道推送、PaaS 开放平台 API 签名与配额 | P1（阶段 2） |

### 上下文映射关系图（Context Map）

```mermaid
flowchart TB
    subgraph Generic["通用域 Generic"]
        IAM["iam-audit<br/>认证 / RBAC / 数据域 / 审计"]
    end

    subgraph Core["核心域 Core"]
        VEH["vehicle-asset<br/>车辆主数据与生命周期"]
        TEL["telemetry-control<br/>遥测影子 / 轨迹 / 远程控车"]
        ALM["safety-alarm<br/>电子围栏 / 防盗 / 报警处置"]
        ENG["energy-battery<br/>电池资产 / 换电柜 / 换电订单"]
    end

    subgraph Supporting["支撑域 Supporting"]
        OTA["ota-diagnostic<br/>固件仓库 / 灰度OTA / 体检"]
        SVC["aftersales-channel<br/>售后工单 / 经销商 / 门店"]
        MBR["member-growth (P1)<br/>会员积分 / 营销 / 开放平台"]
    end

    TEL -- "Domain Event: TelemetryReportedEvent<br/>(ACL + Outbox 异步)" --> ALM
    TEL -- "Domain Event: TelemetryReportedEvent" --> ENG
    TEL -- "Domain Event: TripCompletedEvent" --> VEH
    ALM -- "Domain Event: AlarmEscalatedEvent<br/>(一键转派工单)" --> SVC
    SVC -- "Domain Event: TicketOpened / ClosedEvent" --> VEH
    VEH -- "OHS 只读查询端口 (VehicleQueryPort)" --> TEL
    VEH -- "OHS 只读查询端口" --> OTA
    OTA -- "OHS 指令下发端口" --> TEL
    IAM -. "OHS 鉴权与数据域过滤 / 审计事件订阅" .-> VEH
    IAM -. "审计订阅" .-> TEL
    IAM -. "审计订阅" .-> ALM
    IAM -. "审计订阅" .-> SVC
    VEH -- "Domain Event: VehicleActivatedEvent" --> MBR
```

---

## 2.3 战术设计：聚合根、值对象、领域事件与五大扩展点

### 核心聚合根与不变量清单

| 上下文 | 聚合根（Aggregate Root） | 关键值对象（Value Object） | 核心领域行为（拒绝裸 Setter） | 发布的领域事件 |
| :--- | :--- | :--- | :--- | :--- |
| `vehicle-asset` | `Vehicle` | `VehicleId`, `VehicleSn`, `Vin`, `ModelSpec`, `HardwareProfile`, `WarrantyPeriod` | `bindAndActivate(ownerId, proof, now)`, `unbind(operator)`, `enterRepair(ticketId)`, `completeRepair()`, `scrap(reason)`, `accumulateMileage(deltaKm)` | `VehicleRegisteredEvent`, `VehicleActivatedEvent`, `VehicleStatusChangedEvent` |
| `telemetry-control` | `VehicleShadow` | `GeoPoint`, `BatteryTelemetry`, `MotionState`, `LockState` | `applyTelemetry(packet)` | `TelemetryReportedEvent`, `VehicleHeartbeatLostEvent` |
| `telemetry-control` | `RemoteCommand` | `CommandId`, `IdempotencyKey`, `CommandType`, `RiskLevel` | `issue(shadow, riskPolicy)`, `approve(approverId)`, `acknowledgeSuccess(payload)`, `markFailed(reason)` | `RemoteCommandIssuedEvent`, `RemoteCommandCompletedEvent` |
| `telemetry-control` | `RidingTrip` | `TripId`, `DateTimeRange`, `DistanceKm`, `SocConsumption` | `appendPoint(pt)`, `finish(endPoint, endSoc)` | `TripCompletedEvent` |
| `safety-alarm` | `Geofence` | `FenceId`, `FenceGeometry`（Circle/Polygon）, `ActiveTimeWindow`, `TriggerPolicy` | `updateGeometry(...)`, `toggle(enabled)`, `evaluate(geoPoint, now)` | `GeofenceBreachedEvent` |
| `safety-alarm` | `VehicleAlarm` | `AlarmId`, `AlarmType`, `AlarmSeverity`, `AlarmLocation` | `accept(operatorId)`, `escalateToTicket(ticketId)`, `resolve(operatorId, note)` | `AlarmTriggeredEvent`, `AlarmResolvedEvent` |
| `energy-battery` | `BatteryAsset` | `BatteryId`, `BatterySn`, `BatterySpec`, `SohPercent` | `recordTelemetry(soh, tempC, cycles)`, `bindToVehicle(vehicleId)`, `moveToCabinet(cabinetId, slotNo)`, `markRetiring()` | `BatteryOverheatDetectedEvent`, `BatteryRetiringTriggeredEvent` |
| `energy-battery` | `SwapCabinet` | `CabinetId`, `CabinetCode`, `SlotInventory` | `reserveSwap()`, `completeSwap(inBattery, outBattery)` | `SwapOrderCompletedEvent` |
| `ota-diagnostic` | `OtaCampaign` | `CampaignId`, `FirmwareVersion`, `RolloutStrategy` | `start()`, `pause(operator)`, `resume(operator)`, `rollback(operator, approval)`, `recordVehicleResult(vehicleId, result)` | `OtaCampaignStartedEvent`, `OtaUpgradeFinishedEvent` |
| `aftersales-channel` | `ServiceTicket` | `TicketId`, `TicketNo`, `TicketType`, `SlaDeadline`, `ServiceRating` | `dispatch(storeId, engineerId)`, `submitForQc(diagnosis, parts)`, `close(rating, note)` | `TicketCreatedEvent`, `TicketDispatchedEvent`, `TicketClosedEvent` |

### 五大扩展点设计（杜绝主干 `if-else` 膨胀）

| 可扩展业务维度 | 采用模式 | 接口契约与首批实现 |
| :--- | :--- | :--- |
| 1. **远程指令风控与校验** | **策略模式（Strategy）+ 注册表** | `CommandExecutionPolicy` → `RoutineControlPolicy (P3)`、`DiagnosticCommandPolicy (P2)`、`SafetyCommandPolicy (P1)`、`EmergencyPowerOffPolicy (P0，强制车速=0 + 审批校验)` |
| 2. **围栏几何空间判定** | **策略模式（Strategy）** | `FenceGeometryMatcher` → `CircleFenceMatcher`（Haversine 距离判定）、`PolygonFenceMatcher`（Ray-Casting 射线法判定），未来零改动扩展 `RouteFenceMatcher` |
| 3. **告警触发规则链** | **规约模式（Specification）+ 管道（Pipeline）** | `AlarmDetectionRule` → `OverheatRule (≥55℃)`、`LowBatteryRule (<20%)`、`OverspeedRule (>25km/h)`、`GeofenceBreachRule`、`FaultCodeRule`、`TowMotionRule` |
| 4. **OTA 升级前置准入** | **规约组合（Composite Specification）** | `OtaEligibilitySpec = SignedFirmwareSpec.and(SocAtLeast30Spec).and(VehicleIdleSpec).and(BaselineVersionMatchSpec)` |
| 5. **设备下行与消息通知通道** | **端口与防腐层（Port & ACL）** | `DeviceCommandGatewayPort`（默认 `SimulatedDeviceGatewayAdapter`，阶段 2 无缝切换 `EmqxMqttGatewayAdapter`）；`NotificationChannelPort`（`InAppNotificationAdapter` / `SmsMockAdapter`） |

---

# 三、整体技术架构、数据库与接口契约设计

## 3.1 技术栈选型（兼顾工业级标准与本地实测可落地性）

结合本地已安装环境（`Java 21`、`Maven 3.9.9`、`Node v24.13`、`pnpm 11.17`、`Docker 29.8`、`Docker Compose 5.5`、`uv/uvx`）与原型微服务参考图，提出以下推荐选型：

| 层面 | 推荐选型 | 选型理由 |
| :--- | :--- | :--- |
| **后端框架** | **Java 21 + Spring Boot 3.4 + Maven 多模块（DDD 模块化单体）** | 与原型推荐技术栈一脉相承；通过 Maven 子模块物理隔离 `domain / application / infrastructure / interfaces`，**阶段 1 低运维成本一键跑通，阶段 2/3 可零重构成本拆分为独立微服务**；引入 **ArchUnit** 作为 CI 架构依赖守护门禁。 |
| **数据库与迁移** | **PostgreSQL 16 + Flyway + Spring Data JDBC / MyBatis-Plus（仅限 Infrastructure 层）** | PostgreSQL 单库同时满足事务强一致（ACID）、JSONB（灵活扩展硬件/体检/审计快照）、几何/空间查询与轻量时序索引，且具备顶级开源口碑；Flyway 管理版本化迁移与 Seed 初始化数据。 |
| **缓存与异步总线** | **Redis 7 + 数据库 Outbox 表（阶段 1）→ Kafka + TDengine（阶段 2/3 演进开关）** | 阶段 1 用 Redis 承接车辆实时影子缓存、分布式锁与幂等键去重，Outbox 表保障领域事件可靠发布；保持端口抽象，阶段 2 可插拔切换 Kafka/TDengine。 |
| **设备接入协议** | **MQTT（EMQX / Mosquitto 可选容器）+ HTTP Telemetry 模拟器接口** | 通过 `DeviceGatewayPort` 防腐层统一接入；阶段 1 内置可视化「设备模拟器」支持一键推送真实遥测、轨迹与故障事件，确保无物理硬件也能 100% 实测端到端闭环。 |
| **Web 管理后台** | **React 19 + TypeScript + Vite + Tailwind CSS + Recharts/ECharts + Leaflet（离线瓦片/矢量兜底）** | 深度复刻原型深蓝科技/物联网绿工业视觉风格与 1440px 响应式多级菜单布局；强类型 OpenAPI/TypeScript 共享契约。 |
| **C 端用户 App** | **React 19 + TypeScript + Vite（移动优先 PWA，375×812 视口 + 桌面端手机模拟框切换）** | 与 Web 端同构于 `pnpm workspace`，共享 `packages/shared-api` 契约与校验逻辑；阶段 1 即可在真实浏览器中与 Web 端同屏双向联调。*(备选方案见第 5 节确认项)* |
| **容器化与工程质量** | **Docker Compose 一键启动 + JUnit 5 + ArchUnit + Testcontainers + Vitest + ESLint/Checkstyle** | 保证从阶段 1 起即具备「3 分钟一键拉起 + 全自动测试验证」的开源项目质感。 |

---

## 3.2 系统六边形分层架构图

```mermaid
flowchart TB
    subgraph Clients["多端接入层"]
        WEB["Web 管理后台<br/>(apps/admin-web)"]
        APP["C 端用户 App<br/>(apps/rider-app)"]
        SIM["设备 / 模拟 T-Box<br/>(MQTT / Telemetry API)"]
    end

    subgraph Interfaces["Interfaces 层 (REST / WebSocket / MQTT Adapter)"]
        REST["REST Controllers<br/>统一响应 / 参数校验 / 幂等键拦截"]
        AUTH["JWT Auth & DataScope Filter<br/>RBAC / 数据域上下文注入"]
        WS["SSE / WebSocket 实时推送<br/>实时车况与告警流"]
    end

    subgraph Application["Application 层 (薄编排 / 事务边界 / CQRS)"]
        CMD["Command Handlers<br/>加载聚合 -> 调领域方法 -> 保存 -> 写 Outbox"]
        QRY["Query Services (ReadModel)<br/>驾驶舱聚合 / 分页检索 / 轨迹回放"]
        EVT_H["Domain Event Subscribers<br/>跨上下文异步协同 / 审计落库"]
    end

    subgraph Domain["Domain 层 (零框架依赖纯 Java 21)"]
        AGG["聚合根 / 实体 / 值对象<br/>(Vehicle, VehicleShadow, RemoteCommand,<br/>Geofence, VehicleAlarm, BatteryAsset, OtaCampaign, ServiceTicket)"]
        POL["策略 / 规约 / 领域服务<br/>(CommandPolicy, AlarmRules, FenceMatcher, OtaSpec)"]
        PORT["仓储与外部端口接口 (Repository & Ports)"]
    end

    subgraph Infra["Infrastructure 层 (依赖倒置实现)"]
        REPO["PostgreSQL Repository Impls + PO/DO Mapper"]
        OUTBOX["Transactional Outbox Poller / Event Bus"]
        CACHE["Redis Shadow & Idempotency Store"]
        ACL["外部防腐层 ACL<br/>(DeviceGateway / SmsMock / Storage)"]
    end

    WEB & APP --> AUTH --> REST
    WEB & APP --> WS
    SIM --> ACL
    REST & WS --> CMD & QRY
    CMD --> AGG & POL & PORT
    EVT_H --> CMD
    REPO & OUTBOX & CACHE & ACL -.->|实现 Port| PORT
    QRY --> REPO & CACHE
```

---

## 3.3 核心数据库 ER 设计（阶段 1 核心表，全部含 `row_version` 与审计时间戳）

```mermaid
erDiagram
    sys_org ||--o{ sys_user : "归属组织"
    sys_role ||--o{ sys_user_role : "绑定"
    sys_user ||--o{ sys_user_role : "拥有"
    sys_org ||--o{ service_store : "下辖门店"

    rider_account ||--o{ vehicle : "最多绑定5台"
    service_store ||--o{ vehicle : "归属门店"
    battery_asset ||--o| vehicle : "当前绑定电池"

    vehicle ||--|| vehicle_shadow : "实时车况影子"
    vehicle ||--o{ telemetry_point : "时序遥测点"
    vehicle ||--o{ riding_trip : "切分行程"
    vehicle ||--o{ remote_command : "控车指令"
    vehicle ||--o{ vehicle_alarm : "触发告警"
    vehicle ||--o{ service_ticket : "关联工单"

    geofence ||--o{ geofence_binding : "绑定车辆/组"
    swap_cabinet ||--o{ swap_order : "发生换电"
    firmware_package ||--o{ ota_campaign : "发布任务"
    ota_campaign ||--o{ ota_vehicle_task : "单车执行明细"
    vehicle_alarm ||--o| service_ticket : "转派工单"
```

### 关键表字段与约束设计要点
- **并发与幂等**：所有聚合根主表强制包含 `row_version BIGINT NOT NULL DEFAULT 0`（乐观锁）；`remote_command` 表对 `(vehicle_id, idempotency_key)` 建立唯一索引；`outbox_event` 表与业务变更同事务写入，消费者通过 `event_consumed_log(event_id, consumer_group)` 保证幂等。
- **数据域与脱敏**：`vehicle`、`service_ticket`、`swap_cabinet` 冗余只读归属索引字段 `org_id`、`store_id`，支撑 `DataScope` 行级过滤；手机号原文加密存储（AES-GCM）+ 展示层统一按策略脱敏（如 `138****6211`）。
- **核心表清单（Flyway `V1__init_schema.sql`）**：
  1. `iam-audit`：`sys_org`、`sys_role`、`sys_user`、`sys_user_role`、`data_scope_rule`、`rider_account`、`audit_log`
  2. `vehicle-asset`：`vehicle_model`、`vehicle`、`vehicle_binding_history`
  3. `telemetry-control`：`vehicle_shadow`、`telemetry_point`、`riding_trip`、`remote_command`
  4. `safety-alarm`：`geofence`、`geofence_binding`、`vehicle_security_setting`、`vehicle_alarm`
  5. `energy-battery`：`battery_asset`、`swap_cabinet`、`swap_order`
  6. `ota-diagnostic`：`firmware_package`、`ota_campaign`、`ota_vehicle_task`、`vehicle_health_report`
  7. `aftersales-channel`：`service_store`、`service_ticket`、`ticket_timeline`
  8. `platform-infra`：`outbox_event`、`event_consumed_log`

---

## 3.4 Web / App 统一 API 契约、鉴权、错误码与日志规范

### 1. URL 命名与版本控制
- **Web 管理端 API**：`/api/v1/admin/{context}/{resource}`（如 `/api/v1/admin/vehicles`、`/api/v1/admin/alarms/{id}/accept`）
- **C 端 App API**：`/api/v1/app/{context}/{resource}`（如 `/api/v1/app/vehicles/bind`、`/api/v1/app/vehicles/{id}/commands`）
- **设备接入 / 模拟器 API**：`/api/v1/iot/telemetry`、`/api/v1/iot/commands/{commandId}/ack`
- **实时流推送**：`/api/v1/stream/admin/events`（SSE，实时刷新驾驶舱告警流与监控点位）、`/api/v1/stream/app/vehicles/{id}`

### 2. 统一响应信封与幂等头
```json
{
  "code": "OK",
  "message": "success",
  "data": { },
  "traceId": "tr_01J...",
  "timestamp": "2026-12-15T19:50:00+08:00"
}
```
- 所有写命令接口（控车、绑车、派单、换电、创建 OTA）支持请求头 `Idempotency-Key: <uuid>`，并支持乐观锁 `rowVersion` 字段传递，冲突返回 HTTP `409` + 领域错误码 `COMMON_CONCURRENT_CONFLICT`。

### 3. 领域错误码规范（`<CONTEXT>_<REASON>`）
- `AUTH_INVALID_CREDENTIALS` / `AUTH_TOKEN_EXPIRED` / `AUTH_FORBIDDEN_DATA_SCOPE`
- `VEH_ALREADY_BOUND` / `VEH_BIND_LIMIT_EXCEEDED`（超过 5 台）/ `VEH_INVALID_STATE_TRANSITION`
- `CMD_VEHICLE_IN_MOTION_FORBIDDEN`（骑行中禁止断电）/ `CMD_APPROVAL_REQUIRED`（P0 需审批）/ `CMD_DUPLICATE_IDEMPOTENCY`
- `OTA_FIRMWARE_UNSIGNED` / `OTA_SOC_BELOW_THRESHOLD`（电量 <30%）/ `OTA_VEHICLE_NOT_IDLE`
- `TICKET_INVALID_TRANSITION` / `BATT_CABINET_NO_FULL_SLOT`

### 4. 双端鉴权与配置/日志治理
- **鉴权体系**：独立颁发两类签名 JWT（`audience=admin` 含 `roleCodes`、`orgId`、`storeId`、`dataScope`；`audience=rider` 含 `riderId`），Access Token 2h + Refresh Token 7d；B 端接口受 `@RequirePermission` 与 `DataScopeContext` 双重拦截。
- **日志与可观测**：SLF4J + Logback JSON 结构化日志，MDC 自动注入 `traceId`、`userId`、`clientType`、`vehicleSn`；脱敏过滤器自动掩码手机号、密码、Token；Spring Boot Actuator 暴露 `/actuator/health`、`/actuator/metrics`。
- **配置隔离**：严格区分 `application.yml`（公共默认）、`application-dev.yml`、`application-docker.yml`、`application-test.yml`，敏感变量全部通过 `${ENV_VAR}` 注入，提供 `.env.example`。

---

# 四、工程目录骨架、Spec-Kit 工作流与分阶段排期

## 4.1 已完成的 Spec-Driven Development 初始化

本阶段已通过 `uvx --from git+https://github.com/github/spec-kit.git specify init --here --integration agy` 完成项目初始化，并已将 DDD 编码红线固化进 [.specify/memory/constitution.md](file:///Users/weimingwei/Downloads/mayun/iot-cloud/.specify/memory/constitution.md)。

后续每个阶段均严格执行 Spec Kit 闭环：
`Constitution（原则） → /speckit-specify（功能规格） → /speckit-plan（架构方案） → /speckit-tasks（原子任务拆解） → Implement + Verify（编码与实测验证）`

## 4.2 目标 Monorepo 工程目录骨架

```text
iot-cloud/
├── .specify/                          # GitHub Spec Kit 治理与宪章（已初始化）
├── specs/                             # 分阶段 Spec / Plan / Tasks / ADR 文档
│   └── 001-stage1-p0-mvp/
├── doc/                               # 原始原型与 DDD 编码规范
├── backend/                           # Java 21 + Spring Boot 3.4 Maven 多模块（DDD 分层）
│   ├── pom.xml
│   ├── cloud-common/                  # 统一错误码、基础值对象、DomainEvent/Outbox 抽象
│   ├── cloud-domain/                  # 【纯领域层】零框架依赖，按 7 个限界上下文分包
│   │   └── src/main/java/com/clouddynamics/iot/domain/
│   │       ├── vehicle/               # 车辆资产聚合、值对象、仓储接口
│   │       ├── telemetry/             # 车况影子、轨迹行程、远程控车、风控策略
│   │       ├── alarm/                 # 电子围栏、几何策略、告警规则与处置聚合
│   │       ├── battery/               # 电池资产、换电柜、换电订单
│   │       ├── ota/                   # 固件包、灰度任务、升级准入规约
│   │       ├── aftersales/            # 经销商、门店、售后工单与 SLA
│   │       └── iam/                   # 账号、角色、数据域策略、审计模型
│   ├── cloud-application/             # 【应用层】Command/Query Handler、事务边界、事件编排
│   ├── cloud-infrastructure/          # 【基础设施层】PostgreSQL Repo、Flyway、Redis、Outbox、ACL/模拟器
│   ├── cloud-interfaces/              # 【接口适配层】Admin/App/IoT REST API、SSE、鉴权过滤器、OpenAPI
│   └── cloud-bootstrap/               # 启动入口、ArchUnit 架构守护测试、集成测试
├── frontend/                          # pnpm Workspace 前端工程
│   ├── package.json
│   ├── pnpm-workspace.yaml
│   ├── packages/
│   │   └── shared-api/                # 共享 TypeScript 领域类型、API Client、错误码映射
│   └── apps/
│       ├── admin-web/                 # Web 云端管理后台（P0 11 大模块 + 模拟设备面板）
│       └── rider-app/                 # C 端用户 App（P0 11 屏 + 5 Tab + 手机视口模式）
├── deploy/
│   ├── docker-compose.yml             # 一键启动 PostgreSQL + Redis + Backend + Admin + App
│   └── env/.env.example               # 环境变量模板（零硬编码密钥）
└── scripts/
    └── smoke-test.sh                  # 阶段 1 P0 全链路自动化冒烟脚本
```

## 4.3 0 → 1 → 2 → N 分阶段交付排期与验收门禁（DoD）

| 阶段 | 目标与交付内容 | 核心验收标准（DoD） |
| :--- | :--- | :--- |
| **阶段 0（当前）** | 原型深度解析、P0/P1/P2 矩阵、DDD 战略/战术蓝图、数据库与 API 契约、Spec-Kit 初始化与目录骨架 | 用户审阅并确认本蓝图及第 5 节待拍板决策项 |
| **阶段 1（0 → 1）<br/>MVP 核心闭环** | 跑通 **Web 11 大模块 + App 11 核心屏 + 模拟设备遥测** 7 大 P0 闭环：<br/>• **Sprint 1A**：工程底座（Maven/pnpm/Docker Compose/Flyway/Seed 数据）+ `iam-audit` + `vehicle-asset`（建档/扫码绑定激活）<br/>• **Sprint 1B**：`telemetry-control`（遥测影子/模拟上报/实时监控/控车 ACK/行程轨迹回放）+ `safety-alarm`（围栏/防盗/告警规则/处置）<br/>• **Sprint 1C**：`energy-battery`（电池/换电柜/换电订单）+ `ota-diagnostic`（固件签名/灰度任务/App 体检升级）+ `aftersales-channel`（门店/工单闭环）<br/>• **Sprint 1D**：Web 端 & App 端全量 P0 页面真实联调、ArchUnit + 领域单测 + 接口冒烟测试 + 浏览器实测截图验证 | 1. `mvn test` 全绿（含纯领域单测 + ArchUnit 依赖红线零违规）<br/>2. `pnpm lint && pnpm build` 全绿<br/>3. `docker compose up` 一键拉起后，7 大 P0 闭环在 Web 与 App 真实浏览器交互全部跑通并落库<br/>4. 输出结构化交付报告 |
| **阶段 2（1 → 2）<br/>工程化加固 & P1** | 补齐 P1 功能（用户运营、数据分析中心、数字钥匙分享、积分商城、换电套餐、PaaS 开放平台）；接入真实 EMQX MQTT + 可选 Kafka/TDengine 适配；完善安全加固（限流/MFA/密码策略/双人轨迹授权）、可观测性（Prometheus/Grafana/Tracing）、CI 流水线（GitHub Actions） | 核心领域测试覆盖率 ≥ 85%；全接口集成测试通过；CI 自动化门禁全绿 |
| **阶段 3（2 → N）<br/>工业级开源标杆** | 插件化扩展机制（支持 P2 能源金融/V2G/AI 引擎按需挂载）；全面安全审计剥离硬编码敏感配置；完善中英双语 `README.md`、架构全景图、3 分钟 Quick Start、`CONTRIBUTING.md`、Commitlint、`LICENSE` 与生产部署指南 | 第三方开发者可凭 README 3 分钟本地跑通并按文档新增一个自定义告警策略或业务扩展点 |

---

# 五、原型逻辑冲突、隐含假设与待您确认的 4 项关键决策

在进入阶段 1 编码前，以下 4 项原型冲突与架构抉择请您拍板（每项均给出推荐方案与备选方案）：

### 决策 1：后端技术栈与阶段 1 架构形态
- **推荐方案 A**：**Java 21 + Spring Boot 3.4（DDD 模块化单体）+ PostgreSQL 16 + Redis 7**（遵循原型 Java 生态，阶段 1 精简中间件，靠 Maven 模块边界 + ArchUnit 守护 DDD，阶段 2/3 可无缝拆分微服务并外挂 TDengine/Kafka）。
- **备选方案 B**：**TypeScript (NestJS) + PostgreSQL + Redis**（前后端同语言，迭代快，但偏离原型 Java 车联网技术体系与大型企业级标准）。
- **备选方案 C**：**阶段 1 直接拆分 6~8 个 Spring Cloud 微服务 + MySQL + EMQX + Kafka + TDengine**（贴合终态架构图，但本地开发调试与硬件资源开销极重，阶段 1 交付风险高）。

### 决策 2：C 端 App 端阶段 1 实现形态
- **推荐方案 A**：**React 19 + TypeScript + Vite 移动优先 Web App（PWA）**，支持真实手机浏览器直接访问，同时在桌面浏览器中提供 `375×812` 高保真交互视口，与 Web 管理端共享 `packages/shared-api` 强类型契约，阶段 1 即可浏览器端到端实测联调。
- **备选方案 B**：**React Native / Flutter / Uni-app**（更贴近原生安装包形态，但需配置 Xcode/Android Studio 模拟器构建链，阶段 1 交付周期显著拉长且自动化浏览器联调受限）。

### 决策 3：原型内部数据口径冲突的统一处理方式
研读原型发现多处静态数据矛盾（如车辆数 `1,286,540` vs `486 万`；个人综合资产 `¥16,425` 与分项合计 `¥27,725` 不一致；同用户 BaaS 月租在首页为 `¥69/月`、在「我的」为 `¥99/月`）。
- **推荐处理**：彻底废除静态写死统计口径，**所有 KPI、资产汇总、状态计数均由后端基于真实数据库 Seed 数据与实时操作动态计算**，保证 Web 端与 App 端数据 100% 数学自洽。

### 决策 4：阶段 1 的 P0 范围边界与高危规则默认落地
- **推荐确认**：阶段 1 严格聚焦上述 **Web 11 大核心模块 + App 11 核心屏 + 内置可交互设备模拟器**，将 `创新中心 12 项`、`RWA/V2G/碳交易` 及 `App 29 个远景扩展屏` 归入阶段 2/3（并在菜单/入口中标注演进路线或通过扩展点预留），同时在阶段 1 即落地核心生产安全规则（单用户最多绑 5 台车、P0 整车断电需车速=0+审批、OTA 需签名+电量≥30%+静止、门店数据域隔离与手机号脱敏）。

---

> 请您审阅以上阶段 0 蓝图，确认或调整这 4 项决策。一经确认，我将立即生成 `specs/001-stage1-p0-mvp/` 下的 `spec.md`、`plan.md`、`tasks.md` 并启动 **阶段 1（0 → 1）MVP 闭环开发**！
