package com.clouddynamics.iot.common.domain;

import java.time.Instant;
import java.util.Collections;
import java.util.Map;
import java.util.UUID;

public record GenericDomainEvent(
        String eventId,
        String eventType,
        String aggregateType,
        String aggregateId,
        String operatorId,
        Instant occurredAt,
        int schemaVersion,
        Map<String, Object> payload
) implements DomainEvent {

    public static GenericDomainEvent of(String eventType,
                                        String aggregateType,
                                        String aggregateId,
                                        String operatorId,
                                        Map<String, Object> payload) {
        return new GenericDomainEvent(
                "evt_" + UUID.randomUUID().toString().replace("-", ""),
                eventType,
                aggregateType,
                aggregateId,
                operatorId == null ? "SYSTEM" : operatorId,
                Instant.now(),
                1,
                payload == null ? Collections.emptyMap() : Collections.unmodifiableMap(payload)
        );
    }
}
