package com.clouddynamics.iot.domain.alarm;

import java.util.List;
import java.util.Optional;

public interface GeofenceRepository {
    Geofence save(Geofence fence);
    Optional<Geofence> findById(String fenceId);
    List<Geofence> findAll();
    List<Geofence> findEnabledByVehicleId(String vehicleId);
    List<Geofence> findByRiderId(String riderId);
    void deleteById(String fenceId);
}
