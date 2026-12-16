# Tasks: Stage 1 (0 → 1) PolarDynamics P0 MVP

- [x] **T01** Scaffold Maven multi-module backend (`polar-common`, `polar-domain`, `polar-application`, `polar-infrastructure`, `polar-interfaces`, `polar-bootstrap`) & `.env.example`
- [x] **T02** Implement pure `polar-domain` models, invariants, strategies & specifications across all 7 P0 bounded contexts (`vehicle`, `telemetry`, `alarm`, `battery`, `ota`, `aftersales`, `iam`)
- [x] **T03** Write pure `polar-domain` JUnit 5 unit tests (zero DB/Spring) + ArchUnit hexagonal dependency tests
- [x] **T04** Implement Flyway `V1__init_schema.sql` & mathematically consistent `V2__seed_data.sql` + PostgreSQL repositories + Redis/Outbox/Simulated Device Gateway ACL
- [x] **T05** Implement `polar-application` Command/Query services & cross-context Domain Event handlers (telemetry -> shadow/trip/alarm/battery, alarm -> ticket, ticket -> vehicle, audit logging)
- [x] **T06** Implement `polar-interfaces` REST APIs (`/api/v1/admin/**`, `/api/v1/app/**`, `/api/v1/iot/**`, `/api/v1/stream/**`), JWT dual-client auth, DataScope enforcement & global error envelope
- [x] **T07** Build & verify backend (`mvn clean test`, boot against real PostgreSQL 17 + Redis, verify Flyway + Actuator + API smoke tests)
- [x] **T08** Scaffold `frontend/` pnpm workspace (`packages/shared-api`, `apps/admin-web`, `apps/rider-app`)
- [x] **T09** Implement `apps/admin-web` all 11 P0 modules + real-time IoT Device Simulator + vehicle drawer + charts/maps
- [x] **T10** Implement `apps/rider-app` all 11 P0 screens (`login`, `bind`, `home`, `control`, `riding`, `report`, `security`, `health`, `message`, `service`, `me`)
- [x] **T11** Run `pnpm build` + `scripts/smoke-test.sh` + live browser E2E verification across Web Admin & Rider App
- [x] **T12** Deliver `deploy/docker-compose.yml`, Dockerfiles, startup guide & structured Stage 1 delivery report
