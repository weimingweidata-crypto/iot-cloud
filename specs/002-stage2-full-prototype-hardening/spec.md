# Feature Specification: Stage 2 (1 → 2) Full Prototype Parity & Engineering Hardening

**Feature ID**: `002-stage2-full-prototype-hardening`  
**Status**: Active  
**Date**: 2026-12-16  

## 1. Auth & Test Data Reliability Fixes
- Dual-token JWT architecture: `accessToken` (24h dev / configurable) + `refreshToken` (30d).
- `POST /api/v1/admin/auth/refresh` and `POST /api/v1/app/auth/refresh` renew access tokens seamlessly.
- `@polar/shared-api` transparently retries `401` once via refresh token; if refresh fails, clears stale session and triggers `onUnauthorized` redirect to login.
- Scheduled demo heartbeat keep-alive + rich `V3__stage2_full_schema_and_seed.sql` dataset + one-click "刷新演示心跳与数据" admin utility.

## 2. Full Web Admin Parity (All 27 Prototype Menus)
- Existing 11 P0 modules upgraded (including Battery RWA/V2G/Carbon sub-tabs, Vehicle traceability, Monitor simulator).
- Newly implemented 16 modules backed by real PostgreSQL persistence & interactive actions:
  1. `user` 用户运营（车主画像、冻结/解冻、VIP 分布、营销活动新建与定向推送）
  2. `analytics` 数据分析中心（骑行与活跃、留存漏斗、万台报修与故障码 TOP、电池批次 SOH 衰减）
  3. `ai` AI 智能引擎中心（预测性维护高风险 TOP + 一键预派真实工单、推理延迟监控、MaaS 顺风撮合、电池估值）
  4. `twin` 整车数字孪生（E/E 架构孪生、PHM 健康预测、数字主线）
  5. `v2x` 5G-V2X 车路协同（城市协同大屏、RSU 路侧网络状态管理、6 大协同场景）
  6. `ubi` 保险 UBI 联动（驾驶安全 DNA 评分、保单与保费折扣测算）
  7. `paas` PaaS 开放平台（OpenAPI AppKey/Secret 签发、配额限流、HMAC 签名校验、Webhook 回调管理）
  8. `carbon` 碳账户总览（三端碳账户、9 大交易所行情、CCER 项目、碳足迹与 ESG 核算）
  9. `edge` 边缘计算节点（边云拓扑、算力调度、AI 模型灰度下发）
  10. `factory` 智能工厂（产线孪生、视觉质检、AGV 调度、工厂能耗）
  11. `data` 数据中台（数据资产目录、质量监控、任务调度）
  12. `charge` 超充网络运营（光储充换微电网、OCPP 2.0.1 充电桩启停控制与闲时共享）
  13. `sdv` 整车 SDV 软件定义（原子化 ECU 服务目录、订阅包定价与开关管理）
  14. `human` AI 数字人助手（数字人形象工坊、7×24 直播间启停与 GMV、客服坐席配置）
  15. `compliance` 隐私计算与合规（合规态势、区块链存证核验、联邦学习建模任务、法规清单）
  16. `global` 全球出海运营（8 大海外区、海外仓调度、EU 电池护照与多币种配置）

## 3. Full Rider App Parity (All 50 Prototype Screens across 10 Journey Groups)
- Complete 10-group horizontal journey switcher / discovery drawer + 5-tab daily navigation.
- Every one of the 50 screens from `app.js` rendered and backed by live backend APIs:
  - Real persistence for: KYC, PDI Delivery checklist, Digital Key Share (1 car max 5 keys), Mall Check-in & Redeem, SDV Feature Subscribe/Unsubscribe, Carbon Trade, Smart Scene Rules, Family Pro (6-level permissions + child speed limit), Academy Pro quiz/badge, Community posts & likes, Custom C2M order, Privacy consent toggles, AI Assistant / AI Customer Service interactive chat, UBI Insurance quote, ADAS / Climate / HUD / NVH / Helmet / Cockpit / FamilyGuard vehicle preference switches.

## 4. Engineering Hardening
- Token-Bucket API Rate Limiter + Security Headers filter.
- Expanded pure domain unit tests + ArchUnit hexagonal verification.
- GitHub Actions CI workflow (`.github/workflows/ci.yml`).
