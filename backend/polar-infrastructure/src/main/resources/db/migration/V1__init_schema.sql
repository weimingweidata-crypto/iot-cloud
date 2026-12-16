-- PolarDynamics IoT Cloud - Stage 1 P0 Schema (PostgreSQL 16/17)

CREATE TABLE sys_org (
    org_id          VARCHAR(64) PRIMARY KEY,
    parent_org_id   VARCHAR(64),
    name            VARCHAR(128) NOT NULL,
    level           VARCHAR(32)  NOT NULL,
    region          VARCHAR(64)  NOT NULL
);

CREATE TABLE service_store (
    store_id            VARCHAR(64) PRIMARY KEY,
    store_code          VARCHAR(64) UNIQUE NOT NULL,
    org_id              VARCHAR(64) NOT NULL REFERENCES sys_org(org_id),
    name                VARCHAR(128) NOT NULL,
    level               VARCHAR(32) NOT NULL,
    auth_scope          VARCHAR(128) NOT NULL,
    address             VARCHAR(256) NOT NULL,
    lat                 DOUBLE PRECISION NOT NULL,
    lng                 DOUBLE PRECISION NOT NULL,
    stock_count         INT NOT NULL DEFAULT 0,
    monthly_activations INT NOT NULL DEFAULT 0,
    service_score       DOUBLE PRECISION NOT NULL DEFAULT 4.8,
    status              VARCHAR(32) NOT NULL DEFAULT 'OPEN'
);

