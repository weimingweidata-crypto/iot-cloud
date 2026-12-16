package com.polardynamics.iot.domain.iam;

import com.polardynamics.iot.common.domain.DomainEvent;

import java.util.List;

public interface DomainEventPublisherPort {
    void publish(List<DomainEvent> events);
}
