# Production Deployment Guide（生产部署与安全加固指南）

This guide covers containerized deployment with Docker Compose, mandatory production security hardening, database migrations, and operational health checks.

---

## 1. Security Prerequisites (Mandatory for Production)

When running with `SPRING_PROFILES_ACTIVE=prod`, **CloudDynamics Backend enforces a Fail-Fast Startup Guard** in `JwtTokenProviderAdapter`:

- Startup **will abort immediately** if `JWT_SECRET` is omitted, equals the development fallback value, or is shorter than **32 bytes**.
- Generate a cryptographically strong secret before deploying:

```bash
openssl rand -base64 48
```

- Never commit `.env` files or TLS private keys to Git (`.gitignore` excludes `.env`, `*.pem`, `*.key`, `*.p12`, `*.jks`).

---

## 2. Docker Compose Deployment

### Step 1: Prepare Environment File

```bash
cp deploy/.env.example deploy/.env
```

Edit `deploy/.env` for production:

```env
SPRING_PROFILES_ACTIVE=prod
SERVER_PORT=8088

DB_NAME=cloud_iot_cloud
DB_USER=cloud_prod
DB_PASSWORD=<STRONG_POSTGRES_PASSWORD>

REDIS_HOST=redis
REDIS_PORT=6379
REDIS_PASSWORD=<STRONG_REDIS_PASSWORD>

# Mandatory >= 32 bytes high-entropy secret in prod
JWT_SECRET=<OUTPUT_OF_OPENSSL_RAND_BASE64_48>
JWT_ACCESS_TTL_SECONDS=86400
JWT_REFRESH_TTL_SECONDS=2592000

ADMIN_WEB_PORT=5180
RIDER_APP_PORT=5181
VITE_API_BASE_URL=https://api.your-domain.com
```

### Step 2: Build and Launch Stack

```bash
docker compose -f deploy/docker-compose.yml --env-file deploy/.env up -d --build
```

### Step 3: Verify Service Health

```bash
# Check container status
docker compose -f deploy/docker-compose.yml ps

# Verify backend Actuator health probe
curl -s http://localhost:8088/actuator/health
```

Expected response:
```json
{"status":"UP"}
```

---

## 3. Database Migrations (Flyway)

Flyway runs automatically on backend startup from `classpath:db/migration`:

| Migration | Scope |
| :--- | :--- |
| `V1__init_schema.sql` | Core domain tables (users, vehicles, telemetry, alarms, fences, OTA, tickets) |
| `V2__seed_data.sql` | Initial RBAC accounts and demo vehicle fleet |
| `V3__stage2_full_schema_and_seed.sql` | Stage 2/3 full 27-module & 50-screen persistence tables (keys, points mall, SDV, family guard, AI engine, innovation hubs) |

For strict production environments without demo seed data, disable demo keep-alive and provide a clean Flyway baseline or override `spring.flyway.locations`.

---

## 4. Built-In Security & Observability Controls

- **API Rate Limiting & OWASP Headers**: `ApiSecurityHardeningFilter` applies sliding-window rate limits per client IP and attaches `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `X-Trace-Id` correlation headers.
- **Structured Traceable Logs**: Every HTTP request is tagged with `MDC` `traceId` for end-to-end log correlation.
- **Actuator Metrics**: `/actuator/health`, `/actuator/info`, and `/actuator/metrics` are exposed for Prometheus/Kubernetes liveness & readiness probes.
- **Recommended Production Topology**: Terminate TLS 1.3 at Nginx / Envoy / Cloud ALB and reverse-proxy `/api/*` to `:8088`, `/` (admin domain) to `:5180`, and `/` (app domain) to `:5181`.
