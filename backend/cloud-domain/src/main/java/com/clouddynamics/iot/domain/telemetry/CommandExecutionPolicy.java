package com.clouddynamics.iot.domain.telemetry;

import com.clouddynamics.iot.common.error.DomainException;
import com.clouddynamics.iot.common.error.ErrorCode;

import java.time.Instant;
import java.util.EnumMap;
import java.util.Map;

public interface CommandExecutionPolicy {
    CommandRiskLevel supportedRiskLevel();
    void validate(VehicleShadow shadow, CommandType type, String approvalCode, Instant now);

    static CommandExecutionPolicy defaultRegistry(CommandRiskLevel level) {
        Map<CommandRiskLevel, CommandExecutionPolicy> map = new EnumMap<>(CommandRiskLevel.class);
        map.put(CommandRiskLevel.P3, new RoutineControlPolicy());
        map.put(CommandRiskLevel.P2, new DiagnosticCommandPolicy());
        map.put(CommandRiskLevel.P1, new SafetyCommandPolicy());
        map.put(CommandRiskLevel.P0, new EmergencyPowerOffPolicy());
        return map.getOrDefault(level, new RoutineControlPolicy());
    }

    final class RoutineControlPolicy implements CommandExecutionPolicy {
        @Override public CommandRiskLevel supportedRiskLevel() { return CommandRiskLevel.P3; }
        @Override public void validate(VehicleShadow shadow, CommandType type, String approvalCode, Instant now) {
            if (shadow.connectionStatus(now) == ConnectionStatus.OFFLINE) {
                throw new DomainException(ErrorCode.CMD_VEHICLE_OFFLINE);
            }
        }
    }

    final class DiagnosticCommandPolicy implements CommandExecutionPolicy {
        @Override public CommandRiskLevel supportedRiskLevel() { return CommandRiskLevel.P2; }
        @Override public void validate(VehicleShadow shadow, CommandType type, String approvalCode, Instant now) {
            if (shadow.connectionStatus(now) == ConnectionStatus.OFFLINE) {
                throw new DomainException(ErrorCode.CMD_VEHICLE_OFFLINE);
            }
        }
    }

    final class SafetyCommandPolicy implements CommandExecutionPolicy {
        @Override public CommandRiskLevel supportedRiskLevel() { return CommandRiskLevel.P1; }
        @Override public void validate(VehicleShadow shadow, CommandType type, String approvalCode, Instant now) {
            if (shadow.connectionStatus(now) == ConnectionStatus.OFFLINE) {
                throw new DomainException(ErrorCode.CMD_VEHICLE_OFFLINE);
            }
        }
    }

    final class EmergencyPowerOffPolicy implements CommandExecutionPolicy {
        @Override public CommandRiskLevel supportedRiskLevel() { return CommandRiskLevel.P0; }
        @Override public void validate(VehicleShadow shadow, CommandType type, String approvalCode, Instant now) {
            if (shadow.motionStatus() == MotionStatus.RIDING || shadow.speedKmh() > 0.0) {
                throw new DomainException(ErrorCode.CMD_VEHICLE_IN_MOTION_FORBIDDEN,
                        "Vehicle " + shadow.vehicleSn() + " is moving at " + shadow.speedKmh() + " km/h; P0 power-off rejected");
            }
            if (approvalCode == null || approvalCode.isBlank()) {
                throw new DomainException(ErrorCode.CMD_APPROVAL_REQUIRED,
                        "P0 command " + type.name() + " requires a non-blank approvalCode");
            }
        }
    }
}
