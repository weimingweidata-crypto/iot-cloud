package com.clouddynamics.iot.domain.telemetry;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface RidingTripRepository {
    RidingTrip save(RidingTrip trip);
    void appendTelemetryPoint(String vehicleId, TrackPoint point);
    Optional<RidingTrip> findById(String tripId);
    List<RidingTrip> findByVehicleSnAndDate(String vehicleSn, LocalDate date);
    List<RidingTrip> findRecentByVehicleId(String vehicleId, int limit);
}
