package com.polardynamics.iot.infrastructure.plugin;

import com.polardynamics.iot.domain.alarm.AlarmDetectionRule;
import com.polardynamics.iot.domain.alarm.AlarmRulePipeline;
import com.polardynamics.iot.domain.alarm.AlarmType;
import com.polardynamics.iot.domain.alarm.Geofence;
import com.polardynamics.iot.domain.alarm.VehicleSecuritySetting;
import com.polardynamics.iot.domain.telemetry.TelemetryPacket;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

/**
 * Reference Plugin Extension: Sub-Zero Low-Temperature Charge Protection Rule.
 * Demonstrates Open-Closed extensibility: drop any @Component implementing AlarmDetectionRule
 * and AlarmRulePipeline automatically discovers and executes it.
 */
@Configuration
public class AlarmPluginConfiguration {

    @Bean
    public AlarmRulePipeline alarmRulePipeline(List<AlarmDetectionRule> pluginRules) {
        return new AlarmRulePipeline(pluginRules);
    }

    @Component
    public static class LowTempBatteryProtectionPlugin implements AlarmDetectionRule {
        @Override
        public Optional<DetectedAlarm> evaluate(TelemetryPacket p, List<Geofence> fences, VehicleSecuritySetting s) {
            if (p.batteryTempC() <= -10.0) {
                return Optional.of(new DetectedAlarm(
                        AlarmType.BMS_OVERHEAT,
                        String.format("低温保护插件触发：电芯温度 %.1f℃，已自动开启预热并限制快充", p.batteryTempC())
                ));
            }
            return Optional.empty();
        }
    }
}
