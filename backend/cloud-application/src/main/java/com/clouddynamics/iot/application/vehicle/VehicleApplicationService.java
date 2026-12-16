package com.clouddynamics.iot.application.vehicle;

import com.clouddynamics.iot.common.error.DomainException;
import com.clouddynamics.iot.common.error.ErrorCode;
import com.clouddynamics.iot.common.util.PrivacyMasker;
import com.clouddynamics.iot.domain.aftersales.AftersalesRepository;
import com.clouddynamics.iot.domain.aftersales.ServiceTicket;
import com.clouddynamics.iot.domain.alarm.VehicleAlarm;
import com.clouddynamics.iot.domain.alarm.VehicleAlarmRepository;
import com.clouddynamics.iot.domain.alarm.VehicleSecuritySetting;
import com.clouddynamics.iot.domain.alarm.VehicleSecuritySettingRepository;
import com.clouddynamics.iot.domain.battery.BatteryAsset;
import com.clouddynamics.iot.domain.battery.BatteryRepository;
import com.clouddynamics.iot.domain.iam.DomainEventPublisherPort;
import com.clouddynamics.iot.domain.iam.IamRepository;
import com.clouddynamics.iot.domain.iam.IamRepository.*;
import com.clouddynamics.iot.domain.telemetry.ConnectionStatus;
import com.clouddynamics.iot.domain.telemetry.GeoPoint;
import com.clouddynamics.iot.domain.telemetry.MotionStatus;
import com.clouddynamics.iot.domain.telemetry.VehicleShadow;
import com.clouddynamics.iot.domain.telemetry.VehicleShadowRepository;
import com.clouddynamics.iot.domain.vehicle.HardwareProfile;
import com.clouddynamics.iot.domain.vehicle.LifecycleStatus;
import com.clouddynamics.iot.domain.vehicle.Vehicle;
import com.clouddynamics.iot.domain.vehicle.VehicleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class VehicleApplicationService {
    private final VehicleRepository vehicleRepository;
    private final VehicleShadowRepository shadowRepository;
    private final VehicleSecuritySettingRepository securitySettingRepository;
    private final BatteryRepository batteryRepository;
    private final AftersalesRepository aftersalesRepository;
    private final VehicleAlarmRepository alarmRepository;
    private final IamRepository iamRepository;
    private final DomainEventPublisherPort eventPublisher;

    public VehicleApplicationService(VehicleRepository vehicleRepository,
                                     VehicleShadowRepository shadowRepository,
                                     VehicleSecuritySettingRepository securitySettingRepository,
                                     BatteryRepository batteryRepository,
                                     AftersalesRepository aftersalesRepository,
                                     VehicleAlarmRepository alarmRepository,
                                     IamRepository iamRepository,
                                     DomainEventPublisherPort eventPublisher) {
        this.vehicleRepository = vehicleRepository;
        this.shadowRepository = shadowRepository;
        this.securitySettingRepository = securitySettingRepository;
        this.batteryRepository = batteryRepository;
        this.aftersalesRepository = aftersalesRepository;
        this.alarmRepository = alarmRepository;
        this.iamRepository = iamRepository;
        this.eventPublisher = eventPublisher;
    }

    public record RegisterVehicleCommand(
            String sn, String vin, String modelCode, String modelName, String color,
            String factoryBatch, LocalDate manufacturedDate, String batterySn,
            String orgId, String storeId, String tboxImei
    ) {}

    public record VehicleListItem(
            String vehicleId, String sn, String vin, String modelCode, String modelName, String color,
            String factoryBatch, String batterySn, String storeId, String storeName,
            String ownerDisplay, LocalDate activatedDate, LocalDate warrantyExpireDate,
            double totalMileageKm, int totalRideCount,
            LifecycleStatus lifecycleStatus, String displayStatus,
            int socPercent, int estimatedRangeKm, double batteryTempC,
            ConnectionStatus connectionStatus, MotionStatus motionStatus, String lockStatus,
            String locationLabel, double lat, double lng, long rowVersion
    ) {}

    public record VehicleDetailView(
            VehicleListItem summary,
            String plateNo,
            LocalDate manufacturedDate,
            HardwareProfile hardware,
            Double batterySoh,
            String batterySpec,
            List<ServiceTicket> recentTickets,
            List<VehicleAlarm> recentAlarms
    ) {}

    @Transactional
    public VehicleListItem registerVehicle(RegisterVehicleCommand cmd, AuthPrincipal operator, String sourceIp) {
        if (vehicleRepository.existsBySnOrVin(cmd.sn().trim().toUpperCase(), cmd.vin().trim().toUpperCase())) {
            throw new DomainException(ErrorCode.VEH_ALREADY_EXISTS);
        }
        String orgId = (cmd.orgId() == null || cmd.orgId().isBlank()) ? "org_sh" : cmd.orgId();
        String storeId = (cmd.storeId() == null || cmd.storeId().isBlank()) ? "store_xz" : cmd.storeId();
        HardwareProfile hw = new HardwareProfile("TB-5A", cmd.tboxImei(), "v5.0.8", "v2.4.0", "v2.4.0", "v1.8.3");
        Vehicle v = Vehicle.register(cmd.sn(), cmd.vin(), cmd.modelCode(), cmd.modelName(), cmd.color(),
                cmd.factoryBatch(), cmd.manufacturedDate(), cmd.batterySn(), orgId, storeId, hw, operator.principalId());
        vehicleRepository.save(v);

        // Initialize vehicle shadow & security settings
        AftersalesRepository.ServiceStore store = aftersalesRepository.findStoreById(storeId).orElse(null);
        GeoPoint loc = store != null ? new GeoPoint(store.lat(), store.lng()) : new GeoPoint(31.1118, 121.3852);
        String locLabel = store != null ? store.name() + "（展厅待激活）" : "上海市闵行区 · 展厅";
        VehicleShadow shadow = VehicleShadow.initialize(v.vehicleId(), v.sn(), loc, locLabel);
        shadowRepository.save(shadow);
        securitySettingRepository.save(VehicleSecuritySetting.defaultFor(v.vehicleId()));

        if (cmd.batterySn() != null && !cmd.batterySn().isBlank() && batteryRepository.findBatteryBySn(cmd.batterySn()).isEmpty()) {
            batteryRepository.saveBattery(BatteryAsset.create(cmd.batterySn(), "48V 24Ah 磷酸铁锂", v.sn(), 100.0));
        }

        eventPublisher.publish(v.pullDomainEvents());
        iamRepository.saveAuditLog(new AuditLogEntry("aud_" + UUID.randomUUID().toString().replace("-", ""),
                Instant.now(), operator.displayName(), "车辆档案", "新增车辆建档", v.sn(), true, false, sourceIp));
        return assembleItem(v, shadow, storeMap(), riderMap());
    }

    @Transactional
    public VehicleListItem bindVehicleForRider(String sn, String deliveryProof, AuthPrincipal riderPrincipal) {
        Vehicle vehicle = vehicleRepository.findBySn(sn.trim().toUpperCase())
                .orElseThrow(() -> new DomainException(ErrorCode.COMMON_NOT_FOUND, "未找到车辆 SN：" + sn));
        int currentCount = vehicleRepository.countByOwnerRiderId(riderPrincipal.principalId());
        vehicle.bindAndActivate(riderPrincipal.principalId(), currentCount, deliveryProof, LocalDate.now());
        vehicleRepository.save(vehicle);
        eventPublisher.publish(vehicle.pullDomainEvents());

        iamRepository.saveAuditLog(new AuditLogEntry("aud_" + UUID.randomUUID().toString().replace("-", ""),
                Instant.now(), riderPrincipal.displayName(), "车辆激活", "App 扫码绑定激活", vehicle.sn(), true, false, "APP"));
        VehicleShadow shadow = shadowRepository.findByVehicleId(vehicle.vehicleId())
                .orElseGet(() -> VehicleShadow.initialize(vehicle.vehicleId(), vehicle.sn(), new GeoPoint(31.1118, 121.3852), "上海市闵行区"));
        return assembleItem(vehicle, shadow, storeMap(), riderMap());
    }

    @Transactional
    public void unbindVehicle(String vehicleId, AuthPrincipal operator, String sourceIp) {
        Vehicle vehicle = vehicleRepository.findById(vehicleId)
                .orElseThrow(() -> new DomainException(ErrorCode.COMMON_NOT_FOUND, "车辆不存在"));
        if (operator.type() == PrincipalType.RIDER && !operator.principalId().equals(vehicle.ownerRiderId())) {
            throw new DomainException(ErrorCode.VEH_NOT_BOUND_TO_RIDER);
        }
        vehicle.unbind(operator.principalId());
        vehicleRepository.save(vehicle);
        eventPublisher.publish(vehicle.pullDomainEvents());
        iamRepository.saveAuditLog(new AuditLogEntry("aud_" + UUID.randomUUID().toString().replace("-", ""),
                Instant.now(), operator.displayName(), "车辆档案", "解绑车辆", vehicle.sn(), true, true, sourceIp));
    }

    public List<VehicleListItem> listForAdmin(AuthPrincipal admin, String keyword, String modelName, String statusFilter) {
        Map<String, AftersalesRepository.ServiceStore> stores = storeMap();
        Map<String, RiderAccount> riders = riderMap();
        Map<String, VehicleShadow> shadows = shadowRepository.findAll().stream()
                .collect(Collectors.toMap(VehicleShadow::vehicleId, s -> s, (a, b) -> a));

        return vehicleRepository.findAll().stream()
                .filter(v -> matchesDataScope(v, admin))
                .map(v -> assembleItem(v, shadows.get(v.vehicleId()), stores, riders))
                .filter(item -> {
                    if (keyword != null && !keyword.isBlank()) {
                        String kw = keyword.trim().toLowerCase();
                        boolean hit = item.sn().toLowerCase().contains(kw)
                                || item.vin().toLowerCase().contains(kw)
                                || item.ownerDisplay().toLowerCase().contains(kw);
                        if (!hit) return false;
                    }
                    if (modelName != null && !modelName.isBlank() && !modelName.equals("ALL")) {
                        if (!item.modelName().contains(modelName)) return false;
                    }
                    if (statusFilter != null && !statusFilter.isBlank() && !statusFilter.equals("ALL")) {
                        if (!item.displayStatus().equalsIgnoreCase(statusFilter)) return false;
                    }
                    return true;
                })
                .toList();
    }

    public List<VehicleListItem> listForRider(String riderId) {
        Map<String, AftersalesRepository.ServiceStore> stores = storeMap();
        Map<String, RiderAccount> riders = riderMap();
        return vehicleRepository.findByOwnerRiderId(riderId).stream()
                .map(v -> assembleItem(v, shadowRepository.findByVehicleId(v.vehicleId()).orElse(null), stores, riders))
                .toList();
    }

    public VehicleDetailView getDetail(String vehicleId, AuthPrincipal principal) {
        Vehicle v = vehicleRepository.findById(vehicleId)
                .orElseThrow(() -> new DomainException(ErrorCode.COMMON_NOT_FOUND, "车辆不存在"));
        if (principal.type() == PrincipalType.ADMIN && !matchesDataScope(v, principal)) {
            throw new DomainException(ErrorCode.AUTH_FORBIDDEN_DATA_SCOPE);
        }
        if (principal.type() == PrincipalType.RIDER && !principal.principalId().equals(v.ownerRiderId())) {
            throw new DomainException(ErrorCode.VEH_NOT_BOUND_TO_RIDER);
        }
        VehicleShadow shadow = shadowRepository.findByVehicleId(v.vehicleId()).orElse(null);
        VehicleListItem summary = assembleItem(v, shadow, storeMap(), riderMap());
        BatteryAsset battery = v.batterySn() != null ? batteryRepository.findBatteryBySn(v.batterySn()).orElse(null) : null;
        List<ServiceTicket> tickets = aftersalesRepository.findAllTickets().stream()
                .filter(t -> t.vehicleId().equals(v.vehicleId())).limit(5).toList();
        List<VehicleAlarm> alarms = alarmRepository.findAll(null).stream()
                .filter(a -> a.vehicleId().equals(v.vehicleId())).limit(5).toList();
        return new VehicleDetailView(
                summary, v.plateNo(), v.manufacturedDate(), v.hardwareProfile(),
                battery != null ? battery.sohPercent() : null,
                battery != null ? battery.spec() : "48V 24Ah 磷酸铁锂",
                tickets, alarms
        );
    }

    private boolean matchesDataScope(Vehicle v, AuthPrincipal admin) {
        if (admin.dataScope() == DataScopeType.STORE && admin.storeId() != null) {
            return admin.storeId().equals(v.storeId());
        }
        if (admin.dataScope() == DataScopeType.PROVINCE && admin.orgId() != null) {
            return admin.orgId().equals(v.orgId());
        }
        return true;
    }

    private VehicleListItem assembleItem(Vehicle v, VehicleShadow s,
                                         Map<String, AftersalesRepository.ServiceStore> stores,
                                         Map<String, RiderAccount> riders) {
        Instant now = Instant.now();
        ConnectionStatus conn = s != null ? s.connectionStatus(now) : ConnectionStatus.OFFLINE;
        MotionStatus motion = s != null ? s.motionStatus() : MotionStatus.IDLE;
        String displayStatus = computeDisplayStatus(v.lifecycleStatus(), conn, motion);
        String storeName = v.storeId() != null && stores.containsKey(v.storeId()) ? stores.get(v.storeId()).name() : "—";
        String ownerDisplay = "—";
        if (v.ownerRiderId() != null && riders.containsKey(v.ownerRiderId())) {
            RiderAccount r = riders.get(v.ownerRiderId());
            ownerDisplay = PrivacyMasker.maskName(r.nickname()) + " " + PrivacyMasker.maskPhone(r.phone());
        }
        return new VehicleListItem(
                v.vehicleId(), v.sn(), v.vin(), v.modelCode(), v.modelName(), v.color(),
                v.factoryBatch(), v.batterySn(), v.storeId(), storeName, ownerDisplay,
                v.activatedDate(), v.warrantyExpireDate(), v.totalMileageKm(), v.totalRideCount(),
                v.lifecycleStatus(), displayStatus,
                s != null ? s.socPercent() : 0,
                s != null ? s.estimatedRangeKm() : 0,
                s != null ? s.batteryTempC() : 26.0,
                conn, motion, s != null ? s.lockStatus().name() : "LOCKED",
                s != null ? s.locationLabel() : "未知位置",
                s != null ? s.location().lat() : 31.1118,
                s != null ? s.location().lng() : 121.3852,
                v.rowVersion()
        );
    }

    public static String computeDisplayStatus(LifecycleStatus lc, ConnectionStatus conn, MotionStatus motion) {
        if (lc == LifecycleStatus.SCRAPPED) return "SCRAPPED";
        if (lc == LifecycleStatus.INACTIVE) return "INACTIVE";
        if (lc == LifecycleStatus.IN_REPAIR) return "IN_REPAIR";
        if (conn == ConnectionStatus.OFFLINE) return "OFFLINE";
        return motion == MotionStatus.RIDING ? "RIDING" : "IDLE";
    }

    private Map<String, AftersalesRepository.ServiceStore> storeMap() {
        return aftersalesRepository.findAllStores().stream()
                .collect(Collectors.toMap(AftersalesRepository.ServiceStore::storeId, s -> s, (a, b) -> a));
    }

    private Map<String, RiderAccount> riderMap() {
        return iamRepository.findAllRiders().stream()
                .collect(Collectors.toMap(RiderAccount::riderId, r -> r, (a, b) -> a));
    }
}
