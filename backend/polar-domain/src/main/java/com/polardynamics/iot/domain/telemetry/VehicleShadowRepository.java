package com.polardynamics.iot.domain.telemetry;

import java.util.List;
import java.util.Optional;

public interface VehicleShadowRepository {
    VehicleShadow save(VehicleShadow shadow);
    Optional<VehicleShadow> findByVehicleId(String vehicleId);
    Optional<VehicleShadow> findByVehicleSn(String vehicleSn);
    List<VehicleShadow> findAll();
}
