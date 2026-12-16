package com.clouddynamics.iot.application.telemetry;

import com.clouddynamics.iot.common.error.DomainException;
import com.clouddynamics.iot.common.error.ErrorCode;
import com.clouddynamics.iot.common.util.IdGenerator;
import com.clouddynamics.iot.domain.alarm.*;
import com.clouddynamics.iot.domain.battery.BatteryAsset;
import com.clouddynamics.iot.domain.battery.BatteryRepository;
import com.clouddynamics.iot.domain.iam.DomainEventPublisherPort;
import com.clouddynamics.iot.domain.iam.IamRepository;
import com.clouddynamics.iot.domain.iam.IamRepository.AuthPrincipal;
import com.clouddynamics.iot.domain.iam.IamRepository.AuditLogEntry;
import com.clouddynamics.iot.domain.iam.IamRepository.PrincipalType;
import com.clouddynamics.iot.domain.iam.LiveEventStreamPort;
import com.clouddynamics.iot.domain.telemetry.*;
import com.clouddynamics.iot.domain.vehicle.Vehicle;
import com.clouddynamics.iot.domain.vehicle.VehicleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.*;

@Service
public class TelemetryControlApplicationService {
    private final VehicleRepository vehicleRepository;
    private final VehicleShadowRepository shadowRepository;
    private final RemoteCommandRepository commandRepository;
    private final RidingTripRepository tripRepository;
    private final DeviceCommandGatewayPort deviceGateway;
    private final GeofenceRepository geofenceRepository;
    private final VehicleSecuritySettingRepository securitySettingRepository;
    private final VehicleAlarmRepository alarmRepository;
    private final BatteryRepository batteryRepository;
    private final IamRepository iamRepository;
    private final DomainEventPublisherPort eventPublisher;
    private final LiveEventStreamPort liveStream;
    private final AlarmRulePipeline alarmRulePipeline;

    public TelemetryControlApplicationService(VehicleRepository vehicleRepository,
                                              VehicleShadowRepository shadowRepository,
                                              RemoteCommandRepository commandRepository,
                                              RidingTripRepository tripRepository,
                                              DeviceCommandGatewayPort deviceGateway,
                                              GeofenceRepository geofenceRepository,
                                              VehicleSecuritySettingRepository securitySettingRepository,
                                              VehicleAlarmRepository alarmRepository,
                                              BatteryRepository batteryRepository,
                                              IamRepository iamRepository,
                                              DomainEventPublisherPort eventPublisher,
                                              LiveEventStreamPort liveStream,
                                              AlarmRulePipeline alarmRulePipeline) {
        this.vehicleRepository = vehicleRepository;
        this.shadowRepository = shadowRepository;
        this.commandRepository = commandRepository;
        this.tripRepository = tripRepository;
        this.deviceGateway = deviceGateway;
        this.geofenceRepository = geofenceRepository;
        this.securitySettingRepository = securitySettingRepository;
        this.alarmRepository = alarmRepository;
        this.batteryRepository = batteryRepository;
        this.iamRepository = iamRepository;
        this.eventPublisher = eventPublisher;
        this.liveStream = liveStream;
        this.alarmRulePipeline = alarmRulePipeline;
    }

    public record TelemetryIngestRequest(
            String vehicleSn, double lat, double lng, String locationLabel,
            int socPercent, double speedKmh, double batteryTempC, double batterySoh,
            LockStatus lockStatus, boolean headlightOn, boolean sentryEnabled,
            String faultCode, double mileageDeltaKm, double displacementWhileLockedM,
            boolean recordTrip
    ) {}

    public record TelemetryIngestResult(VehicleShadow shadow, List<VehicleAlarm> triggeredAlarms, RidingTrip createdTrip) {}

    public record IssueCommandRequest(String vehicleId, CommandType commandType, String approvalCode) {}