CREATE TABLE sys_role (
    role_code          VARCHAR(64) PRIMARY KEY,
    role_name          VARCHAR(64) NOT NULL,
    role_type          VARCHAR(32) NOT NULL,
    permission_summary VARCHAR(256) NOT NULL,
    data_scope         VARCHAR(32) NOT NULL,
    active             BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE sys_user (
    user_id        VARCHAR(64) PRIMARY KEY,
    username       VARCHAR(64) UNIQUE NOT NULL,
    password_hash  VARCHAR(255) NOT NULL,
    display_name   VARCHAR(64) NOT NULL,
    role_code      VARCHAR(64) NOT NULL REFERENCES sys_role(role_code),
    org_id         VARCHAR(64) NOT NULL REFERENCES sys_org(org_id),
    store_id       VARCHAR(64),
    mfa_enabled    BOOLEAN NOT NULL DEFAULT FALSE,
    active         BOOLEAN NOT NULL DEFAULT TRUE,
    last_login_at  TIMESTAMPTZ
);

CREATE TABLE rider_account (
    rider_id         VARCHAR(64) PRIMARY KEY,
    phone            VARCHAR(32) UNIQUE NOT NULL,
    nickname         VARCHAR(64) NOT NULL,
    vip_level        VARCHAR(32) NOT NULL DEFAULT '普通',
    growth_points    INT NOT NULL DEFAULT 0,
    points_balance   INT NOT NULL DEFAULT 0,
    wallet_balance   DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    coupon_count     INT NOT NULL DEFAULT 0,
    register_channel VARCHAR(64) NOT NULL DEFAULT 'APP',
    active           BOOLEAN NOT NULL DEFAULT TRUE,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE vehicle (
    vehicle_id           VARCHAR(64) PRIMARY KEY,
    sn                   VARCHAR(64) UNIQUE NOT NULL,
    vin                  VARCHAR(64) UNIQUE NOT NULL,
    model_code           VARCHAR(32) NOT NULL,
    model_name           VARCHAR(128) NOT NULL,
    color                VARCHAR(32) NOT NULL,
    factory_batch        VARCHAR(64) NOT NULL,
    manufactured_date    DATE NOT NULL,
    plate_no             VARCHAR(64),
    battery_sn           VARCHAR(64),
    org_id               VARCHAR(64) NOT NULL,
    store_id             VARCHAR(64),
    owner_rider_id       VARCHAR(64),
    activated_date       DATE,
    warranty_expire_date DATE,
    total_mileage_km     DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    total_ride_count     INT NOT NULL DEFAULT 0,
    lifecycle_status     VARCHAR(32) NOT NULL,
    tbox_model           VARCHAR(32) NOT NULL,
    tbox_imei            VARCHAR(64) NOT NULL,
    tbox_version         VARCHAR(32) NOT NULL,
    controller_version   VARCHAR(32) NOT NULL,
    dashboard_version    VARCHAR(32) NOT NULL,
    bms_version          VARCHAR(32) NOT NULL,
    row_version          BIGINT NOT NULL DEFAULT 0,
    created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_vehicle_owner ON vehicle(owner_rider_id);
CREATE INDEX idx_vehicle_store ON vehicle(store_id);

CREATE TABLE vehicle_shadow (
    vehicle_id        VARCHAR(64) PRIMARY KEY REFERENCES vehicle(vehicle_id) ON DELETE CASCADE,
    vehicle_sn        VARCHAR(64) UNIQUE NOT NULL,
    lat               DOUBLE PRECISION NOT NULL,
    lng               DOUBLE PRECISION NOT NULL,
    location_label    VARCHAR(256) NOT NULL,
    soc_percent       INT NOT NULL,
    estimated_range_km INT NOT NULL,
    speed_kmh         DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    battery_temp_c    DOUBLE PRECISION NOT NULL DEFAULT 26.0,
    motion_status     VARCHAR(32) NOT NULL,
    lock_status       VARCHAR(32) NOT NULL,
    power_cut         BOOLEAN NOT NULL DEFAULT FALSE,
    headlight_on      BOOLEAN NOT NULL DEFAULT FALSE,
    sentry_enabled    BOOLEAN NOT NULL DEFAULT TRUE,
    active_fault_code VARCHAR(32),
    last_heartbeat_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    row_version       BIGINT NOT NULL DEFAULT 0
);

CREATE TABLE telemetry_point (
    point_id    BIGSERIAL PRIMARY KEY,
    vehicle_id  VARCHAR(64) NOT NULL,
    lat         DOUBLE PRECISION NOT NULL,
    lng         DOUBLE PRECISION NOT NULL,
    speed_kmh   DOUBLE PRECISION NOT NULL,
    soc_percent INT NOT NULL,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_telemetry_veh_time ON telemetry_point(vehicle_id, recorded_at DESC);

CREATE TABLE riding_trip (
    trip_id          VARCHAR(64) PRIMARY KEY,
    vehicle_id       VARCHAR(64) NOT NULL,
    vehicle_sn       VARCHAR(64) NOT NULL,
    rider_id         VARCHAR(64),
    title            VARCHAR(128) NOT NULL,
    start_label      VARCHAR(128) NOT NULL,
    end_label        VARCHAR(128) NOT NULL,
    started_at       TIMESTAMPTZ NOT NULL,
    ended_at         TIMESTAMPTZ NOT NULL,
    duration_minutes INT NOT NULL,
    distance_km      DOUBLE PRECISION NOT NULL,
    avg_speed_kmh    DOUBLE PRECISION NOT NULL,
    max_speed_kmh    DOUBLE PRECISION NOT NULL,
    start_soc        INT NOT NULL,
    end_soc          INT NOT NULL,
    co2_saved_kg     DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    event_tag        VARCHAR(64),
    points_json      TEXT NOT NULL
);
CREATE INDEX idx_trip_sn_time ON riding_trip(vehicle_sn, started_at DESC);

CREATE TABLE remote_command (
    command_id      VARCHAR(64) PRIMARY KEY,
    vehicle_id      VARCHAR(64) NOT NULL,
    vehicle_sn      VARCHAR(64) NOT NULL,
    command_type    VARCHAR(32) NOT NULL,
    risk_level      VARCHAR(8)  NOT NULL,
    idempotency_key VARCHAR(128) NOT NULL,
    issuer_id       VARCHAR(64) NOT NULL,
    issuer_name     VARCHAR(64) NOT NULL,
    approval_code   VARCHAR(64),
    status          VARCHAR(32) NOT NULL,
    ack_message     VARCHAR(256),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ack_at          TIMESTAMPTZ,
    row_version     BIGINT NOT NULL DEFAULT 0,
    UNIQUE (vehicle_id, idempotency_key)
);
CREATE INDEX idx_cmd_created ON remote_command(created_at DESC);

CREATE TABLE geofence (
    fence_id          VARCHAR(64) PRIMARY KEY,
    name              VARCHAR(128) NOT NULL,
    fence_type        VARCHAR(32) NOT NULL,
    trigger_mode      VARCHAR(32) NOT NULL,
    center_lat        DOUBLE PRECISION,
    center_lng        DOUBLE PRECISION,
    radius_meters     DOUBLE PRECISION NOT NULL DEFAULT 0,
    polygon_json      TEXT NOT NULL DEFAULT '[]',
    active_window     VARCHAR(64) NOT NULL DEFAULT '全天',
    owner_scope_label VARCHAR(128) NOT NULL,
    bound_vehicle_id  VARCHAR(64),
    bound_rider_id    VARCHAR(64),
    enabled           BOOLEAN NOT NULL DEFAULT TRUE,
    alert_count_7d    INT NOT NULL DEFAULT 0,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    row_version       BIGINT NOT NULL DEFAULT 0
);

CREATE TABLE vehicle_security_setting (
    vehicle_id              VARCHAR(64) PRIMARY KEY,
    sentry_enabled          BOOLEAN NOT NULL DEFAULT TRUE,
    vibration_alert_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    night_boost_enabled     BOOLEAN NOT NULL DEFAULT TRUE,
    tow_mode_enabled        BOOLEAN NOT NULL DEFAULT TRUE,
    charge_protect_enabled  BOOLEAN NOT NULL DEFAULT TRUE,
    sensitivity_level       INT NOT NULL DEFAULT 3,
    emergency_contact_phone VARCHAR(32) NOT NULL DEFAULT '13800136634'
);

CREATE TABLE vehicle_alarm (
    alarm_id        VARCHAR(64) PRIMARY KEY,
    alarm_no        VARCHAR(64) UNIQUE NOT NULL,
    vehicle_id      VARCHAR(64) NOT NULL,
    vehicle_sn      VARCHAR(64) NOT NULL,
    rider_id        VARCHAR(64),
    alarm_type      VARCHAR(32) NOT NULL,
    severity        VARCHAR(16) NOT NULL,
    detail          VARCHAR(256) NOT NULL,
    location_label  VARCHAR(256) NOT NULL,
    status          VARCHAR(16) NOT NULL,
    handler_name    VARCHAR(64),
    linked_ticket_no VARCHAR(64),
    resolution_note VARCHAR(256),
    rider_read      BOOLEAN NOT NULL DEFAULT FALSE,
    occurred_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    resolved_at     TIMESTAMPTZ,
    row_version     BIGINT NOT NULL DEFAULT 0
);
CREATE INDEX idx_alarm_status_time ON vehicle_alarm(status, occurred_at DESC);
CREATE INDEX idx_alarm_rider ON vehicle_alarm(rider_id, occurred_at DESC);

CREATE TABLE battery_asset (
    battery_id        VARCHAR(64) PRIMARY KEY,
    battery_sn        VARCHAR(64) UNIQUE NOT NULL,
    spec              VARCHAR(128) NOT NULL,
    bound_target      VARCHAR(128) NOT NULL,
    soh_percent       DOUBLE PRECISION NOT NULL,
    cycle_count       INT NOT NULL DEFAULT 0,
    full_charge_count INT NOT NULL DEFAULT 0,
    latest_temp_c     DOUBLE PRECISION NOT NULL DEFAULT 26.0,
    status            VARCHAR(32) NOT NULL,
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    row_version       BIGINT NOT NULL DEFAULT 0
);

CREATE TABLE swap_cabinet (
    cabinet_id       VARCHAR(64) PRIMARY KEY,
    cabinet_code     VARCHAR(64) UNIQUE NOT NULL,
    site_name        VARCHAR(128) NOT NULL,
    city             VARCHAR(64) NOT NULL,
    lat              DOUBLE PRECISION NOT NULL,
    lng              DOUBLE PRECISION NOT NULL,
    total_slots      INT NOT NULL,
    empty_slots      INT NOT NULL,
    full_slots       INT NOT NULL,
    today_swap_count INT NOT NULL DEFAULT 0,
    status           VARCHAR(32) NOT NULL,
    operator_name    VARCHAR(64) NOT NULL,
    row_version      BIGINT NOT NULL DEFAULT 0
);

CREATE TABLE swap_order (
    order_id          VARCHAR(64) PRIMARY KEY,
    order_no          VARCHAR(64) UNIQUE NOT NULL,
    rider_id          VARCHAR(64),
    rider_name_masked VARCHAR(64) NOT NULL,
    vehicle_sn        VARCHAR(64),
    cabinet_code      VARCHAR(64) NOT NULL,
    in_battery_sn     VARCHAR(64) NOT NULL,
    out_battery_sn    VARCHAR(64) NOT NULL,
    soc_delta_percent INT NOT NULL,
    fee_display       VARCHAR(64) NOT NULL,
    status            VARCHAR(32) NOT NULL,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE firmware_package (
    firmware_id        VARCHAR(64) PRIMARY KEY,
    file_name          VARCHAR(128) NOT NULL,
    target_component   VARCHAR(32) NOT NULL,
    target_model       VARCHAR(64) NOT NULL,
    version            VARCHAR(32) NOT NULL,
    baseline_version   VARCHAR(32) NOT NULL,
    file_size_display  VARCHAR(32) NOT NULL,
    signature_verified BOOLEAN NOT NULL DEFAULT FALSE,
    release_notes      VARCHAR(512) NOT NULL,
    status             VARCHAR(32) NOT NULL,
    published_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    row_version        BIGINT NOT NULL DEFAULT 0
);

CREATE TABLE ota_campaign (
    campaign_id      VARCHAR(64) PRIMARY KEY,
    campaign_no      VARCHAR(64) UNIQUE NOT NULL,
    firmware_id      VARCHAR(64) NOT NULL REFERENCES firmware_package(firmware_id),
    firmware_display VARCHAR(128) NOT NULL,
    target_scope     VARCHAR(128) NOT NULL,
    rollout_strategy VARCHAR(128) NOT NULL,
    total_count      INT NOT NULL,
    success_count    INT NOT NULL DEFAULT 0,
    failed_count     INT NOT NULL DEFAULT 0,
    creator_name     VARCHAR(64) NOT NULL,
    status           VARCHAR(32) NOT NULL,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    row_version      BIGINT NOT NULL DEFAULT 0
);

CREATE TABLE ota_upgrade_log (
    log_id         BIGSERIAL PRIMARY KEY,
    campaign_id    VARCHAR(64) NOT NULL,
    vehicle_id     VARCHAR(64) NOT NULL,
    vehicle_sn     VARCHAR(64) NOT NULL,
    status         VARCHAR(32) NOT NULL,
    failure_reason VARCHAR(128),
    created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE service_ticket (
    ticket_id       VARCHAR(64) PRIMARY KEY,
    ticket_no       VARCHAR(64) UNIQUE NOT NULL,
    type            VARCHAR(32) NOT NULL,
    vehicle_id      VARCHAR(64) NOT NULL,
    vehicle_sn      VARCHAR(64) NOT NULL,
    rider_id        VARCHAR(64),
    description     VARCHAR(512) NOT NULL,
    store_id        VARCHAR(64),
    store_name      VARCHAR(128),
    engineer_name   VARCHAR(64),
    linked_alarm_no VARCHAR(64),
    status          VARCHAR(32) NOT NULL,
    diagnosis_note  VARCHAR(512),
    rating          INT,
    sla_deadline    TIMESTAMPTZ NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    closed_at       TIMESTAMPTZ,
    row_version     BIGINT NOT NULL DEFAULT 0
);
CREATE INDEX idx_ticket_status ON service_ticket(status, created_at DESC);

CREATE TABLE audit_log (
    audit_id      VARCHAR(64) PRIMARY KEY,
    occurred_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    operator_name VARCHAR(64) NOT NULL,
    module        VARCHAR(64) NOT NULL,
    action        VARCHAR(128) NOT NULL,
    target_object VARCHAR(128) NOT NULL,
    success       BOOLEAN NOT NULL DEFAULT TRUE,
    high_risk     BOOLEAN NOT NULL DEFAULT FALSE,
    source_ip     VARCHAR(64) NOT NULL DEFAULT '127.0.0.1'
);
CREATE INDEX idx_audit_time ON audit_log(occurred_at DESC);

CREATE TABLE outbox_event (
    event_id       VARCHAR(64) PRIMARY KEY,
    event_type     VARCHAR(64) NOT NULL,
    aggregate_type VARCHAR(64) NOT NULL,
    aggregate_id   VARCHAR(64) NOT NULL,
    operator_id    VARCHAR(64) NOT NULL,
    payload_json   TEXT NOT NULL,
    published      BOOLEAN NOT NULL DEFAULT FALSE,
    occurred_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
