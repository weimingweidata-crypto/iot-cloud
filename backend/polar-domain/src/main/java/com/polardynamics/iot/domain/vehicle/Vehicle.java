package com.polardynamics.iot.domain.vehicle;

import com.polardynamics.iot.common.domain.AggregateRoot;
import com.polardynamics.iot.common.domain.GenericDomainEvent;
import com.polardynamics.iot.common.error.DomainException;
import com.polardynamics.iot.common.error.ErrorCode;
import com.polardynamics.iot.common.util.IdGenerator;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Map;

public class Vehicle extends AggregateRoot {
    public static final int MAX_VEHICLES_PER_RIDER = 5;
    public static final int DEFAULT_WARRANTY_YEARS = 3;

    private final String vehicleId;
    private final String sn;
    private final String vin;
    private final String modelCode;
    private final String modelName;
    private final String color;
    private final String factoryBatch;
    private final LocalDate manufacturedDate;
    private String plateNo;
    private String batterySn;
    private String orgId;
    private String storeId;
    private String ownerRiderId;
    private LocalDate activatedDate;
    private LocalDate warrantyExpireDate;
    private double totalMileageKm;
    private int totalRideCount;
    private LifecycleStatus lifecycleStatus;
    private HardwareProfile hardwareProfile;
    private final Instant createdAt;
    private Instant updatedAt;

