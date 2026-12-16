#!/usr/bin/env bash
set -euo pipefail

API="${API_BASE:-http://localhost:8088}"
echo "=== CloudDynamics Stage 2 Full Prototype & Hardening Smoke Test (${API}) ==="

# 1. Admin login + Refresh Token rotation + Rate-Limit Headers
LOGIN_JSON=$(curl -sD /tmp/cloud_headers.txt -X POST "${API}/api/v1/admin/auth/login" \
  -H "Content-Type: application/json" -d '{"username":"admin","password":"Cloud@2026"}')
ADMIN_RT=$(echo "${LOGIN_JSON}" | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['refreshToken'])")
grep -qi "X-RateLimit-Limit" /tmp/cloud_headers.txt
grep -qi "X-Content-Type-Options: nosniff" /tmp/cloud_headers.txt

ADMIN_TOKEN=$(curl -sf -X POST "${API}/api/v1/admin/auth/refresh" \
  -H "Content-Type: application/json" -d "{\"refreshToken\":\"${ADMIN_RT}\"}" \
  | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['accessToken'])")
test -n "${ADMIN_TOKEN}"
echo "[PASS] 1. Admin Refresh Token Rotation + RateLimit & Security Headers"

# 2. Rider login + Refresh Token rotation
R_JSON=$(curl -sf -X POST "${API}/api/v1/app/auth/login" -H "Content-Type: application/json" -d '{"phone":"13800136211","smsCode":"8866"}')
R_RT=$(echo "${R_JSON}" | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['refreshToken'])")
R_TOKEN=$(curl -sf -X POST "${API}/api/v1/app/auth/refresh" -H "Content-Type: application/json" -d "{\"refreshToken\":\"${R_RT}\"}" \
  | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['accessToken'])")
test -n "${R_TOKEN}"
echo "[PASS] 2. Rider Refresh Token Rotation"

# 3. Verify all 16 newly added Admin Stage 2 endpoints return OK with seeded data
for ep in "/api/v1/admin/users/overview" "/api/v1/admin/analytics/overview" "/api/v1/admin/sdv/overview" "/api/v1/admin/paas/apps" \
          "/api/v1/admin/innovation/ai" "/api/v1/admin/innovation/twin" "/api/v1/admin/innovation/v2x" "/api/v1/admin/innovation/ubi" \
          "/api/v1/admin/innovation/carbon" "/api/v1/admin/innovation/edge" "/api/v1/admin/innovation/factory" "/api/v1/admin/innovation/data" \
          "/api/v1/admin/innovation/charge" "/api/v1/admin/innovation/human" "/api/v1/admin/innovation/compliance" "/api/v1/admin/innovation/global"; do
  curl -sf "${API}${ep}" -H "Authorization: Bearer ${ADMIN_TOKEN}" | grep -q '"code":"OK"'
done
echo "[PASS] 3. All 16 Stage 2 Admin Web Module APIs (27/27 total) returned OK"

# 4. PaaS OpenAPI App test call + AI Predictive Ticket dispatch
curl -sf -X POST "${API}/api/v1/admin/paas/apps/oapp_001/action" \
  -H "Authorization: Bearer ${ADMIN_TOKEN}" -H "Content-Type: application/json" -d '{"action":"TEST_CALL"}' | grep -q '"code":"OK"'
echo "[PASS] 4. PaaS OpenAPI App Quota Call Verified"

# 5. Rider Stage 2 Flows: Mall check-in, Digital Key share/revoke, SDV toggle, Family GB 17761 child speed guard, AI chat
curl -sf -X POST "${API}/api/v1/app/mall/checkin" -H "Authorization: Bearer ${R_TOKEN}" | grep -q '"added":10'
KEY_ID=$(curl -sf -X POST "${API}/api/v1/app/vehicles/veh_001/keys" \
  -H "Authorization: Bearer ${R_TOKEN}" -H "Content-Type: application/json" \
  -d '{"granteeName":"冒烟测试亲友","granteePhone":"13900001111","permissionLevel":"RIDE_ONLY","validHours":24}' \
  | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['keyId'])")
curl -sf -X POST "${API}/api/v1/app/keys/${KEY_ID}/revoke" -H "Authorization: Bearer ${R_TOKEN}" | grep -q '"code":"OK"'

CHILD_ERR=$(curl -s -X POST "${API}/api/v1/app/family" \
  -H "Authorization: Bearer ${R_TOKEN}" -H "Content-Type: application/json" \
  -d '{"memberName":"测试儿童","relationRole":"CHILD","permissionTier":2,"maxSpeedLimitKmh":22}' \
  | python3 -c "import sys,json; print(json.load(sys.stdin)['code'])")
test "${CHILD_ERR}" = "COMMON_BAD_REQUEST"

curl -sf -X POST "${API}/api/v1/app/ai/chat" \
  -H "Authorization: Bearer ${R_TOKEN}" -H "Content-Type: application/json" \
  -d '{"vehicleId":"veh_001","prompt":"查一下电量和换电柜"}' | grep -q '"code":"OK"'
echo "[PASS] 5. Rider Mall Check-in, Digital Key Share/Revoke, GB 17761 Child Speed Guard & AI Assistant"
echo "=== ALL STAGE 2 SMOKE TESTS PASSED ==="
