package com.clouddynamics.iot.domain.iam;

import com.clouddynamics.iot.common.domain.DomainEvent;

import java.util.List;

public interface DomainEventPublisherPort {
    void publish(List<DomainEvent> events);
}