    private Vehicle(String vehicleId, String sn, String vin, String modelCode, String modelName, String color,
                    String factoryBatch, LocalDate manufacturedDate, String plateNo, String batterySn,
                    String orgId, String storeId, String ownerRiderId, LocalDate activatedDate,
                    LocalDate warrantyExpireDate, double totalMileageKm, int totalRideCount,
                    LifecycleStatus lifecycleStatus, HardwareProfile hardwareProfile,
                    long rowVersion, Instant createdAt, Instant updatedAt) {
        super(rowVersion);
        if (sn == null || sn.trim().length() < 8) {
            throw new DomainException(ErrorCode.COMMON_BAD_REQUEST, "Vehicle SN must be at least 8 characters");
        }
        if (vin == null || vin.trim().length() < 12) {
            throw new DomainException(ErrorCode.COMMON_BAD_REQUEST, "Vehicle VIN must be at least 12 characters");
        }
        this.vehicleId = vehicleId;
        this.sn = sn.trim().toUpperCase();
        this.vin = vin.trim().toUpperCase();
        this.modelCode = modelCode;
        this.modelName = modelName;
        this.color = color;
        this.factoryBatch = factoryBatch;
        this.manufacturedDate = manufacturedDate;
        this.plateNo = plateNo;
        this.batterySn = batterySn;
        this.orgId = orgId;
        this.storeId = storeId;
        this.ownerRiderId = ownerRiderId;
        this.activatedDate = activatedDate;
        this.warrantyExpireDate = warrantyExpireDate;
        this.totalMileageKm = Math.max(0.0, totalMileageKm);
        this.totalRideCount = Math.max(0, totalRideCount);
        this.lifecycleStatus = lifecycleStatus;
        this.hardwareProfile = hardwareProfile;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public static Vehicle register(String sn, String vin, String modelCode, String modelName, String color,
                                   String factoryBatch, LocalDate manufacturedDate, String batterySn,
                                   String orgId, String storeId, HardwareProfile hardwareProfile, String operatorId) {
        Instant now = Instant.now();
        Vehicle v = new Vehicle(
                IdGenerator.uuid("veh"), sn, vin, modelCode, modelName, color,
                factoryBatch, manufacturedDate == null ? LocalDate.now() : manufacturedDate,
                null, batterySn, orgId, storeId, null, null, null,
                0.0, 0, LifecycleStatus.INACTIVE, hardwareProfile, 0L, now, now
        );
        v.registerEvent(GenericDomainEvent.of("VehicleRegisteredEvent", "Vehicle", v.vehicleId, operatorId,
                Map.of("sn", v.sn, "vin", v.vin, "modelName", v.modelName)));
        return v;
    }

    public static Vehicle reconstitute(String vehicleId, String sn, String vin, String modelCode, String modelName,
                                       String color, String factoryBatch, LocalDate manufacturedDate, String plateNo,
                                       String batterySn, String orgId, String storeId, String ownerRiderId,
                                       LocalDate activatedDate, LocalDate warrantyExpireDate, double totalMileageKm,
                                       int totalRideCount, LifecycleStatus lifecycleStatus, HardwareProfile hardwareProfile,
                                       long rowVersion, Instant createdAt, Instant updatedAt) {
        return new Vehicle(vehicleId, sn, vin, modelCode, modelName, color, factoryBatch, manufacturedDate,
                plateNo, batterySn, orgId, storeId, ownerRiderId, activatedDate, warrantyExpireDate,
                totalMileageKm, totalRideCount, lifecycleStatus, hardwareProfile, rowVersion, createdAt, updatedAt);
    }

    public void bindAndActivate(String riderId, int riderCurrentVehicleCount, String deliveryProof, LocalDate today) {
        if (riderId == null || riderId.isBlank()) {
            throw new DomainException(ErrorCode.COMMON_BAD_REQUEST, "Rider ID is required");
        }
        if (this.lifecycleStatus == LifecycleStatus.SCRAPPED) {
            throw new DomainException(ErrorCode.VEH_INVALID_STATE_TRANSITION, "Scrapped vehicle cannot be bound");
        }
        if (this.ownerRiderId != null && !this.ownerRiderId.isBlank()) {
            throw new DomainException(ErrorCode.VEH_ALREADY_BOUND, "Vehicle " + this.sn + " is already bound");
        }
        if (riderCurrentVehicleCount >= MAX_VEHICLES_PER_RIDER) {
            throw new DomainException(ErrorCode.VEH_BIND_LIMIT_EXCEEDED,
                    "Each rider can bind at most " + MAX_VEHICLES_PER_RIDER + " vehicles");
        }
        LocalDate actDate = today == null ? LocalDate.now() : today;
        if (this.lifecycleStatus == LifecycleStatus.INACTIVE) {
            this.lifecycleStatus.assertCanTransitionTo(LifecycleStatus.ACTIVE);
            this.lifecycleStatus = LifecycleStatus.ACTIVE;
        }
        this.ownerRiderId = riderId;
        if (this.activatedDate == null) {
            this.activatedDate = actDate;
            this.warrantyExpireDate = actDate.plusYears(DEFAULT_WARRANTY_YEARS).minusDays(1);
        }
        this.updatedAt = Instant.now();
        registerEvent(GenericDomainEvent.of("VehicleActivatedEvent", "Vehicle", this.vehicleId, riderId,
                Map.of("sn", this.sn, "riderId", riderId, "warrantyExpireDate", this.warrantyExpireDate.toString(),
                        "deliveryProof", deliveryProof == null ? "" : deliveryProof)));
    }

    public void unbind(String operatorId) {
        if (this.ownerRiderId == null) {
            return;
        }
        String previousOwner = this.ownerRiderId;
        this.ownerRiderId = null;
        this.updatedAt = Instant.now();
        registerEvent(GenericDomainEvent.of("VehicleUnboundEvent", "Vehicle", this.vehicleId, operatorId,
                Map.of("sn", this.sn, "previousOwnerId", previousOwner)));
    }

    public void enterRepair(String ticketNo, String operatorId) {
        if (this.lifecycleStatus == LifecycleStatus.IN_REPAIR) {
            return;
        }
        this.lifecycleStatus.assertCanTransitionTo(LifecycleStatus.IN_REPAIR);
        this.lifecycleStatus = LifecycleStatus.IN_REPAIR;
        this.updatedAt = Instant.now();
        registerEvent(GenericDomainEvent.of("VehicleEnteredRepairEvent", "Vehicle", this.vehicleId, operatorId,
                Map.of("sn", this.sn, "ticketNo", ticketNo == null ? "" : ticketNo)));
    }

    public void completeRepair(String operatorId) {
        if (this.lifecycleStatus != LifecycleStatus.IN_REPAIR) {
            return;
        }
        this.lifecycleStatus.assertCanTransitionTo(LifecycleStatus.ACTIVE);
        this.lifecycleStatus = LifecycleStatus.ACTIVE;
        this.updatedAt = Instant.now();
        registerEvent(GenericDomainEvent.of("VehicleRepairCompletedEvent", "Vehicle", this.vehicleId, operatorId,
                Map.of("sn", this.sn)));
    }

    public void scrap(String reason, String operatorId) {
        this.lifecycleStatus.assertCanTransitionTo(LifecycleStatus.SCRAPPED);
        this.lifecycleStatus = LifecycleStatus.SCRAPPED;
        this.ownerRiderId = null;
        this.updatedAt = Instant.now();
        registerEvent(GenericDomainEvent.of("VehicleScrappedEvent", "Vehicle", this.vehicleId, operatorId,
                Map.of("sn", this.sn, "reason", reason == null ? "" : reason)));
    }

    public void accumulateMileage(double deltaKm, boolean incrementRideCount) {
        if (deltaKm > 0) {
            this.totalMileageKm = Math.round((this.totalMileageKm + deltaKm) * 100.0) / 100.0;
        }
        if (incrementRideCount) {
            this.totalRideCount += 1;
        }
        this.updatedAt = Instant.now();
    }

    public void replaceBattery(String newBatterySn, String operatorId) {
        this.batterySn = newBatterySn;
        this.updatedAt = Instant.now();
        registerEvent(GenericDomainEvent.of("VehicleBatteryReplacedEvent", "Vehicle", this.vehicleId, operatorId,
                Map.of("sn", this.sn, "batterySn", newBatterySn == null ? "" : newBatterySn)));
    }

    public void updateFirmwareVersion(String targetComponent, String newVersion, String operatorId) {
        this.hardwareProfile = this.hardwareProfile.withFirmwareVersion(targetComponent, newVersion);
        this.updatedAt = Instant.now();
        registerEvent(GenericDomainEvent.of("VehicleFirmwareUpdatedEvent", "Vehicle", this.vehicleId, operatorId,
                Map.of("sn", this.sn, "component", targetComponent, "version", newVersion)));
    }

    public String vehicleId() { return vehicleId; }
    public String sn() { return sn; }
    public String vin() { return vin; }
    public String modelCode() { return modelCode; }
    public String modelName() { return modelName; }
    public String color() { return color; }
    public String factoryBatch() { return factoryBatch; }
    public LocalDate manufacturedDate() { return manufacturedDate; }
    public String plateNo() { return plateNo; }
    public String batterySn() { return batterySn; }
    public String orgId() { return orgId; }
    public String storeId() { return storeId; }
    public String ownerRiderId() { return ownerRiderId; }
    public LocalDate activatedDate() { return activatedDate; }
    public LocalDate warrantyExpireDate() { return warrantyExpireDate; }
    public double totalMileageKm() { return totalMileageKm; }
    public int totalRideCount() { return totalRideCount; }
    public LifecycleStatus lifecycleStatus() { return lifecycleStatus; }
    public HardwareProfile hardwareProfile() { return hardwareProfile; }
    public Instant createdAt() { return createdAt; }
    public Instant updatedAt() { return updatedAt; }
}
