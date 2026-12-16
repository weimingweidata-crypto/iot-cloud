package com.polardynamics.iot.domain.alarm;

import com.polardynamics.iot.domain.telemetry.TelemetryPacket;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

/**
 * Open-Closed Plugin Pipeline for AlarmDetectionRule extensions.
 * Third-party plugins register additional AlarmDetectionRule beans without modifying core logic.
 */
public class AlarmRulePipeline {
    private final List<AlarmDetectionRule> rules;

    public AlarmRulePipeline(List<AlarmDetectionRule> customRules) {
        List<AlarmDetectionRule> all = new ArrayList<>();
        all.add(new AlarmDetectionRule.OverheatRule());
        all.add(new AlarmDetectionRule.LowBatteryRule());
        all.add(new AlarmDetectionRule.OverspeedRule());
        all.add(new AlarmDetectionRule.FaultCodeRule());
        all.add(new AlarmDetectionRule.TowMotionRule());
        all.add(new AlarmDetectionRule.GeofenceBreachRule());
        if (customRules != null) {
            all.addAll(customRules);
        }
        this.rules = Collections.unmodifiableList(all);
    }

    public List<AlarmDetectionRule.DetectedAlarm> evaluateAll(
            TelemetryPacket packet,
            List<Geofence> activeFences,
            VehicleSecuritySetting setting) {
        List<AlarmDetectionRule.DetectedAlarm> hits = new ArrayList<>();
        for (AlarmDetectionRule rule : rules) {
            Optional<AlarmDetectionRule.DetectedAlarm> hit = rule.evaluate(packet, activeFences, setting);
            hit.ifPresent(hits::add);
        }
        return hits;
    }

    public int registeredRuleCount() {
        return rules.size();
    }
}
