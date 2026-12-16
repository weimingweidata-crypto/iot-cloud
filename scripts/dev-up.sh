#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
echo "=== Starting CloudDynamics IoT Cloud (Local Dev Stack) ==="
echo "1. Ensure PostgreSQL (5432, db=cloud_iot_cloud, user=cloud) and Redis (6379) are running."
echo "2. Building backend JAR if missing..."
if [ ! -f "${ROOT_DIR}/backend/cloud-bootstrap/target/cloud-bootstrap-0.1.0-SNAPSHOT.jar" ]; then
  mvn -f "${ROOT_DIR}/backend/pom.xml" package -DskipTests
fi

echo "3. Starting Backend (:8088), Admin Web (:5180), Rider App (:5181)..."
java -jar "${ROOT_DIR}/backend/cloud-bootstrap/target/cloud-bootstrap-0.1.0-SNAPSHOT.jar" &
PID_BE=$!
(cd "${ROOT_DIR}/frontend" && pnpm dev:admin) &
PID_ADMIN=$!
(cd "${ROOT_DIR}/frontend" && pnpm dev:app) &
PID_APP=$!

trap "kill ${PID_BE} ${PID_ADMIN} ${PID_APP} 2>/dev/null || true" EXIT INT TERM
echo "All services launched:"
echo "  - Backend API : http://localhost:8088 (Swagger: http://localhost:8088/swagger-ui.html)"
echo "  - Admin Web   : http://localhost:5180 (admin / Cloud@2026)"
echo "  - Rider App   : http://localhost:5181 (13800136211 / 8866)"
wait
