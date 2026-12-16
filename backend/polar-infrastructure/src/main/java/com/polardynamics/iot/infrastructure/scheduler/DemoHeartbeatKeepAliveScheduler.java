package com.polardynamics.iot.infrastructure.scheduler;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * Keeps seeded active demo vehicles freshly online in dev mode so demo accounts never appear falsely offline overnight.
 */
@Component
public class DemoHeartbeatKeepAliveScheduler {
    private static final Logger log = LoggerFactory.getLogger(DemoHeartbeatKeepAliveScheduler.class);
    private final JdbcTemplate jdbc;

    public DemoHeartbeatKeepAliveScheduler(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Scheduled(initialDelay = 3000, fixedRate = 240000)
    public void refreshDemoHeartbeats() {
        try {
            int updated = jdbc.update("""
                    UPDATE vehicle_shadow
                    SET last_heartbeat_at = NOW() - INTERVAL '20 seconds'
                    WHERE vehicle_id IN ('veh_001','veh_002','veh_003','veh_005','veh_006','veh_007','veh_008')
                    """);
            log.debug("[DEMO-KEEPALIVE] Refreshed {} demo vehicle heartbeats", updated);
        } catch (Exception ex) {
            log.debug("[DEMO-KEEPALIVE] Skipped: {}", ex.getMessage());
        }
    }
}
