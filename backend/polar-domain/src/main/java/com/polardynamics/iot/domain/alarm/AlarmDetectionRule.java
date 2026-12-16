package com.polardynamics.iot.domain.alarm;

import com.polardynamics.iot.domain.telemetry.LockStatus;
import com.polardynamics.iot.domain.telemetry.TelemetryPacket;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/**
 * Pipeline of extensible AlarmDetectionRule specifications.
 */
public interface AlarmDetectionRule {
    Optional<DetectedAlarm> evaluate(TelemetryPacket packet, List<Geofence> activeFences, VehicleSecuritySetting setting);

    record DetectedAlarm(AlarmType type, String detail) {}

    static List<DetectedAlarm> evaluateAll(TelemetryPacket packet, List<Geofence> activeFences, VehicleSecuritySetting setting) {
        List<AlarmDetectionRule> rules = List.of(
                new OverheatRule(),
                new LowBatteryRule(),
                new OverspeedRule(),
                new FaultCodeRule(),
                new TowMotionRule(),
                new GeofenceBreachRule()
        );
        List<DetectedAlarm> hits = new ArrayList<>();
        for (AlarmDetectionRule rule : rules) {
            rule.evaluate(packet, activeFences, setting).ifPresent(hits::add);
        }
        return hits;
    }

    final class OverheatRule implements AlarmDetectionRule {
        @Override public Optional<DetectedAlarm> evaluate(TelemetryPacket p, List<Geofence> fences, VehicleSecuritySetting s) {
            if (p.batteryTempC() >= 55.0) {
                return Optional.of(new DetectedAlarm(AlarmType.BMS_OVERHEAT,
                        String.format("BMS 高温 %.1f℃，建议静置冷却后再充电", p.batteryTempC())));
            }
            return Optional.empty();
        }
    }

    final class LowBatteryRule implements AlarmDetectionRule {
        @Override public Optional<DetectedAlarm> evaluate(TelemetryPacket p, List<Geofence> fences, VehicleSecuritySetting s) {
            if (p.socPercent() < 20) {
                return Optional.of(new DetectedAlarm(AlarmType.LOW_BATTERY,
                        "低电量 " + p.socPercent() + "%，请及时前往就近换电柜或充电"));
            }
            return Optional.empty();
        }
    }

    final class OverspeedRule implements AlarmDetectionRule {
        @Override public Optional<DetectedAlarm> evaluate(TelemetryPacket p, List<Geofence> fences, VehicleSecuritySetting s) {
            if (p.speedKmh() > 25.0) {
                return Optional.of(new DetectedAlarm(AlarmType.OVERSPEED,
                        String.format("超速 %.1f km/h（超过新国标 25 km/h 阈值）", p.speedKmh())));
            }
            return Optional.empty();
        }
    }

    final class FaultCodeRule implements AlarmDetectionRule {
        @Override public Optional<DetectedAlarm> evaluate(TelemetryPacket p, List<Geofence> fences, VehicleSecuritySetting s) {
            if (p.faultCode() != null && !p.faultCode().isBlank()) {
                return Optional.of(new DetectedAlarm(AlarmType.FAULT_CODE,
                        "故障码 " + p.faultCode().trim() + " 上报，请尽快检修"));
            }
            return Optional.empty();
        }
    }

    final class TowMotionRule implements AlarmDetectionRule {
        @Override public Optional<DetectedAlarm> evaluate(TelemetryPacket p, List<Geofence> fences, VehicleSecuritySetting s) {
            boolean towOn = s == null || s.towModeEnabled();
            if (towOn && p.lockStatus() == LockStatus.LOCKED && p.displacementWhileLockedM() > 30.0) {
                return Optional.of(new DetectedAlarm(AlarmType.TOW_MOTION,
                        String.format("拖车模式：未解锁位移 %.0fm，请立即确认车辆安全", p.displacementWhileLockedM())));
            }
            return Optional.empty();
        }
    }

    final class GeofenceBreachRule implements AlarmDetectionRule {
        @Override public Optional<DetectedAlarm> evaluate(TelemetryPacket p, List<Geofence> fences, VehicleSecuritySetting s) {
            if (fences == null) return Optional.empty();
            for (Geofence fence : fences) {
                if (fence.isBreachedBy(p.location())) {
                    return Optional.of(new DetectedAlarm(AlarmType.GEOFENCE_BREACH,
                            "车辆触发围栏「" + fence.name() + "」越界规则"));
                }
            }
            return Optional.empty();
        }
    }
}
