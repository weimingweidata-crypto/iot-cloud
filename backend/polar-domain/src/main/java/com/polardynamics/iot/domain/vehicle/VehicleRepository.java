package com.polardynamics.iot.domain.vehicle;

import java.util.List;
import java.util.Optional;

public interface VehicleRepository {
    Vehicle save(Vehicle vehicle);
    Optional<Vehicle> findById(String vehicleId);
    Optional<Vehicle> findBySn(String sn);
    boolean existsBySnOrVin(String sn, String vin);
    List<Vehicle> findByOwnerRiderId(String riderId);
    int countByOwnerRiderId(String riderId);
    List<Vehicle> findAll();
}
