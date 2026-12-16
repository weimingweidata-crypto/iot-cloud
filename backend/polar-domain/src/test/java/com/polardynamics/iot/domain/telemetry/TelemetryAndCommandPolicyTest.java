package com.polardynamics.iot.domain.telemetry;

import com.polardynamics.iot.common.error.DomainException;
import com.polardynamics.iot.common.error.ErrorCode;
import org.junit.jupiter.api.Test;

import java.time.Instant;

import static org.junit.jupiter.api.Assertions.*;

class TelemetryAndCommandPolicyTest {

    @Test
    void powerOffRejectedWhileVehicleIsMovingOrWithoutApproval() {
        VehicleShadow shadow = VehicleShadow.initialize("veh_1", "YD2026080012345",
                new GeoPoint(31.112, 121.385), "上海·闵行");
        Instant now = Instant.now();

        // Moving at 18 km/h
        shadow.applyTelemetry(new TelemetryPacket("veh_1", "YD2026080012345",
                new GeoPoint(31.113, 121.386), "上海·闵行", 75, 18.0, 32.0, 99.0,
                LockStatus.UNLOCKED, false, false, null, 0.5, 0, now));

        CommandExecutionPolicy p0Policy = CommandExecutionPolicy.defaultRegistry(CommandRiskLevel.P0);
        DomainException movingEx = assertThrows(DomainException.class,
                () -> RemoteCommand.issue(shadow, CommandType.POWER_OFF, "idem-1", "u1", "安全值守", "APR-001", p0Policy, now));
        assertEquals(ErrorCode.CMD_VEHICLE_IN_MOTION_FORBIDDEN, movingEx.errorCode());

        // Stationary without approvalCode
        shadow.applyTelemetry(new TelemetryPacket("veh_1", "YD2026080012345",
                new GeoPoint(31.113, 121.386), "上海·闵行", 75, 0.0, 32.0, 99.0,
                LockStatus.LOCKED, false, true, null, 0.0, 0, now));

        DomainException noApprovalEx = assertThrows(DomainException.class,
                () -> RemoteCommand.issue(shadow, CommandType.POWER_OFF, "idem-2", "u1", "安全值守", "", p0Policy, now));
        assertEquals(ErrorCode.CMD_APPROVAL_REQUIRED, noApprovalEx.errorCode());

        // Stationary WITH approvalCode succeeds
        RemoteCommand cmd = RemoteCommand.issue(shadow, CommandType.POWER_OFF, "idem-3", "u1", "安全值守", "APR-2026-01", p0Policy, now);
        assertEquals(CommandStatus.DISPATCHED, cmd.status());
        cmd.acknowledgeSuccess("断电成功");
        shadow.applyCommandEffect(CommandType.POWER_OFF);
        assertEquals(CommandStatus.ACK_SUCCESS, cmd.status());
        assertTrue(shadow.powerCut());
    }

    @Test
    void routineCommandRejectedWhenVehicleOffline() {
        Instant oldTime = Instant.now().minusSeconds(900); // 15 min ago -> OFFLINE
        VehicleShadow offlineShadow = VehicleShadow.reconstitute("veh_2", "YD2026080099314",
                new GeoPoint(30.57, 104.06), "成都·高新", 40, 36, 0.0, 28.0,
                MotionStatus.IDLE, LockStatus.LOCKED, false, false, true, null, oldTime, 0L);

        CommandExecutionPolicy p3Policy = CommandExecutionPolicy.defaultRegistry(CommandRiskLevel.P3);
        DomainException ex = assertThrows(DomainException.class,
                () -> RemoteCommand.issue(offlineShadow, CommandType.UNLOCK, "idem-4", "r1", "车主", null, p3Policy, Instant.now()));
        assertEquals(ErrorCode.CMD_VEHICLE_OFFLINE, ex.errorCode());
    }
}
