# Feature Specification: Stage 1 (0 → 1) PolarDynamics P0 MVP Closed Loop

**Feature ID**: `001-stage1-p0-mvp`  
**Status**: Approved  
**Date**: 2026-12-15  

## 1. User Scenarios & Core Closed Loops (P0)

### Loop 1 · Dual-Client Identity, RBAC & Audit
- **Admin Login**: Platform admin, ops manager, customer service, after-sales engineer, store manager authenticate via `/api/v1/admin/auth/login` (JWT with `roleCodes`, `orgId`, `storeId`, `dataScope`).
- **Rider Login**: C-end rider logs in via phone + verification code (`/api/v1/app/auth/sms-code` + `/api/v1/app/auth/login`) and receives a `rider` JWT.
- **Data Scope & Masking**: Store-level roles only see their store's vehicles/tickets; phone numbers are masked (`138****6211`); sensitive operations write immutable `audit_log`.

### Loop 2 · Vehicle Asset Lifecycle & Rider Binding/Activation
- Admin registers a vehicle (`SN`, `VIN`, `model`, `color`, `factoryBatch`, `batterySn`, `tboxImei`, `storeId`). Initial lifecycle state: `INACTIVE`.
- Rider scans/enters `SN` + purchase proof in App to bind & activate (`INACTIVE -> ACTIVE`, 3-year warranty starts automatically).
- Invariants:
  - One vehicle can only be bound to one active rider at a time (`VEH_ALREADY_BOUND`).
  - One rider can bind at most 5 vehicles (`VEH_BIND_LIMIT_EXCEEDED`).
  - Admin sees updated owner (masked), warranty dates, and full detail drawer immediately.

### Loop 3 · Telemetry Ingestion, Live Monitor & Remote Control with Risk Policy
- Device / built-in IoT Simulator reports telemetry (`/api/v1/iot/telemetry`: `lat`, `lng`, `soc`, `speedKmh`, `batteryTempC`, `lockStatus`, `faultCode`, `mileageDeltaKm`).
- Updates `VehicleShadow` (live state + Redis cache) and persists `TelemetryPoint`.
- Admin Monitor & App Home display real-time SOC, range, location, online/offline (>10min heartbeat timeout), and lock state.
- App / Admin issues remote commands (`UNLOCK`, `LOCK`, `HONK_FIND`, `OPEN_SEAT`, `HEADLIGHT`, `READ_FAULT`, `POWER_OFF`) with `Idempotency-Key`.
- Invariants:
  - `POWER_OFF` (Risk `P0`) is forbidden when `speedKmh > 0` (`CMD_VEHICLE_IN_MOTION_FORBIDDEN`) and requires `approvalCode` (`CMD_APPROVAL_REQUIRED`).
  - Simulated device gateway automatically ACKs (`ACK_SUCCESS`) and updates `VehicleShadow` lock/power state; every command is logged in `remote_command` & `audit_log`.

### Loop 4 · Trip Segmentation, Riding Report & Track Playback
- Telemetry points automatically build/update `RidingTrip` records (start/end time, distance, duration, avg speed, SOC delta, trajectory points).
- App Riding & Report screens display today/weekly stats, CO₂ saved, recent trips, and interactive SVG/Leaflet track playback.
- Admin Track Playback center queries trips by vehicle SN/date and plays back route markers smoothly.

### Loop 5 · Geofence, Anti-Theft Settings & Alarm-to-Ticket Escalation
- Admin & Rider manage circular/polygon geofences (`FenceGeometryMatcher` strategy) and anti-theft preferences (sentry, vibration, night boost, tow mode, sensitivity 1–5, emergency contact).
- Incoming telemetry runs through `AlarmDetectionRule` pipeline (`Overheat >= 55°C`, `LowBattery < 20%`, `Overspeed > 25km/h`, `GeofenceBreach`, `FaultCode`, `TowMotion`).
- Alarms appear live in Admin Alarm Center and App Message Center.
- Admin accepts (`WAIT -> DOING`), resolves (`DOING -> DONE`), or escalates an alarm directly into a `ServiceTicket`.

### Loop 6 · Battery Asset, Swap Cabinet & After-Sales Ticket Loop
- Admin manages `BatteryAsset` (SOH, cycles, temp, auto `OVERHEAT_WARN` / `RETIRING` when SOH < 70%), `SwapCabinet` (slots invariant), `SwapOrder`, and `DealerOrg` / `ServiceStore` tree.
- Rider views nearby stores & swap cabinets in App Service tab, submits one-click repair/maintenance ticket, tracks status (`WAIT_DISPATCH -> REPAIRING -> WAIT_QC -> CLOSED`), and rates completed tickets (1–5 stars).

### Loop 7 · OTA Firmware Repository & Eligibility-Guarded Upgrade
- Admin uploads/registers firmware (`DRAFT -> SIGNED_READY` via signature verification) and creates `OtaCampaign` (gray/targeted), with pause/resume/rollback controls.
- App Health Check displays vehicle health score and available OTA firmware.
- Triggering upgrade validates `OtaEligibilitySpec` (`signed && soc >= 30 && vehicleIdle && baselineMatch`); failures record structured attribution reasons (`OTA_SOC_BELOW_THRESHOLD`, `OTA_VEHICLE_NOT_IDLE`, etc.).

## 2. Success Criteria (DoD)
1. Pure `polar-domain` module compiles with zero Spring/ORM/Web dependencies (enforced by ArchUnit).
2. Pure domain unit tests pass covering all aggregate invariants, state machines, and extension strategies.
3. PostgreSQL Flyway migrations + mathematically consistent seed data boot cleanly.
4. Full-stack `admin-web` (11 P0 modules) + `rider-app` (11 P0 screens) + `IoT Simulator` run against real backend APIs and pass automated E2E smoke + live browser verification.
