package com.clouddynamics.iot.domain.telemetry;

import com.clouddynamics.iot.common.error.DomainException;
import com.clouddynamics.iot.common.error.ErrorCode;

public record GeoPoint(double lat, double lng) {
    public GeoPoint {
        if (lat < -90.0 || lat > 90.0 || lng < -180.0 || lng > 180.0) {
            throw new DomainException(ErrorCode.COMMON_BAD_REQUEST, "Invalid geo coordinates: " + lat + "," + lng);
        }
    }

    public double distanceMetersTo(GeoPoint other) {
        double earthRadiusMeters = 6371000.0;
        double dLat = Math.toRadians(other.lat - this.lat);
        double dLng = Math.toRadians(other.lng - this.lng);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(this.lat)) * Math.cos(Math.toRadians(other.lat))
                * Math.sin(dLng / 2) * Math.sin(dLng / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return earthRadiusMeters * c;
    }
}
