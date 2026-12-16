package com.polardynamics.iot.domain.alarm;

import java.util.Optional;

public interface VehicleSecuritySettingRepository {
    VehicleSecuritySetting save(VehicleSecuritySetting setting);
    Optional<VehicleSecuritySetting> findByVehicleId(String vehicleId);
}
