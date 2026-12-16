package com.polardynamics.iot.domain.telemetry;

import java.time.Instant;

public record TelemetryPacket(
        String vehicleId,
        String vehicleSn,
        GeoPoint location,
        String locationLabel,
        int socPercent,
        double speedKmh,
        double batteryTempC,
        double batterySoh,
        LockStatus lockStatus,
        boolean headlightOn,
        boolean sentryEnabled,
        String faultCode,
        double mileageDeltaKm,
        double displacementWhileLockedM,
        Instant reportedAt
) {
    public TelemetryPacket {
        socPercent = Math.max(0, Math.min(100, socPercent));
        speedKmh = Math.max(0.0, speedKmh);
        batterySoh = Math.max(0.0, Math.min(100.0, batterySoh));
        mileageDeltaKm = Math.max(0.0, mileageDeltaKm);
        displacementWhileLockedM = Math.max(0.0, displacementWhileLockedM);
        reportedAt = reportedAt == null ? Instant.now() : reportedAt;
    }
}
