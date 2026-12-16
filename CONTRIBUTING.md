# Contributing to CloudDynamics IoT Cloud

Thank you for your interest in contributing to **CloudDynamics IoT Cloud**! This project adheres to **Hexagonal Domain-Driven Design (DDD)** and **GitHub Spec Kit** specifications to keep the codebase clean, modular, and production-ready.

---

## 1. Architecture & Coding Rules (Non-Negotiable)

All contributions must comply with `.specify/memory/constitution.md` and `doc/DDD_软件开发与AI编码规范.md`:

1. **Strict Hexagonal Dependency Direction**:
   - `cloud-domain` **MUST NOT** depend on Spring (`org.springframework.*`), Jakarta (`jakarta.*`), JPA, Jackson, JWT, or any outer layer (`application`, `infrastructure`, `interfaces`).
   - Enforced automatically by `HexagonalArchitectureTest` (ArchUnit) during `mvn test`.
2. **Rich Domain Model**:
   - Put invariants, state transitions, and safety guards inside Aggregate Roots, Value Objects, or Domain Services — never leak core rules into REST controllers.
3. **Open-Closed SPI Extension**:
   - Prefer adding a new `AlarmDetectionRule` / `DeviceCommandGatewayPort` implementation over modifying existing pipeline orchestration. See [`docs/PLUGIN_SPI_GUIDE.md`](docs/PLUGIN_SPI_GUIDE.md).
4. **Zero Hardcoded Production Secrets**:
   - Never commit `.env`, private keys, or real production tokens. All runtime secrets must be injected via environment variables.
5. **Frontend Contract Alignment**:
   - All shared API types and auth/refresh logic live in `frontend/packages/shared-api`. Avoid duplicating fetch/token code inside `admin-web` or `rider-app`.

---

## 2. Spec-Driven Workflow

For new features or major refactors:

1. Create or update the feature spec under `specs/<feature-id>/spec.md`.
2. Update database schema exclusively via forward-only Flyway migrations (`backend/cloud-infrastructure/src/main/resources/db/migration/V<N>__*.sql`). Never edit already-released migrations.
3. Write pure-Java unit tests in `cloud-domain` before or alongside implementation.

---

## 3. Local Verification Checklist Before Opening a PR

Run all quality gates locally and ensure 100% pass:

```bash
# 1. Backend compile + pure domain unit tests + ArchUnit hexagonal guard
mvn -f backend/pom.xml test package

# 2. Frontend strict TypeScript check & production bundle build
cd frontend && pnpm build

# 3. End-to-end API smoke tests (against running local backend :8088)
./scripts/smoke-test.sh && ./scripts/smoke-test-stage2.sh
```

---

## 4. Commit Message Convention (Conventional Commits)

Use `<type>(<scope>): <subject>` format:

- `feat(alarm)`: Add low-temperature BMS protection SPI rule plugin
- `fix(auth)`: Refresh expired access token transparently on 401 response
- `docs(readme)`: Add bilingual quick start and architecture diagrams
- `refactor(domain)`: Extract geofence matching into pluggable strategy
- `test(arch)`: Verify domain module isolation via ArchUnit
- `chore(ci)`: Add PostgreSQL service container to GitHub Actions workflow

---

## 5. Pull Request Checklist

- [ ] Code follows `.editorconfig` formatting rules.
- [ ] `mvn -f backend/pom.xml test` (including `HexagonalArchitectureTest`) passes with 0 failures.
- [ ] `cd frontend && pnpm build` passes with 0 TypeScript errors.
- [ ] No hardcoded secrets, credentials, or `.env` files are included in the diff.
- [ ] Documentation (`README.md`, `docs/`, `CHANGELOG.md`) is updated when behavior or configuration changes.
