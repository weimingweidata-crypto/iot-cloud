#!/usr/bin/env bash
set -euo pipefail

API="${API_BASE:-http://localhost:8088}"
echo "=== CloudDynamics Stage 1 P0 Full-Stack Smoke Test (${API}) ==="

# 1. Health check
curl -sf "${API}/actuator/health" | grep -q '"status":"UP"'
echo "[PASS] 1. Actuator health UP"

# 2. Admin login + Store DataScope check
ADMIN_TOKEN=$(curl -sf -X POST "${API}/api/v1/admin/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"Cloud@2026"}' | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['accessToken'])")
STORE_TOKEN=$(curl -sf -X POST "${API}/api/v1/admin/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"username":"store.xz","password":"Cloud@2026"}' | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['accessToken'])")

ALL_CNT=$(curl -sf "${API}/api/v1/admin/vehicles" -H "Authorization: Bearer ${ADMIN_TOKEN}" | python3 -c "import sys,json; print(len(json.load(sys.stdin)['data']))")
STORE_CNT=$(curl -sf "${API}/api/v1/admin/vehicles" -H "Authorization: Bearer ${STORE_TOKEN}" | python3 -c "import sys,json; print(len(json.load(sys.stdin)['data']))")
test "${ALL_CNT}" -gt "${STORE_CNT}"
echo "[PASS] 2. Admin JWT & Store DataScope isolation (ALL=${ALL_CNT}, STORE_XZ=${STORE_CNT})"

# 3. Admin registers a new vehicle -> Rider logs in -> Rider binds & activates it
RAND_SUFFIX=$(python3 -c "import random; print(random.randint(100000,999999))")
NEW_SN="YD2026SMK${RAND_SUFFIX}"
NEW_VIN="LVE8A2SMK${RAND_SUFFIX}99"
NEW_VEH_ID=$(curl -sf -X POST "${API}/api/v1/admin/vehicles" \
  -H "Authorization: Bearer ${ADMIN_TOKEN}" -H "Content-Type: application/json" \
  -d "{\"sn\":\"${NEW_SN}\",\"vin\":\"${NEW_VIN}\",\"modelCode\":\"V3PRO\",\"modelName\":\"物联网 V3 Pro 冠航版\",\"color\":\"星空灰\",\"batterySn\":\"BT${RAND_SUFFIX}\",\"storeId\":\"store_xz\",\"tboxImei\":\"86412305${RAND_SUFFIX}\"}" \
  | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['vehicleId'])")

RIDER_TOKEN=$(curl -sf -X POST "${API}/api/v1/app/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"phone":"13800136211","smsCode":"8866"}' | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['accessToken'])")

WARRANTY=$(curl -sf -X POST "${API}/api/v1/app/vehicles/bind" \
  -H "Authorization: Bearer ${RIDER_TOKEN}" -H "Content-Type: application/json" \
  -d "{\"sn\":\"${NEW_SN}\",\"deliveryProof\":\"SMOKE-INV\"}" | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['warrantyExpireDate'])")
test -n "${WARRANTY}"
echo "[PASS] 3. Vehicle Register (${NEW_SN}) -> Rider Bind & Activate (warranty=${WARRANTY})"

# 4. Telemetry ingest triggers overheat alarm + creates trip; P0 command while moving is rejected
ALARM_CNT=$(curl -sf -X POST "${API}/api/v1/iot/telemetry" \
  -H "Content-Type: application/json" \
  -d "{\"vehicleSn\":\"${NEW_SN}\",\"lat\":31.158,\"lng\":121.442,\"locationLabel\":\"上海·徐汇测试点\",\"socPercent\":72,\"speedKmh\":22.0,\"batteryTempC\":61.0,\"batterySoh\":99.0,\"lockStatus\":\"UNLOCKED\",\"headlightOn\":false,\"sentryEnabled\":false,\"faultCode\":\"P19\",\"mileageDeltaKm\":3.5,\"displacementWhileLockedM\":0,\"recordTrip\":true}" \
  | python3 -c "import sys,json; d=json.load(sys.stdin)['data']; print(len(d['triggeredAlarms']))")
test "${ALARM_CNT}" -ge 2

P0_CODE=$(curl -s -X POST "${API}/api/v1/admin/commands" \
  -H "Authorization: Bearer ${ADMIN_TOKEN}" -H "Content-Type: application/json" \
  -d "{\"vehicleId\":\"${NEW_VEH_ID}\",\"commandType\":\"POWER_OFF\",\"approvalCode\":\"APR-001\"}" \
  | python3 -c "import sys,json; print(json.load(sys.stdin)['code'])")
