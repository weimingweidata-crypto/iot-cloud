package com.clouddynamics.iot.common.domain;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public abstract class AggregateRoot {
    protected long rowVersion;
    private final List<DomainEvent> domainEvents = new ArrayList<>();

    protected AggregateRoot(long rowVersion) {
        this.rowVersion = rowVersion;
    }

    public long rowVersion() {
        return rowVersion;
    }

    protected void registerEvent(DomainEvent event) {
        if (event != null) {
            this.domainEvents.add(event);
        }
    }

    public List<DomainEvent> pullDomainEvents() {
        if (domainEvents.isEmpty()) {
            return Collections.emptyList();
        }
        List<DomainEvent> copy = List.copyOf(domainEvents);
        domainEvents.clear();
        return copy;
    }
}
