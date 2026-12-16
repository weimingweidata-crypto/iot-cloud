package com.clouddynamics.iot.application.alarm;

import com.clouddynamics.iot.common.error.DomainException;
import com.clouddynamics.iot.common.error.ErrorCode;
import com.clouddynamics.iot.common.util.IdGenerator;
import com.clouddynamics.iot.domain.aftersales.AftersalesRepository;
import com.clouddynamics.iot.domain.aftersales.ServiceTicket;
import com.clouddynamics.iot.domain.alarm.*;
import com.clouddynamics.iot.domain.iam.DomainEventPublisherPort;
import com.clouddynamics.iot.domain.iam.IamRepository;
import com.clouddynamics.iot.domain.iam.IamRepository.AuditLogEntry;
import com.clouddynamics.iot.domain.iam.IamRepository.AuthPrincipal;
import com.clouddynamics.iot.domain.telemetry.GeoPoint;
import com.clouddynamics.iot.domain.vehicle.Vehicle;
import com.clouddynamics.iot.domain.vehicle.VehicleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class SafetyAlarmApplicationService {
    private final GeofenceRepository geofenceRepository;
    private final VehicleAlarmRepository alarmRepository;
    private final VehicleSecuritySettingRepository securitySettingRepository;
    private final AftersalesRepository aftersalesRepository;
    private final VehicleRepository vehicleRepository;
    private final IamRepository iamRepository;
    private final DomainEventPublisherPort eventPublisher;

    public SafetyAlarmApplicationService(GeofenceRepository geofenceRepository,
                                         VehicleAlarmRepository alarmRepository,
                                         VehicleSecuritySettingRepository securitySettingRepository,
                                         AftersalesRepository aftersalesRepository,
                                         VehicleRepository vehicleRepository,
                                         IamRepository iamRepository,
                                         DomainEventPublisherPort eventPublisher) {
        this.geofenceRepository = geofenceRepository;
        this.alarmRepository = alarmRepository;
        this.securitySettingRepository = securitySettingRepository;
        this.aftersalesRepository = aftersalesRepository;
        this.vehicleRepository = vehicleRepository;
        this.iamRepository = iamRepository;
        this.eventPublisher = eventPublisher;
    }

    public record CreateFenceRequest(
            String name, FenceType fenceType, FenceTriggerMode triggerMode,
            Double centerLat, Double centerLng, Double radiusMeters,
            List<GeoPoint> polygonPoints, String activeWindow,
            String ownerScopeLabel, String boundVehicleId
    ) {}

    @Transactional
    public Geofence createFence(CreateFenceRequest req, AuthPrincipal principal) {
        String riderId = principal.type() == IamRepository.PrincipalType.RIDER ? principal.principalId() : null;
        Geofence fence = req.fenceType() == FenceType.POLYGON
                ? Geofence.createPolygon(req.name(), req.polygonPoints(), req.triggerMode(),
                req.activeWindow(), req.ownerScopeLabel(), req.boundVehicleId(), riderId)
                : Geofence.createCircle(req.name(),
                new GeoPoint(req.centerLat() == null ? 31.112 : req.centerLat(), req.centerLng() == null ? 121.385 : req.centerLng()),
                req.radiusMeters() == null ? 1000 : req.radiusMeters(), req.triggerMode(),
                req.activeWindow(), req.ownerScopeLabel(), req.boundVehicleId(), riderId);
        return geofenceRepository.save(fence);
    }

    @Transactional
    public Geofence toggleFence(String fenceId, boolean enabled) {
        Geofence fence = geofenceRepository.findById(fenceId)
                .orElseThrow(() -> new DomainException(ErrorCode.COMMON_NOT_FOUND, "电子围栏不存在"));
        fence.toggle(enabled);
        return geofenceRepository.save(fence);
    }

    @Transactional
    public void deleteFence(String fenceId) {
        geofenceRepository.deleteById(fenceId);
    }

    public List<Geofence> listAllFences() { return geofenceRepository.findAll(); }
    public List<Geofence> listRiderFences(String riderId) { return geofenceRepository.findByRiderId(riderId); }

    public VehicleSecuritySetting getSecuritySetting(String vehicleId) {
        return securitySettingRepository.findByVehicleId(vehicleId)
                .orElseGet(() -> securitySettingRepository.save(VehicleSecuritySetting.defaultFor(vehicleId)));
    }

    @Transactional
    public VehicleSecuritySetting updateSecuritySetting(VehicleSecuritySetting setting) {
        return securitySettingRepository.save(setting);
    }

    public List<VehicleAlarm> listAlarms(AlarmStatus statusFilter) {
        return alarmRepository.findAll(statusFilter);
    }

    public List<VehicleAlarm> listRiderMessages(String riderId) {
        return alarmRepository.findByRiderId(riderId);
    }

    @Transactional
    public void markAllRiderMessagesRead(String riderId) {
        alarmRepository.markAllReadForRider(riderId);
    }

    @Transactional
    public VehicleAlarm acceptAlarm(String alarmId, AuthPrincipal admin, String sourceIp) {
        VehicleAlarm alarm = alarmRepository.findById(alarmId)
                .orElseThrow(() -> new DomainException(ErrorCode.COMMON_NOT_FOUND, "告警记录不存在"));
        alarm.accept(admin.displayName(), admin.principalId());
        alarmRepository.save(alarm);
        eventPublisher.publish(alarm.pullDomainEvents());
        iamRepository.saveAuditLog(new AuditLogEntry(IdGenerator.uuid("aud"), Instant.now(),
                admin.displayName(), "报警中心", "受理告警", alarm.alarmNo(), true, false, sourceIp));
        return alarm;
    }

    @Transactional
    public VehicleAlarm resolveAlarm(String alarmId, String note, AuthPrincipal admin, String sourceIp) {
        VehicleAlarm alarm = alarmRepository.findById(alarmId)
                .orElseThrow(() -> new DomainException(ErrorCode.COMMON_NOT_FOUND, "告警记录不存在"));
        alarm.resolve(admin.displayName(), note, admin.principalId());
        alarmRepository.save(alarm);
        eventPublisher.publish(alarm.pullDomainEvents());
        iamRepository.saveAuditLog(new AuditLogEntry(IdGenerator.uuid("aud"), Instant.now(),
                admin.displayName(), "报警中心", "闭环告警", alarm.alarmNo(), true, false, sourceIp));
        return alarm;
    }

    @Transactional
    public ServiceTicket escalateAlarmToTicket(String alarmId, String storeId, AuthPrincipal admin, String sourceIp) {
        VehicleAlarm alarm = alarmRepository.findById(alarmId)
                .orElseThrow(() -> new DomainException(ErrorCode.COMMON_NOT_FOUND, "告警记录不存在"));
        Vehicle vehicle = vehicleRepository.findById(alarm.vehicleId()).orElse(null);
        String resolvedStoreId = (storeId != null && !storeId.isBlank()) ? storeId
                : (vehicle != null && vehicle.storeId() != null ? vehicle.storeId() : "store_xz");
        String storeName = aftersalesRepository.findStoreById(resolvedStoreId)
                .map(AftersalesRepository.ServiceStore::name).orElse("物联网·莘庄旗舰店");

        ServiceTicket ticket = ServiceTicket.create(
                ServiceTicket.Type.REPAIR, alarm.vehicleId(), alarm.vehicleSn(), alarm.riderId(),
                "[告警转派 " + alarm.alarmNo() + "] " + alarm.detail(),
                resolvedStoreId, storeName, alarm.alarmNo(), admin.principalId()
        );
        aftersalesRepository.saveTicket(ticket);
        alarm.linkTicket(ticket.ticketNo(), admin.displayName(), admin.principalId());
        alarmRepository.save(alarm);
        eventPublisher.publish(ticket.pullDomainEvents());
        eventPublisher.publish(alarm.pullDomainEvents());
        iamRepository.saveAuditLog(new AuditLogEntry(IdGenerator.uuid("aud"), Instant.now(),
                admin.displayName(), "报警中心", "告警转派售后工单 -> " + ticket.ticketNo(), alarm.alarmNo(), true, false, sourceIp));
        return ticket;
    }
}
