# Implementation Plan: Stage 1 (0 → 1) CloudDynamics P0 MVP

**Branch / Spec**: `001-stage1-p0-mvp`  
**Constitution Compliance**: Strict Hexagonal DDD (`Interfaces -> Application -> Domain <- Infrastructure`), pure `cloud-domain`, ArchUnit enforcement, Strategy/Specification/StateMachine extension points, Optimistic Locking (`row_version`), Transactional Outbox.

## Architecture & Module Structure
- **Backend (`backend/`)**: Java 21 + Spring Boot 3.4.5 + Maven Multi-Module:
  - `cloud-common`: `DomainException`, `ErrorCode`, `ApiResponse`, `DomainEvent`, `IdempotencyKey`, masking utilities.
  - `cloud-domain`: Pure Java 21 aggregates, VOs, domain services, strategies, specifications, repository & external gateway ports (ZERO Spring/JPA/Jackson/Web dependencies).
  - `cloud-application`: Use-case services (Command/Query handlers), transaction boundaries, domain event dispatch/outbox publishing, read-model assemblers.
  - `cloud-infrastructure`: PostgreSQL JDBC/Spring Data repositories, Flyway SQL migrations (`V1__init_schema.sql`, `V2__seed_data.sql`), Redis cache & idempotency adapter, Outbox event dispatcher, Simulated Device Gateway ACL, JWT provider.
  - `cloud-interfaces`: Admin/App/IoT REST controllers, SSE real-time event stream, JWT & DataScope interceptor, global exception handler, OpenAPI/Swagger UI.
  - `cloud-bootstrap`: Spring Boot main app, `application*.yml`, ArchUnit architecture test suite, integration smoke tests.
- **Frontend (`frontend/`)**: pnpm workspace + React 19 + TypeScript + Vite + Tailwind CSS:
  - `packages/shared-api`: Typed API client, auth token manager, shared domain types & error code labels.
  - `apps/admin-web` (port `5180`): 11 P0 modules + top search + vehicle detail drawer + built-in IoT Device Simulator modal/panel.
  - `apps/rider-app` (port `5181`): 11 P0 mobile screens (`375×812` responsive PWA with desktop phone-frame toggle).
- **Deploy (`deploy/`)**: `docker-compose.yml` + Dockerfiles + `.env.example` + `scripts/smoke-test.sh`.

## Ports Allocation (Conflict-Free)
- PostgreSQL: `5432` (local) / `${PG_PORT:-5432}`
- Redis: `6379` (local) / `${REDIS_PORT:-6379}`
- Backend API: `8088`
- Admin Web: `5180`
- Rider App: `5181`
