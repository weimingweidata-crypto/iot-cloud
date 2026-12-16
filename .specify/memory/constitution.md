# PolarDynamics (物联网行业) IoT Cloud Constitution

> 本宪章为 `iot-cloud`（物联网行业电动车智能网联云平台）的最高工程治理准则，深度融合 `doc/DDD_软件开发与AI编码规范.md` 与 Spec-Driven Development（GitHub Spec Kit）方法论。所有规格说明、架构设计、代码生成与 PR 评审均 MUST 严格遵守本宪章。

## Core Principles

### I. Spec-Driven First（规格先行，谋定而后动）
- 任何业务编码开始前，MUST 先完成规格定义（`spec.md`）、技术设计（`plan.md`）与任务拆解（`tasks.md`）并获得人工验收确认。
- 所有需求、状态机、字段口径与异常边界 MUST 追溯至 `doc/电动车行业ev-platform-prototype/` 原型或明确记录的架构决策记录（ADR），严禁凭空脑补或静默妥协。
- 严格遵循 `阶段 0（谋定）→ 阶段 1（0→1 P0 MVP）→ 阶段 2（1→2 加固与 P1/P2）→ 阶段 3（2→N 工业级开源）` 分批交付，每阶段交付后停机验收。

### II. Strict Atomic Domain & Bounded Context Boundaries（严守原子领域与限界上下文边界）
- 每个业务概念、状态与不变量只允许存在唯一事实来源（Single Source of Truth）。
- 严禁跨限界上下文直接注入其他模块的 Repository/Mapper 或执行跨上下文 SQL `JOIN`。
- 跨聚合引用 MUST 仅通过强类型 ID 值对象（如 `VehicleId`、`BatteryId`、`DealerId`、`UserId`）；单本地数据库事务 SHOULD 只修改一个聚合根，跨聚合协同通过领域事件（Domain Event + Outbox）实现最终一致性。

### III. Hexagonal + DDD Clean Layering（六边形分层与依赖倒置）
- 所有依赖严格指向 `Domain` 层：`Interfaces → Application → Domain ← Infrastructure`。
- `Domain` 层 MUST NOT 引入任何 Web、ORM（JPA/MyBatis）、Spring Bean、HTTP Client、MQ SDK 等基础设施依赖，保持纯业务代码零耦合。
- 坚持充血模型：严禁为聚合根/实体暴露无业务校验的公共 `setter`；状态流转 MUST 通过表达业务意图的命令方法完成并注册领域事件；并发写 MUST 校验乐观锁版本号（`row_version`）。
- 外部系统（T-Box/MQTT、短信、地图、支付、监管上报等）MUST 经过 `Infrastructure` 防腐层（ACL）接入。

### IV. Extension Over Modification（扩展优先，拒绝 if-else 膨胀）
- 当业务维度存在 ≥ 2 种差异实现或可预见扩展（如控车指令风控策略、告警规则引擎、围栏几何判定、OTA 升级策略、通知渠道、数据域权限过滤）时，MUST 采用策略模式（Strategy）、规约模式（Specification）、管道（Pipeline）或状态机实现，严禁在核心主干堆砌 `if-else / switch`。

### V. Verified Delivery & Pure Domain Testing（实测交付与纯领域单测）
- 禁止只交付未验证代码；所有交付 MUST 经过本地真实编译、静态检查/ArchUnit 架构守护测试、纯领域单元测试、接口冒烟测试及浏览器真实端到端联调。
- 核心领域逻辑变更 MUST 附带不依赖数据库与外部中间件的毫秒级纯领域单元测试，覆盖主链路与不变量边界异常。
- 所有对外命令接口与事件消费 MUST 支持幂等性（`Idempotency-Key` / `eventId` 去重），敏感字段（手机号、身份证、VIN/位置按角色）默认脱敏并全量记录审计日志。

## Technical & Engineering Standards

- **默认工程化底座**：统一环境变量隔离（`.env.example`）、版本化数据库迁移脚本（Flyway）、可复现 Seed/Mock 数据、模拟设备上报通道、Docker Compose 一键启动。
- **零硬编码敏感信息**：严禁在代码库或配置文件中提交真实密钥、令牌、生产密码或个人隐私数据。
- **统一契约与可观测性**：Web 管理端与 C 端 App 共享统一 REST 响应信封、领域错误码体系、TraceId 链路透传与结构化 JSON 日志。

## Governance & Quality Gates

- 每次变更前 MUST 明确本次变更的「原子领域归属、聚合边界与扩展点设计」。
- 每次代码提交前 MUST 对照 `doc/DDD_软件开发与AI编码规范.md` 第 7 节「AI 领域设计自检卡」逐项自检。
- 本宪章高于所有临时编码习惯；如需偏离某项原则，MUST 在 `plan.md` / ADR 中显式说明理由并获得项目负责人批准。

**Version**: 1.0.0 | **Ratified**: 2026-12-15 | **Last Amended**: 2026-12-15
