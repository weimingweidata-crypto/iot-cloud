package com.polardynamics.iot.domain.alarm;

public record VehicleSecuritySetting(
        String vehicleId,
        boolean sentryEnabled,
        boolean vibrationAlertEnabled,
        boolean nightBoostEnabled,
        boolean towModeEnabled,
        boolean chargeProtectEnabled,
        int sensitivityLevel, // 1..5
        String emergencyContactPhone
) {
    public VehicleSecuritySetting {
        sensitivityLevel = Math.max(1, Math.min(5, sensitivityLevel));
    }

    public static VehicleSecuritySetting defaultFor(String vehicleId) {
        return new VehicleSecuritySetting(vehicleId, true, true, true, true, true, 3, "13800136634");
    }
}
