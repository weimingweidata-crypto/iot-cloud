package com.clouddynamics.iot.interfaces.common;

import com.clouddynamics.iot.domain.aftersales.ServiceTicket;
import com.clouddynamics.iot.domain.alarm.Geofence;
import com.clouddynamics.iot.domain.alarm.VehicleAlarm;
import com.clouddynamics.iot.domain.battery.BatteryAsset;
import com.clouddynamics.iot.domain.battery.SwapCabinet;
import com.clouddynamics.iot.domain.ota.FirmwarePackage;
import com.clouddynamics.iot.domain.ota.OtaCampaign;
import com.clouddynamics.iot.domain.telemetry.RemoteCommand;
import com.clouddynamics.iot.domain.telemetry.VehicleShadow;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

public final class ResponseMapper {
    private ResponseMapper() {}

    public static Map<String, Object> toCommandDto(RemoteCommand c) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("commandId", c.commandId());
        m.put("vehicleId", c.vehicleId());
        m.put("vehicleSn", c.vehicleSn());
        m.put("commandType", c.commandType().name());
        m.put("commandLabel", c.commandType().label());
        m.put("riskLevel", c.riskLevel().name());
        m.put("idempotencyKey", c.idempotencyKey());
        m.put("issuerName", c.issuerName());
        m.put("approvalCode", c.approvalCode());
        m.put("status", c.status().name());
        m.put("ackMessage", c.ackMessage());
        m.put("createdAt", c.createdAt());
        m.put("ackAt", c.ackAt());
        return m;
    }

    public static Map<String, Object> toShadowDto(VehicleShadow s) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("vehicleId", s.vehicleId());
        m.put("vehicleSn", s.vehicleSn());
        m.put("lat", s.location().lat());
        m.put("lng", s.location().lng());
        m.put("locationLabel", s.locationLabel());
        m.put("socPercent", s.socPercent());
        m.put("estimatedRangeKm", s.estimatedRangeKm());
        m.put("speedKmh", s.speedKmh());
        m.put("batteryTempC", s.batteryTempC());
        m.put("connectionStatus", s.connectionStatus(Instant.now()).name());
        m.put("motionStatus", s.motionStatus().name());
        m.put("lockStatus", s.lockStatus().name());
        m.put("powerCut", s.powerCut());
        m.put("headlightOn", s.headlightOn());
        m.put("sentryEnabled", s.sentryEnabled());
        m.put("activeFaultCode", s.activeFaultCode());
        m.put("lastHeartbeatAt", s.lastHeartbeatAt());
        return m;
    }

    public static Map<String, Object> toAlarmDto(VehicleAlarm a) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("alarmId", a.alarmId());
        m.put("alarmNo", a.alarmNo());
        m.put("vehicleId", a.vehicleId());
        m.put("vehicleSn", a.vehicleSn());
        m.put("alarmType", a.alarmType().name());
        m.put("alarmTypeLabel", a.alarmType().label());
        m.put("severity", a.severity().name());
        m.put("detail", a.detail());
        m.put("locationLabel", a.locationLabel());
        m.put("status", a.status().name());
        m.put("handlerName", a.handlerName());
        m.put("linkedTicketNo", a.linkedTicketNo());
        m.put("resolutionNote", a.resolutionNote());
        m.put("riderRead", a.riderRead());
        m.put("occurredAt", a.occurredAt());
        m.put("resolvedAt", a.resolvedAt());
        return m;
    }

    public static Map<String, Object> toFenceDto(Geofence f) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("fenceId", f.fenceId());
        m.put("name", f.name());
        m.put("fenceType", f.fenceType().name());
        m.put("triggerMode", f.triggerMode().name());
        m.put("centerLat", f.center() != null ? f.center().lat() : null);
        m.put("centerLng", f.center() != null ? f.center().lng() : null);
        m.put("radiusMeters", f.radiusMeters());
        m.put("polygonPoints", f.polygonPoints());
        m.put("activeWindow", f.activeWindow());
        m.put("ownerScopeLabel", f.ownerScopeLabel());
        m.put("boundVehicleId", f.boundVehicleId());
        m.put("enabled", f.enabled());
        m.put("alertCount7d", f.alertCount7d());
        m.put("createdAt", f.createdAt());
        return m;
    }

    public static Map<String, Object> toBatteryDto(BatteryAsset b) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("batteryId", b.batteryId());
        m.put("batterySn", b.batterySn());
        m.put("spec", b.spec());
        m.put("boundTarget", b.boundTarget());
        m.put("sohPercent", b.sohPercent());
        m.put("cycleCount", b.cycleCount());
        m.put("fullChargeCount", b.fullChargeCount());
        m.put("latestTempC", b.latestTempC());
        m.put("status", b.status().name());
        m.put("updatedAt", b.updatedAt());
        return m;
    }

    public static Map<String, Object> toCabinetDto(SwapCabinet c) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("cabinetId", c.cabinetId());
        m.put("cabinetCode", c.cabinetCode());
        m.put("siteName", c.siteName());
        m.put("city", c.city());
        m.put("lat", c.lat());
        m.put("lng", c.lng());
        m.put("totalSlots", c.totalSlots());
        m.put("emptySlots", c.emptySlots());
        m.put("fullSlots", c.fullSlots());
        m.put("todaySwapCount", c.todaySwapCount());
        m.put("status", c.status().name());
        m.put("operatorName", c.operatorName());
        return m;
    }

    public static Map<String, Object> toFirmwareDto(FirmwarePackage fw) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("firmwareId", fw.firmwareId());
        m.put("fileName", fw.fileName());
        m.put("targetComponent", fw.targetComponent());
        m.put("targetModel", fw.targetModel());
        m.put("version", fw.version());
        m.put("baselineVersion", fw.baselineVersion());
        m.put("fileSizeDisplay", fw.fileSizeDisplay());
        m.put("signatureVerified", fw.signatureVerified());
        m.put("releaseNotes", fw.releaseNotes());
        m.put("status", fw.status().name());
        m.put("publishedAt", fw.publishedAt());
        return m;
    }

    public static Map<String, Object> toCampaignDto(OtaCampaign c) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("campaignId", c.campaignId());
        m.put("campaignNo", c.campaignNo());
        m.put("firmwareId", c.firmwareId());
        m.put("firmwareDisplay", c.firmwareDisplay());
        m.put("targetScope", c.targetScope());
        m.put("rolloutStrategy", c.rolloutStrategy());
        m.put("totalCount", c.totalCount());
        m.put("successCount", c.successCount());
        m.put("failedCount", c.failedCount());
        m.put("successRatePercent", c.successRatePercent());
        m.put("creatorName", c.creatorName());
        m.put("status", c.status().name());
        m.put("createdAt", c.createdAt());
        return m;
    }

    public static Map<String, Object> toTicketDto(ServiceTicket t) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("ticketId", t.ticketId());
        m.put("ticketNo", t.ticketNo());
        m.put("type", t.type().name());
        m.put("vehicleId", t.vehicleId());
        m.put("vehicleSn", t.vehicleSn());
        m.put("description", t.description());
        m.put("storeId", t.storeId());
        m.put("storeName", t.storeName());
        m.put("engineerName", t.engineerName());
        m.put("linkedAlarmNo", t.linkedAlarmNo());
        m.put("status", t.status().name());
        m.put("diagnosisNote", t.diagnosisNote());
        m.put("rating", t.rating());
        m.put("slaDeadline", t.slaDeadline());
        m.put("createdAt", t.createdAt());
        m.put("closedAt", t.closedAt());
        return m;
    }
}