    @Transactional
    public TelemetryIngestResult ingestTelemetry(TelemetryIngestRequest req) {
        Vehicle vehicle = vehicleRepository.findBySn(req.vehicleSn().trim().toUpperCase())
                .orElseThrow(() -> new DomainException(ErrorCode.COMMON_NOT_FOUND, "未找到车辆 SN：" + req.vehicleSn()));

        VehicleShadow shadow = shadowRepository.findByVehicleId(vehicle.vehicleId())
                .orElseGet(() -> VehicleShadow.initialize(vehicle.vehicleId(), vehicle.sn(), new GeoPoint(req.lat(), req.lng()), req.locationLabel()));

        GeoPoint prevPoint = shadow.location();
        int prevSoc = shadow.socPercent();
        TelemetryPacket packet = new TelemetryPacket(
                vehicle.vehicleId(), vehicle.sn(),
                new GeoPoint(req.lat(), req.lng()), req.locationLabel(),
                req.socPercent(), req.speedKmh(), req.batteryTempC(), req.batterySoh() <= 0 ? 98.0 : req.batterySoh(),
                req.lockStatus() == null ? shadow.lockStatus() : req.lockStatus(),
                req.headlightOn(), req.sentryEnabled(), req.faultCode(),
                req.mileageDeltaKm(), req.displacementWhileLockedM(), Instant.now()
        );
        shadow.applyTelemetry(packet);
        shadowRepository.save(shadow);
        eventPublisher.publish(shadow.pullDomainEvents());

        TrackPoint tp = new TrackPoint(packet.location().lat(), packet.location().lng(),
                packet.speedKmh(), packet.socPercent(), packet.reportedAt());
        tripRepository.appendTelemetryPoint(vehicle.vehicleId(), tp);

        // Update mileage & optional trip
        RidingTrip createdTrip = null;
        if (packet.mileageDeltaKm() > 0) {
            vehicle.accumulateMileage(packet.mileageDeltaKm(), req.recordTrip());
            vehicleRepository.save(vehicle);
            if (req.recordTrip()) {
                double midLat = (prevPoint.lat() + packet.location().lat()) / 2.0;
                double midLng = (prevPoint.lng() + packet.location().lng()) / 2.0;
                List<TrackPoint> pts = List.of(
                        new TrackPoint(prevPoint.lat(), prevPoint.lng(), Math.max(10, packet.speedKmh() * 0.7), prevSoc, packet.reportedAt().minusSeconds(900)),
                        new TrackPoint(midLat, midLng, Math.max(14, packet.speedKmh()), Math.max(packet.socPercent(), (prevSoc + packet.socPercent()) / 2), packet.reportedAt().minusSeconds(450)),
                        tp
                );
                int duration = Math.max(5, (int) Math.round(packet.mileageDeltaKm() / Math.max(12.0, packet.speedKmh()) * 60));
                createdTrip = new RidingTrip(
                        IdGenerator.uuid("trip"), vehicle.vehicleId(), vehicle.sn(), vehicle.ownerRiderId(),
                        "实时模拟骑行 · " + (packet.locationLabel() == null ? "城区路段" : packet.locationLabel()),
                        "出发点", packet.locationLabel() == null ? "到达点" : packet.locationLabel(),
                        packet.reportedAt().minusSeconds(duration * 60L), packet.reportedAt(),
                        duration, packet.mileageDeltaKm(),
                        Math.max(12.0, Math.round(packet.speedKmh() * 10.0) / 10.0),
                        Math.max(15.0, packet.speedKmh()),
                        Math.max(prevSoc, packet.socPercent()), packet.socPercent(),
                        Math.round(packet.mileageDeltaKm() * 0.05 * 100.0) / 100.0,
                        packet.speedKmh() > 25 ? "超速 1 次" : "", pts
                );
                tripRepository.save(createdTrip);
            }
        }

        // Update Battery telemetry
        if (vehicle.batterySn() != null && !vehicle.batterySn().isBlank()) {
            batteryRepository.findBatteryBySn(vehicle.batterySn()).ifPresent(bat -> {
                bat.recordTelemetry(packet.batterySoh(), packet.batteryTempC(), req.recordTrip() ? 1 : 0);
                batteryRepository.saveBattery(bat);
                eventPublisher.publish(bat.pullDomainEvents());
            });
        }

        // Evaluate Alarm Detection Pipeline (including dynamically registered SPI plugins)
        List<Geofence> fences = geofenceRepository.findEnabledByVehicleId(vehicle.vehicleId());
        VehicleSecuritySetting setting = securitySettingRepository.findByVehicleId(vehicle.vehicleId())
                .orElse(VehicleSecuritySetting.defaultFor(vehicle.vehicleId()));
        List<AlarmDetectionRule.DetectedAlarm> detected = alarmRulePipeline.evaluateAll(packet, fences, setting);

        List<VehicleAlarm> triggeredAlarms = new ArrayList<>();
        for (AlarmDetectionRule.DetectedAlarm hit : detected) {
            VehicleAlarm alarm = VehicleAlarm.trigger(vehicle.vehicleId(), vehicle.sn(), vehicle.ownerRiderId(),
                    hit.type(), hit.detail(), shadow.locationLabel());
            alarmRepository.save(alarm);
            eventPublisher.publish(alarm.pullDomainEvents());
            triggeredAlarms.add(alarm);

            if (hit.type() == AlarmType.GEOFENCE_BREACH) {
                fences.stream().filter(f -> f.isBreachedBy(packet.location())).findFirst().ifPresent(f -> {
                    f.incrementAlertCount();
                    geofenceRepository.save(f);
                });
            }
            liveStream.broadcastAdminEvent("ALARM_TRIGGERED", Map.of(
                    "alarmId", alarm.alarmId(), "alarmNo", alarm.alarmNo(),
                    "vehicleSn", alarm.vehicleSn(), "type", alarm.alarmType().label(),
                    "severity", alarm.severity().name(), "detail", alarm.detail()
            ));
            if (vehicle.ownerRiderId() != null) {
                liveStream.notifyRider(vehicle.ownerRiderId(), "ALARM_TRIGGERED", Map.of(
                        "alarmNo", alarm.alarmNo(), "title", alarm.alarmType().label(), "detail", alarm.detail()));
            }
        }

        liveStream.broadcastAdminEvent("TELEMETRY_UPDATED", Map.of(
                "vehicleId", vehicle.vehicleId(), "vehicleSn", vehicle.sn(),
                "socPercent", shadow.socPercent(), "speedKmh", shadow.speedKmh(),
                "batteryTempC", shadow.batteryTempC(), "lat", shadow.location().lat(), "lng", shadow.location().lng()
        ));

        return new TelemetryIngestResult(shadow, triggeredAlarms, createdTrip);
    }

