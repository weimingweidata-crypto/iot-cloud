package com.clouddynamics.iot.infrastructure.event;

import com.clouddynamics.iot.common.domain.DomainEvent;
import com.clouddynamics.iot.domain.iam.DomainEventPublisherPort;
import com.clouddynamics.iot.domain.iam.IamRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class OutboxDomainEventPublisher implements DomainEventPublisherPort {
    private static final Logger log = LoggerFactory.getLogger(OutboxDomainEventPublisher.class);
    private final IamRepository iamRepository;

    public OutboxDomainEventPublisher(IamRepository iamRepository) {
        this.iamRepository = iamRepository;
    }

    @Override
    public void publish(List<DomainEvent> events) {
        if (events == null || events.isEmpty()) return;
        iamRepository.saveOutboxEvents(events);
        for (DomainEvent e : events) {
            log.debug("[OUTBOX] Persisted domain event {} aggregate={}#{}", e.eventType(), e.aggregateType(), e.aggregateId());
        }
    }
}