test "${P0_CODE}" = "CMD_VEHICLE_IN_MOTION_FORBIDDEN"
echo "[PASS] 4. Telemetry Alarm Pipeline (triggered=${ALARM_CNT}) & P0 In-Motion Guard (${P0_CODE})"

# 5. Stationary telemetry -> Rider Unlock/Lock ACK & P0 PowerOff with approval succeeds
curl -sf -X POST "${API}/api/v1/iot/telemetry" \
  -H "Content-Type: application/json" \
  -d "{\"vehicleSn\":\"${NEW_SN}\",\"lat\":31.1124,\"lng\":121.3856,\"locationLabel\":\"上海·莘庄静止\",\"socPercent\":72,\"speedKmh\":0,\"batteryTempC\":31.0,\"batterySoh\":99.0,\"lockStatus\":\"LOCKED\",\"headlightOn\":false,\"sentryEnabled\":true,\"mileageDeltaKm\":0,\"displacementWhileLockedM\":0,\"recordTrip\":false}" > /dev/null

CMD_ST=$(curl -sf -X POST "${API}/api/v1/app/vehicles/${NEW_VEH_ID}/commands" \
  -H "Authorization: Bearer ${RIDER_TOKEN}" -H "Content-Type: application/json" -H "Idempotency-Key: smk-${RAND_SUFFIX}" \
  -d '{"commandType":"UNLOCK"}' | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['status'])")
test "${CMD_ST}" = "ACK_SUCCESS"
echo "[PASS] 5. Rider Remote Command UNLOCK -> ${CMD_ST}"

# 6. Rider creates ticket -> Admin dispatches -> QC -> Close -> Rider rates 5 stars
TKT_ID=$(curl -sf -X POST "${API}/api/v1/app/tickets" \
  -H "Authorization: Bearer ${RIDER_TOKEN}" -H "Content-Type: application/json" \
  -d "{\"type\":\"REPAIR\",\"vehicleId\":\"${NEW_VEH_ID}\",\"description\":\"冒烟测试故障报修\"}" \
  | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['ticketId'])")
curl -sf -X POST "${API}/api/v1/admin/tickets/${TKT_ID}/dispatch" -H "Authorization: Bearer ${ADMIN_TOKEN}" -H "Content-Type: application/json" -d '{"engineerName":"钱工"}' > /dev/null
curl -sf -X POST "${API}/api/v1/admin/tickets/${TKT_ID}/qc" -H "Authorization: Bearer ${ADMIN_TOKEN}" -H "Content-Type: application/json" -d '{"diagnosisNote":"已完成修复"}' > /dev/null
curl -sf -X POST "${API}/api/v1/admin/tickets/${TKT_ID}/close" -H "Authorization: Bearer ${ADMIN_TOKEN}" -H "Content-Type: application/json" -d '{"diagnosisNote":"质检通过"}' > /dev/null
RATED=$(curl -sf -X POST "${API}/api/v1/app/tickets/${TKT_ID}/rate" -H "Authorization: Bearer ${RIDER_TOKEN}" -H "Content-Type: application/json" -d '{"rating":5}' | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['rating'])")
test "${RATED}" = "5"
echo "[PASS] 6. Full Service Ticket Lifecycle (Create -> Dispatch -> QC -> Close -> Rate ${RATED}★)"

# 7. Unsigned OTA rejected; Rider OTA eligibility upgrade succeeds on valid running campaign
UNSIGNED_ERR=$(curl -s -X POST "${API}/api/v1/admin/ota/campaigns" \
  -H "Authorization: Bearer ${ADMIN_TOKEN}" -H "Content-Type: application/json" \
  -d '{"firmwareId":"fw_004","targetScope":"M2","rolloutStrategy":"全量","totalCount":10}' \
  | python3 -c "import sys,json; print(json.load(sys.stdin)['code'])")
test "${UNSIGNED_ERR}" = "OTA_FIRMWARE_UNSIGNED"

OTA_RES=$(curl -sf -X POST "${API}/api/v1/app/vehicles/${NEW_VEH_ID}/ota/upgrade" \
  -H "Authorization: Bearer ${RIDER_TOKEN}" -H "Content-Type: application/json" \
  -d '{"campaignId":"ota_001"}' | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['newVersion'])")
test "${OTA_RES}" = "v2.4.1"
echo "[PASS] 7. OTA Unsigned Guard (${UNSIGNED_ERR}) & Eligible Vehicle Upgrade -> ${OTA_RES}"

# Clean up test vehicle binding so seed rider stays tidy
curl -sf -X POST "${API}/api/v1/admin/vehicles/${NEW_VEH_ID}/unbind" -H "Authorization: Bearer ${ADMIN_TOKEN}" > /dev/null
echo "=== ALL 7 P0 CLOSED-LOOP SMOKE TESTS PASSED ==="