    @Transactional
    public RemoteCommand issueCommand(IssueCommandRequest req, String idempotencyKey, AuthPrincipal principal, String sourceIp) {
        Vehicle vehicle = vehicleRepository.findById(req.vehicleId())
                .orElseThrow(() -> new DomainException(ErrorCode.COMMON_NOT_FOUND, "车辆不存在"));
        if (principal.type() == PrincipalType.RIDER && !principal.principalId().equals(vehicle.ownerRiderId())) {
            throw new DomainException(ErrorCode.VEH_NOT_BOUND_TO_RIDER);
        }

        if (idempotencyKey != null && !idempotencyKey.isBlank()) {
            Optional<RemoteCommand> existing = commandRepository.findByVehicleIdAndIdempotencyKey(vehicle.vehicleId(), idempotencyKey.trim());
            if (existing.isPresent()) {
                return existing.get();
            }
        }

        VehicleShadow shadow = shadowRepository.findByVehicleId(vehicle.vehicleId())
                .orElseThrow(() -> new DomainException(ErrorCode.COMMON_NOT_FOUND, "车辆实时影子不存在"));

        CommandExecutionPolicy policy = CommandExecutionPolicy.defaultRegistry(req.commandType().riskLevel());
        RemoteCommand cmd;
        try {
            cmd = RemoteCommand.issue(shadow, req.commandType(), idempotencyKey,
                    principal.principalId(), principal.displayName(), req.approvalCode(), policy, Instant.now());
        } catch (DomainException ex) {
            iamRepository.saveAuditLog(new AuditLogEntry(IdGenerator.uuid("aud"), Instant.now(),
                    principal.displayName(), "远程指令", req.commandType().label() + " 被风控拦截: " + ex.getMessage(),
                    vehicle.sn(), false, req.commandType().riskLevel() == CommandRiskLevel.P0, sourceIp));
            throw ex;
        }

        DeviceCommandGatewayPort.DispatchAck ack = deviceGateway.dispatch(cmd, shadow);
        if (ack.accepted()) {
            cmd.acknowledgeSuccess(ack.detail());
            shadow.applyCommandEffect(req.commandType());
            shadowRepository.save(shadow);
        } else {
            cmd.markFailed(ack.detail());
        }
        commandRepository.save(cmd);
        eventPublisher.publish(cmd.pullDomainEvents());

        iamRepository.saveAuditLog(new AuditLogEntry(IdGenerator.uuid("aud"), Instant.now(),
                principal.displayName(), "远程指令", req.commandType().label() + " (" + req.commandType().name() + ")",
                vehicle.sn(), ack.accepted(), req.commandType().riskLevel() == CommandRiskLevel.P0, sourceIp));

        liveStream.broadcastAdminEvent("COMMAND_ACK", Map.of(
                "commandId", cmd.commandId(), "vehicleSn", vehicle.sn(),
                "commandType", cmd.commandType().label(), "status", cmd.status().name()));
        return cmd;
    }

