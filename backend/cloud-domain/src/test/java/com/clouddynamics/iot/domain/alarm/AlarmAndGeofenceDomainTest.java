package com.clouddynamics.iot.domain.alarm;

import com.clouddynamics.iot.common.error.DomainException;
import com.clouddynamics.iot.common.error.ErrorCode;
import com.clouddynamics.iot.domain.telemetry.GeoPoint;
import com.clouddynamics.iot.domain.telemetry.LockStatus;
import com.clouddynamics.iot.domain.telemetry.TelemetryPacket;
import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class AlarmAndGeofenceDomainTest {

    @Test
    void circleAndPolygonGeofenceGeometryMatchersWorkAccurately() {
        Geofence circle = Geofence.createCircle("莘庄家庭围栏", new GeoPoint(31.1120, 121.3850), 1000,
                FenceTriggerMode.EXIT, "全天", "个人车辆", "veh_1", "rider_1");
        assertFalse(circle.isBreachedBy(new GeoPoint(31.1125, 121.3855))); // inside
        assertTrue(circle.isBreachedBy(new GeoPoint(31.1350, 121.4100)));  // > 2km outside

        Geofence poly = Geofence.createPolygon("仓库多边形围栏", List.of(
                new GeoPoint(31.10, 121.30),
                new GeoPoint(31.10, 121.40),
                new GeoPoint(31.20, 121.40),
                new GeoPoint(31.20, 121.30)
        ), FenceTriggerMode.EXIT, "全天", "仓库", "veh_1", null);
        assertFalse(poly.isBreachedBy(new GeoPoint(31.15, 121.35))); // inside box
        assertTrue(poly.isBreachedBy(new GeoPoint(31.25, 121.35)));  // outside box
    }

    @Test
    void alarmRulePipelineDetectsMultipleHazardousConditions() {
        Geofence circle = Geofence.createCircle("家庭围栏", new GeoPoint(31.1120, 121.3850), 500,
                FenceTriggerMode.EXIT, "全天", "个人", "veh_1", "rider_1");
        TelemetryPacket hazardous = new TelemetryPacket(
                "veh_1", "YD2026080012345",
                new GeoPoint(31.1500, 121.4200), "上海·徐汇",
                14, 31.5, 59.0, 96.0, LockStatus.LOCKED, false, true, "P19", 0.2, 85.0, Instant.now()
        );
        List<AlarmDetectionRule.DetectedAlarm> hits = AlarmDetectionRule.evaluateAll(
                hazardous, List.of(circle), VehicleSecuritySetting.defaultFor("veh_1"));

        List<AlarmType> types = hits.stream().map(AlarmDetectionRule.DetectedAlarm::type).toList();
        assertTrue(types.contains(AlarmType.BMS_OVERHEAT));
        assertTrue(types.contains(AlarmType.LOW_BATTERY));
        assertTrue(types.contains(AlarmType.OVERSPEED));
        assertTrue(types.contains(AlarmType.FAULT_CODE));
        assertTrue(types.contains(AlarmType.TOW_MOTION));
        assertTrue(types.contains(AlarmType.GEOFENCE_BREACH));
    }

    @Test
    void alarmStateMachinePreventsReopeningClosedAlarm() {
        VehicleAlarm alarm = VehicleAlarm.trigger("veh_1", "YD2026080012345", "rider_1",
                AlarmType.BMS_OVERHEAT, "58℃", "上海·闵行");
        alarm.accept("客服·张敏", "u_cs");
        assertEquals(AlarmStatus.DOING, alarm.status());
        alarm.resolve("客服·张敏", "已联系门店检测", "u_cs");
        assertEquals(AlarmStatus.DONE, alarm.status());

        DomainException ex = assertThrows(DomainException.class, () -> alarm.accept("客服·李强", "u_cs2"));
        assertEquals(ErrorCode.ALARM_INVALID_TRANSITION, ex.errorCode());
    }
}
