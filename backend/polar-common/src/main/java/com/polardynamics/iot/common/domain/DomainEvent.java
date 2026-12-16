package com.polardynamics.iot.common.domain;

import java.time.Instant;
import java.util.Map;

public interface DomainEvent {
    String eventId();
    String eventType();
    String aggregateType();
    String aggregateId();
    String operatorId();
    Instant occurredAt();
    default int schemaVersion() {
        return 1;
    }
    Map<String, Object> payload();
}
