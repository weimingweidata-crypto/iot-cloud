package com.clouddynamics.iot.domain.alarm;

import java.util.List;
import java.util.Optional;

public interface VehicleAlarmRepository {
    VehicleAlarm save(VehicleAlarm alarm);
    Optional<VehicleAlarm> findById(String alarmId);
    List<VehicleAlarm> findAll(AlarmStatus statusFilter);
    List<VehicleAlarm> findByRiderId(String riderId);
    void markAllReadForRider(String riderId);
}
