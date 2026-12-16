package com.clouddynamics.iot.domain.telemetry;

public enum CommandRiskLevel {
    P0, // Emergency: POWER_OFF
    P1, // Safety: SENTRY_ON / SPEED_LIMIT
    P2, // Diagnostic / Battery: READ_FAULT
    P3  // Routine: UNLOCK / LOCK / HONK_FIND / OPEN_SEAT / HEADLIGHT
}
