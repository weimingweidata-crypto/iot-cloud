package com.clouddynamics.iot.domain.alarm;

import com.clouddynamics.iot.domain.telemetry.GeoPoint;
import com.clouddynamics.iot.domain.telemetry.LockStatus;
import com.clouddynamics.iot.domain.telemetry.TelemetryPacket;
import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

class AlarmRulePipelinePluginTest {

    @Test
    void customPluginRuleIsExecutedAlongsideBuiltInRules() {
        AlarmDetectionRule customPlugin = (p, fences, s) -> p.batteryTempC() <= -10.0
                ? Optional.of(new AlarmDetectionRule.DetectedAlarm(AlarmType.BMS_OVERHEAT, "CUSTOM_SUBZERO"))
                : Optional.empty();

        AlarmRulePipeline pipeline = new AlarmRulePipeline(List.of(customPlugin));
        assertEquals(7, pipeline.registeredRuleCount());

        TelemetryPacket coldPacket = new TelemetryPacket(
                "veh_001", "YD2026080012345", new GeoPoint(31.112, 121.385), "哈尔滨·冰雪测试场",
                65, 0.0, -15.0, 98.0, LockStatus.LOCKED, false, true, null, 0, 0, Instant.now());

        List<AlarmDetectionRule.DetectedAlarm> hits = pipeline.evaluateAll(coldPacket, List.of(), null);
        assertTrue(hits.stream().anyMatch(h -> "CUSTOM_SUBZERO".equals(h.detail())));
    }
}
