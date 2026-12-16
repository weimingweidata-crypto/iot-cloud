package com.polardynamics.iot.domain.telemetry;

public enum CommandStatus {
    PENDING_APPROVAL,
    DISPATCHED,
    ACK_SUCCESS,
    ACK_TIMEOUT,
    FAILED
}
