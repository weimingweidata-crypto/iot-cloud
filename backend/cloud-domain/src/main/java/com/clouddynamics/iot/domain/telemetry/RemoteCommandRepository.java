package com.clouddynamics.iot.domain.telemetry;

import java.util.List;
import java.util.Optional;

public interface RemoteCommandRepository {
    RemoteCommand save(RemoteCommand command);
    Optional<RemoteCommand> findByVehicleIdAndIdempotencyKey(String vehicleId, String idempotencyKey);
    List<RemoteCommand> findRecent(int limit);
    List<RemoteCommand> findByVehicleId(String vehicleId, int limit);
}
