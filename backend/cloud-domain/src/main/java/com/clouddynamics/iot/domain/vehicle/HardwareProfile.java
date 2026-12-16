package com.clouddynamics.iot.domain.vehicle;

import com.clouddynamics.iot.common.error.DomainException;
import com.clouddynamics.iot.common.error.ErrorCode;

public record HardwareProfile(
        String tboxModel,
        String tboxImei,
        String tboxVersion,
        String controllerVersion,
        String dashboardVersion,
        String bmsVersion
) {
    public HardwareProfile {
        if (tboxImei == null || tboxImei.isBlank()) {
            throw new DomainException(ErrorCode.COMMON_BAD_REQUEST, "T-Box IMEI must not be blank");
        }
        tboxModel = (tboxModel == null || tboxModel.isBlank()) ? "TB-5A" : tboxModel.trim();
        tboxVersion = (tboxVersion == null || tboxVersion.isBlank()) ? "v5.0.7" : tboxVersion.trim();
        controllerVersion = (controllerVersion == null || controllerVersion.isBlank()) ? "v2.3.9" : controllerVersion.trim();
        dashboardVersion = (dashboardVersion == null || dashboardVersion.isBlank()) ? "v2.4.0" : dashboardVersion.trim();
        bmsVersion = (bmsVersion == null || bmsVersion.isBlank()) ? "v1.8.2" : bmsVersion.trim();
    }

    public HardwareProfile withFirmwareVersion(String targetComponent, String newVersion) {
        if (targetComponent == null || newVersion == null || newVersion.isBlank()) {
            return this;
        }
        return switch (targetComponent.toUpperCase()) {
            case "DASHBOARD" -> new HardwareProfile(tboxModel, tboxImei, tboxVersion, controllerVersion, newVersion, bmsVersion);
            case "TBOX" -> new HardwareProfile(tboxModel, tboxImei, newVersion, controllerVersion, dashboardVersion, bmsVersion);
            case "CONTROLLER" -> new HardwareProfile(tboxModel, tboxImei, tboxVersion, newVersion, dashboardVersion, bmsVersion);
            case "BMS" -> new HardwareProfile(tboxModel, tboxImei, tboxVersion, controllerVersion, dashboardVersion, newVersion);
            default -> this;
        };
    }

    public String versionOf(String targetComponent) {
        if (targetComponent == null) return "";
        return switch (targetComponent.toUpperCase()) {
            case "DASHBOARD" -> dashboardVersion;
            case "TBOX" -> tboxVersion;
            case "CONTROLLER" -> controllerVersion;
            case "BMS" -> bmsVersion;
            default -> "";
        };
    }
}
