<div align="center">

# PolarDynamics · EV Smart Connected IoT Cloud Platform

**Industrial-Grade Electric Two-Wheeler IoT Cloud Platform (27-Module Admin Web + 50-Screen Rider App)**

[![Release](https://img.shields.io/github/v/release/weimingweidata-crypto/iot-cloud?color=2563eb)](https://github.com/weimingweidata-crypto/iot-cloud/releases/tag/v1.0.0)
[![Stars](https://img.shields.io/github/stars/weimingweidata-crypto/iot-cloud?style=social)](https://github.com/weimingweidata-crypto/iot-cloud/stargazers)
[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)
[![Java](https://img.shields.io/badge/Java-21_LTS-orange.svg)](https://openjdk.org/projects/jdk/21/)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.4.5-6DB33F.svg)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-19_%2B_TypeScript-61DAFB.svg)](https://react.dev/)
[![Architecture](https://img.shields.io/badge/Architecture-Hexagonal_DDD-8B5CF6.svg)](docs/PLUGIN_SPI_GUIDE.md)
[![Spec-Driven](https://img.shields.io/badge/Methodology-GitHub_Spec_Kit-111827.svg)](.specify/memory/constitution.md)

[简体中文](README.md) · [English](README_EN.md) · [Deployment Guide](docs/DEPLOYMENT.md) · [Plugin SPI Guide](docs/PLUGIN_SPI_GUIDE.md) · [Contributing](CONTRIBUTING.md) · [Changelog](CHANGELOG.md) · [Discussions](https://github.com/weimingweidata-crypto/iot-cloud/discussions)

</div>

> If you find this project helpful, please consider giving it a ⭐ [Star](https://github.com/weimingweidata-crypto/iot-cloud) to support continued development!

<p align="center">
  <img src="docs/screenshots/demo.gif" alt="PolarDynamics IoT Cloud Product Tour" width="900" />
</p>

---

## ✨ Overview

**PolarDynamics IoT Cloud** is an open-source, production-oriented smart connected cloud platform for electric two-wheelers built with **Hexagonal Architecture, Domain-Driven Design (DDD), and GitHub Spec Kit**.

It provides an end-to-end closed loop from **T-Box telemetry ingestion → pure-Java domain rules & pluggable SPI alarm pipeline → 27-page B2B Admin Portal (with complete right-pane sub-tabs) → 50-screen C2C Rider App → PostgreSQL + Flyway persistence**.

### Key Capabilities

- **Strict Hexagonal DDD Enforced by ArchUnit**: `polar-domain` has zero dependencies on Spring, Jakarta, JPA, Jackson, or JWT. Every business invariant (GB 17761 child speed limit guard, dual OTA verification, BMS thermal runaway detection, geofence geometry matching) is unit-tested in pure Java and guarded by `HexagonalArchitectureTest`.
- **Open-Closed SPI Plugin Architecture**: `AlarmRulePipeline` automatically discovers Spring-managed `AlarmDetectionRule` beans (e.g., `LowTempBatteryProtectionPlugin`) without modifying core application services. `DeviceCommandGatewayPort` cleanly isolates T-Box/EMQX MQTT adapters.
- **Full 27/27 Admin Web + Complete Sub-Tab Workflows (`:5180`)**: Executive Dashboard, Vehicle Registry (8 tabs), Live Monitor (8 tabs), Track Replay (8 tabs), Alarm Center (4 tabs), Geofence & Template Market (8 tabs), Battery BMS/RWA/V2G/Carbon (6 tabs), OTA Management (3 tabs), After-Sales Tickets + SLA Monitor (2 tabs), Rider CRM, Analytics (4 tabs), AI Intelligence Hub (12 tabs incl. 1-click predictive ticket dispatch), PaaS Open Platform, SDV Store, 8 Innovation Hubs (45 tabs total), and System Governance (4 tabs).
- **Full 50/50 Rider App across 10 Journeys (`:5181`)**: Remote lock/unlock/locate/alarm, BMS health, 1-vehicle-5-key Bluetooth/NFC sharing, Points Mall check-in & redemption, SDV subscriptions, Family Account Pro (GB 17761 15 km/h child safety cap), Smart Scenes, Riding Community, Carbon Credits, and AI Mobility Assistant.
- **Production Security & Engineering Hygiene**: Access (24h) + Refresh (30d) dual JWT with transparent 401 retry, `prod` fail-fast secret validation (`JwtTokenProviderAdapter`), rate-limiting & security headers filter (`ApiSecurityHardeningFilter`), Flyway `V1/V2/V3` migrations, and GitHub Actions CI.

---

## 📸 Product Showcase (P0 Core IoT & AI Innovation)

### 1. P0 Core Closed Loop (Executive Cockpit & Live Telematics Control)

| P0 · Executive Cockpit (POLAR ENERGY + MaaS) | P0 · Live Vehicle Monitor & Remote Command ACK |
| :---: | :---: |
| ![Executive Dashboard](docs/screenshots/admin-dashboard.png) | ![Live Vehicle Monitor](docs/screenshots/admin-monitor.png) |

### 2. AI Intelligence Hub & Full-Vehicle Digital Twin

| AI Innovation · Intelligence Hub (12 Sub-Centers) | Innovation Hub · Vehicle Digital Twin & CAN Stream |
| :---: | :---: |
| ![AI Intelligence Hub](docs/screenshots/admin-ai-engine.png) | ![Vehicle Digital Twin](docs/screenshots/admin-digital-twin.png) |

### 3. C2C Rider Companion App (50-Screen Mobile-First UX)

| Rider App · Desktop Interactive Device Shell | Rider App · Native 390×844 Mobile Full-Screen |
| :---: | :---: |
| ![Rider App Home](docs/screenshots/rider-app-home.png) | <img src="docs/screenshots/rider-app-mobile.png" width="260" alt="Rider App Mobile" /> |

---

## 🏗️ System Architecture

```mermaid
flowchart TB
  subgraph Clients["Frontend Monorepo (pnpm · React 19 + TypeScript + Vite 6)"]
    ADMIN["Admin Web Portal\n@polar/admin-web :5180"]
    RIDER["Rider Companion App\n@polar/rider-app :5181"]
    SHARED["Shared API Client & Auto-Refresh SDK\n@polar/shared-api"]
    ADMIN --> SHARED
    RIDER --> SHARED
  end

  subgraph Backend["Hexagonal DDD Backend (Java 21 · Spring Boot 3.4.5)"]
    IF["polar-interfaces\nREST Controllers · DTOs · Security Filter"]
    APP["polar-application\nUse Cases · Data Scope · Keep-Alive Scheduler"]
    DOM["polar-domain (Pure Java)\nAggregates · Domain Services · AlarmRulePipeline SPI · Ports"]
    INFRA["polar-infrastructure\nJDBC · Flyway · Dual JWT · SPI Plugins · T-Box Gateway"]
    BOOT["polar-bootstrap\nSpring Assembly · ArchUnit Hexagonal Gate"]

    IF --> APP --> DOM
    INFRA -.implements Ports & registers SPI.-> DOM
    BOOT --> IF & INFRA
  end

  PG[("PostgreSQL 16/17")]
  RD[("Redis 7")]
  SHARED -->|REST + Dual JWT| IF
  INFRA --> PG & RD
```

---

## 🚀 3-Minute Quick Start

### Option 1: Docker Compose (Recommended)

```bash
git clone <your-repo-url> iot-cloud && cd iot-cloud
cp deploy/.env.example deploy/.env
docker compose -f deploy/docker-compose.yml --env-file deploy/.env up -d --build
```

### Option 2: Local Development

**Prerequisites**: `Java 21`, `Maven 3.9+`, `Node.js 22+`, `pnpm 10+`, `PostgreSQL 16/17`, `Redis 7`.

```bash
# 1. Run backend unit tests, ArchUnit checks, and start server (:8088)
mvn -f backend/pom.xml test package
java -jar backend/polar-bootstrap/target/polar-bootstrap-0.1.0-SNAPSHOT.jar

# 2. Start frontend apps in a second terminal
cd frontend && pnpm install
pnpm dev:admin   # http://localhost:5180
pnpm dev:app     # http://localhost:5181

# 3. Run automated end-to-end API smoke tests
./scripts/smoke-test.sh && ./scripts/smoke-test-stage2.sh
```

---

## 🔑 Demo Credentials

| App | URL | Account / Phone | Password / OTP | Role & Data Scope |
| :--- | :--- | :--- | :--- | :--- |
| **Admin Web** | `http://localhost:5180` | `admin` | `Polar@2026` | Super Admin (`ALL`) |
| **Admin Web** | `http://localhost:5180` | `store.xz` | `Polar@2026` | Store Manager (`STORE`) |
| **Admin Web** | `http://localhost:5180` | `zhang.m` | `Polar@2026` | Customer Service |
| **Rider App** | `http://localhost:5181` | `13800136211` | `8866` | Seeded Rider (unbound vehicle SN: `YD2026080123990`) |

---

## 📚 Documentation & License

- [Production Deployment Guide](docs/DEPLOYMENT.md)
- [Plugin & SPI Extension Guide](docs/PLUGIN_SPI_GUIDE.md)
- [Contributing & DDD Standards](CONTRIBUTING.md)
- [Changelog](CHANGELOG.md)
- Licensed under the [Apache License 2.0](LICENSE).
