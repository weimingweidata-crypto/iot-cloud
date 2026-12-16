# Changelog

All notable changes to **CloudDynamics IoT Cloud** are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0] - 2026-12-16 (Stage 3: Industrial & Open-Source Benchmark Polish)

### Added
- **Pluggable Domain SPI Extension Boundary**:
  - `AlarmRulePipeline` in `cloud-domain` supporting open-closed registration of `AlarmDetectionRule` plugins.
  - `AlarmPluginConfiguration` + reference `LowTempBatteryProtectionPlugin` (sub-zero `-10°C` BMS protection) in `cloud-infrastructure`.
  - Pure domain unit tests in `AlarmRulePipelinePluginTest`.
- **Full Web Admin Right-Pane Sub-Tab Alignment (100% Prototype Parity)**:
  - `VehicleView` (8 tabs), `MonitorView` (8 tabs), `TrackView` (8 tabs), `AlarmView` (4 tabs), `FenceView` (8 tabs incl. Template Market one-click import & real breach logs), `BatteryView` (6 tabs incl. RWA/V2G/Carbon), `OtaView` (3 tabs), `TicketView` (2 tabs incl. SLA monitor), `AnalyticsView` (4 tabs), `AiEngineView` (12 tabs), 8 Innovation Hubs (45 tabs total), and `SystemView` (4 tabs).
- **Production Secret Hygiene**:
  - Added fail-fast startup guard in `JwtTokenProviderAdapter` rejecting default dev fallback or `< 32`-byte `JWT_SECRET` when `prod` profile is active.
- **Open-Source Benchmark Documentation**:
  - Bilingual `README.md` & `README_EN.md` with Mermaid architecture & DDD context diagrams.
  - `CONTRIBUTING.md`, `CHANGELOG.md`, `LICENSE` (Apache 2.0), `.editorconfig`, `docs/DEPLOYMENT.md`, and `docs/PLUGIN_SPI_GUIDE.md`.

---

## [0.2.0] - 2026-12-16 (Stage 2: Full Prototype Parity & Engineering Hardening)

### Added
- **Dual JWT Authentication & Seamless Refresh**:
  - Added Access (24h) + Refresh (30d) tokens and `/api/v1/{admin,app}/auth/refresh` endpoints.
  - Transparent 401 refresh-retry and graceful session cleanup in `@cloud/shared-api`.
- **Complete 27/27 Admin Web Menus & 50/50 Rider App Screens**:
  - Flyway `V3__stage2_full_schema_and_seed.sql` plus `DemoHeartbeatKeepAliveScheduler` keeping seeded vehicles online.
  - AI Engine one-click predictive ticket dispatch, Rider Points Mall, 1-vehicle-5-key sharing, SDV subscriptions, Family Account Pro (GB 17761 15 km/h child speed cap), Smart Scenes, Community, Carbon Trading, and AI Assistant.
- **Security & CI Hardening**:
  - `ApiSecurityHardeningFilter` (per-IP rate limiting + OWASP security headers).
  - `.github/workflows/ci.yml` and `scripts/smoke-test-stage2.sh`.

---

## [0.1.0] - 2026-12-15 (Stage 1: P0 MVP Closed Loop)

### Added
- Six-module Hexagonal DDD Maven backend (`cloud-common`, `cloud-domain`, `cloud-application`, `cloud-infrastructure`, `cloud-interfaces`, `cloud-bootstrap`) with ArchUnit enforcement.
- PostgreSQL + Flyway `V1`/`V2` schema and seed migrations.
- React 19 + TypeScript pnpm monorepo (`@cloud/shared-api`, `@cloud/admin-web`, `@cloud/rider-app`).
- Docker Compose deployment manifests and `scripts/smoke-test.sh`.
