package com.polardynamics.iot.domain.iam;

import java.util.Map;

public interface LiveEventStreamPort {
    void broadcastAdminEvent(String eventType, Map<String, Object> data);
    void notifyRider(String riderId, String eventType, Map<String, Object> data);
}
