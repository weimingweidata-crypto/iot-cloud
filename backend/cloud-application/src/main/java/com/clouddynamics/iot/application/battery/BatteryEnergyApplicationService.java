package com.clouddynamics.iot.application.battery;

import com.clouddynamics.iot.common.error.DomainException;
import com.clouddynamics.iot.common.error.ErrorCode;
import com.clouddynamics.iot.common.util.IdGenerator;
import com.clouddynamics.iot.common.util.PrivacyMasker;
import com.clouddynamics.iot.domain.battery.BatteryAsset;
import com.clouddynamics.iot.domain.battery.BatteryRepository;
import com.clouddynamics.iot.domain.battery.SwapCabinet;
import com.clouddynamics.iot.domain.battery.SwapOrder;
import com.clouddynamics.iot.domain.iam.IamRepository;
import com.clouddynamics.iot.domain.iam.IamRepository.AuthPrincipal;
import com.clouddynamics.iot.domain.telemetry.VehicleShadow;
import com.clouddynamics.iot.domain.telemetry.VehicleShadowRepository;
import com.clouddynamics.iot.domain.vehicle.Vehicle;
import com.clouddynamics.iot.domain.vehicle.VehicleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class BatteryEnergyApplicationService {
    private final BatteryRepository batteryRepository;
    private final VehicleRepository vehicleRepository;
    private final VehicleShadowRepository shadowRepository;
    private final IamRepository iamRepository;

    public BatteryEnergyApplicationService(BatteryRepository batteryRepository,
                                           VehicleRepository vehicleRepository,
                                           VehicleShadowRepository shadowRepository,
                                           IamRepository iamRepository) {
        this.batteryRepository = batteryRepository;
        this.vehicleRepository = vehicleRepository;
        this.shadowRepository = shadowRepository;
        this.iamRepository = iamRepository;
    }

    public List<BatteryAsset> listBatteries() { return batteryRepository.findAllBatteries(); }
    public List<SwapCabinet> listCabinets() { return batteryRepository.findAllCabinets(); }
    public List<SwapOrder> listSwapOrders(int limit) { return batteryRepository.findRecentSwapOrders(limit); }

    @Transactional
    public BatteryAsset registerBattery(String batterySn, String spec, String boundTarget, double sohPercent) {
        if (batteryRepository.findBatteryBySn(batterySn.trim().toUpperCase()).isPresent()) {
            throw new DomainException(ErrorCode.BATT_ALREADY_EXISTS);
        }
        return batteryRepository.saveBattery(BatteryAsset.create(batterySn, spec, boundTarget, sohPercent));
    }

    @Transactional
    public SwapOrder executeSwap(String cabinetCode, String vehicleId, AuthPrincipal principal) {
        SwapCabinet cabinet = batteryRepository.findCabinetByCode(cabinetCode)
                .orElseThrow(() -> new DomainException(ErrorCode.COMMON_NOT_FOUND, "换电柜不存在：" + cabinetCode));
        Vehicle vehicle = vehicleRepository.findById(vehicleId)
                .orElseThrow(() -> new DomainException(ErrorCode.COMMON_NOT_FOUND, "车辆不存在"));

        cabinet.executeSwap();
        batteryRepository.saveCabinet(cabinet);

        String oldBatterySn = vehicle.batterySn() != null ? vehicle.batterySn() : "BT-OLD";
        String newBatterySn = "SW" + System.currentTimeMillis() % 100000000L;
        BatteryAsset newBat = BatteryAsset.create(newBatterySn, "48V 24Ah 换电专供", vehicle.sn(), 98.5);
        batteryRepository.saveBattery(newBat);

        vehicle.replaceBattery(newBatterySn, principal.principalId());
        vehicleRepository.save(vehicle);

        int prevSoc = 35;
        VehicleShadow shadow = shadowRepository.findByVehicleId(vehicle.vehicleId()).orElse(null);
        if (shadow != null) {
            prevSoc = shadow.socPercent();
            VehicleShadow refreshed = VehicleShadow.reconstitute(
                    shadow.vehicleId(), shadow.vehicleSn(), shadow.location(), shadow.locationLabel(),
                    100, 90, shadow.speedKmh(), 27.0, shadow.motionStatus(), shadow.lockStatus(),
                    shadow.powerCut(), shadow.headlightOn(), shadow.sentryEnabled(),
                    shadow.activeFaultCode(), Instant.now(), shadow.rowVersion());
            shadowRepository.save(refreshed);
        }

        SwapOrder order = new SwapOrder(
                IdGenerator.uuid("swo"), IdGenerator.datedNo("SW"),
                principal.principalId(), PrivacyMasker.maskName(principal.displayName()),
                vehicle.sn(), cabinet.cabinetCode(), newBatterySn, oldBatterySn,
                Math.max(10, 100 - prevSoc), "套餐·月卡抵扣", "COMPLETED", Instant.now()
        );
        batteryRepository.saveSwapOrder(order);
        iamRepository.saveAuditLog(new IamRepository.AuditLogEntry(IdGenerator.uuid("aud"), Instant.now(),
                principal.displayName(), "电池换电", "完成换电 " + cabinet.cabinetCode(), order.orderNo(), true, false, "APP"));
        return order;
    }
}