    public List<RemoteCommand> recentCommands(int limit) {
        return commandRepository.findRecent(limit);
    }

    public List<RidingTrip> queryTrips(String vehicleSn, LocalDate date) {
        return tripRepository.findByVehicleSnAndDate(vehicleSn, date);
    }

    public List<RidingTrip> recentTripsForVehicle(String vehicleId, int limit) {
        return tripRepository.findRecentByVehicleId(vehicleId, limit);
    }

    public record WeeklyRidingReport(
            double todayMileageKm, int todayDurationMin, double avgSpeedKmh, double maxSpeedKmh,
            double weekTotalKm, int weekTotalMinutes, int weekTripCount, double co2SavedKg,
            int caloriesBurned, List<Map<String, Object>> dailyBars, List<RidingTrip> recentTrips
    ) {}

    public WeeklyRidingReport buildRidingReport(String vehicleId) {
        List<RidingTrip> trips = tripRepository.findRecentByVehicleId(vehicleId, 20);
        double totalKm = trips.stream().mapToDouble(RidingTrip::distanceKm).sum();
        int totalMin = trips.stream().mapToInt(RidingTrip::durationMinutes).sum();
        double avgSpd = trips.isEmpty() ? 0 : trips.stream().mapToDouble(RidingTrip::avgSpeedKmh).average().orElse(0);
        double maxSpd = trips.stream().mapToDouble(RidingTrip::maxSpeedKmh).max().orElse(0);
        double co2 = trips.stream().mapToDouble(RidingTrip::co2SavedKg).sum();
        double todayKm = trips.isEmpty() ? 0 : trips.get(0).distanceKm();
        int todayMin = trips.isEmpty() ? 0 : trips.get(0).durationMinutes();

        String[] days = {"一", "二", "三", "四", "五", "六", "日"};
        double[] weights = {0.12, 0.16, 0.11, 0.18, 0.14, 0.19, 0.10};
        List<Map<String, Object>> bars = new ArrayList<>();
        for (int i = 0; i < days.length; i++) {
            double km = Math.round(Math.max(totalKm, 38.4) * weights[i] * 10.0) / 10.0;
            bars.add(Map.of("day", days[i], "km", km));
        }

        return new WeeklyRidingReport(
                Math.round(todayKm * 10.0) / 10.0, todayMin,
                Math.round(avgSpd * 10.0) / 10.0, Math.round(maxSpd * 10.0) / 10.0,
                Math.round(totalKm * 10.0) / 10.0, totalMin, trips.size(),
                Math.round(co2 * 100.0) / 100.0, (int) Math.round(totalKm * 1.1),
                bars, trips
        );
    }
}
