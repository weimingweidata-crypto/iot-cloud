package com.polardynamics.iot.common.error;

public enum ErrorCode {
    OK(200, "OK", "success"),

    COMMON_BAD_REQUEST(400, "COMMON_BAD_REQUEST", "Invalid request parameters"),
    COMMON_NOT_FOUND(404, "COMMON_NOT_FOUND", "Resource not found"),
    COMMON_CONCURRENT_CONFLICT(409, "COMMON_CONCURRENT_CONFLICT", "Concurrent modification conflict, please retry"),
    COMMON_INTERNAL_ERROR(500, "COMMON_INTERNAL_ERROR", "Internal server error"),

    AUTH_INVALID_CREDENTIALS(401, "AUTH_INVALID_CREDENTIALS", "Invalid credentials or verification code"),
    AUTH_TOKEN_EXPIRED(401, "AUTH_TOKEN_EXPIRED", "Authentication token expired or invalid"),
    AUTH_FORBIDDEN_ROLE(403, "AUTH_FORBIDDEN_ROLE", "Insufficient role permission"),
    AUTH_FORBIDDEN_DATA_SCOPE(403, "AUTH_FORBIDDEN_DATA_SCOPE", "Access denied by data scope policy"),

    VEH_ALREADY_EXISTS(409, "VEH_ALREADY_EXISTS", "Vehicle SN or VIN already exists"),
    VEH_ALREADY_BOUND(409, "VEH_ALREADY_BOUND", "Vehicle is already bound to another owner"),
    VEH_BIND_LIMIT_EXCEEDED(400, "VEH_BIND_LIMIT_EXCEEDED", "A rider can bind at most 5 vehicles"),
    VEH_INVALID_STATE_TRANSITION(400, "VEH_INVALID_STATE_TRANSITION", "Invalid vehicle lifecycle state transition"),
    VEH_NOT_BOUND_TO_RIDER(403, "VEH_NOT_BOUND_TO_RIDER", "Vehicle is not bound to current rider"),

    CMD_VEHICLE_IN_MOTION_FORBIDDEN(400, "CMD_VEHICLE_IN_MOTION_FORBIDDEN", "Emergency power-off is forbidden while vehicle is in motion"),
    CMD_APPROVAL_REQUIRED(400, "CMD_APPROVAL_REQUIRED", "P0 emergency command requires explicit approval code"),
    CMD_VEHICLE_OFFLINE(400, "CMD_VEHICLE_OFFLINE", "Vehicle is offline and cannot accept remote commands"),
    CMD_DUPLICATE_IDEMPOTENCY(409, "CMD_DUPLICATE_IDEMPOTENCY", "Duplicate command idempotency key"),

    FENCE_INVALID_GEOMETRY(400, "FENCE_INVALID_GEOMETRY", "Invalid geofence geometry parameters"),
    ALARM_INVALID_TRANSITION(400, "ALARM_INVALID_TRANSITION", "Invalid alarm status transition"),

    BATT_ALREADY_EXISTS(409, "BATT_ALREADY_EXISTS", "Battery SN already exists"),
    BATT_CABINET_SLOT_INVARIANT(400, "BATT_CABINET_SLOT_INVARIANT", "Cabinet slot counts violate capacity invariant"),
    BATT_CABINET_NO_FULL_SLOT(400, "BATT_CABINET_NO_FULL_SLOT", "Swap cabinet has no fully charged battery available"),

    OTA_FIRMWARE_UNSIGNED(400, "OTA_FIRMWARE_UNSIGNED", "Firmware package must pass signature verification before release"),
    OTA_SOC_BELOW_THRESHOLD(400, "OTA_SOC_BELOW_THRESHOLD", "Vehicle battery SOC must be at least 30% for OTA upgrade"),
    OTA_VEHICLE_NOT_IDLE(400, "OTA_VEHICLE_NOT_IDLE", "Vehicle must be stationary (IDLE) for OTA upgrade"),
    OTA_BASELINE_MISMATCH(400, "OTA_BASELINE_MISMATCH", "Vehicle firmware baseline does not match campaign target"),
    OTA_INVALID_TRANSITION(400, "OTA_INVALID_TRANSITION", "Invalid OTA campaign state transition"),

    TICKET_INVALID_TRANSITION(400, "TICKET_INVALID_TRANSITION", "Invalid service ticket status transition"),
    TICKET_INVALID_RATING(400, "TICKET_INVALID_RATING", "Service rating must be between 1 and 5");

    private final int httpStatus;
    private final String code;
    private final String defaultMessage;

    ErrorCode(int httpStatus, String code, String defaultMessage) {
        this.httpStatus = httpStatus;
        this.code = code;
        this.defaultMessage = defaultMessage;
    }

    public int httpStatus() {
        return httpStatus;
    }

    public String code() {
        return code;
    }

    public String defaultMessage() {
        return defaultMessage;
    }
}
