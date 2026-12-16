package com.polardynamics.iot.infrastructure.persistence;

import com.polardynamics.iot.domain.alarm.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.util.List;
import java.util.Optional;

@Repository
public class JdbcVehicleAlarmRepository implements VehicleAlarmRepository {
    private final JdbcTemplate jdbc;

    public JdbcVehicleAlarmRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public VehicleAlarm save(VehicleAlarm a) {
        jdbc.update("""
                INSERT INTO vehicle_alarm (alarm_id, alarm_no, vehicle_id, vehicle_sn, rider_id, alarm_type,
                    severity, detail, location_label, status, handler_name, linked_ticket_no, resolution_note,
                    rider_read, occurred_at, resolved_at, row_version)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
                ON CONFLICT (alarm_id) DO UPDATE SET status = EXCLUDED.status, handler_name = EXCLUDED.handler_name,
                    linked_ticket_no = EXCLUDED.linked_ticket_no, resolution_note = EXCLUDED.resolution_note,
                    rider_read = EXCLUDED.rider_read, resolved_at = EXCLUDED.resolved_at,
                    row_version = vehicle_alarm.row_version + 1
                """,
                a.alarmId(), a.alarmNo(), a.vehicleId(), a.vehicleSn(), a.riderId(), a.alarmType().name(),
                a.severity().name(), a.detail(), a.locationLabel(), a.status().name(), a.handlerName(),
                a.linkedTicketNo(), a.resolutionNote(), a.riderRead(), Timestamp.from(a.occurredAt()),
                a.resolvedAt() != null ? Timestamp.from(a.resolvedAt()) : null);
        return findById(a.alarmId()).orElse(a);
    }

    @Override
    public Optional<VehicleAlarm> findById(String alarmId) {
        return jdbc.query("SELECT * FROM vehicle_alarm WHERE alarm_id = ?", this::mapRow, alarmId).stream().findFirst();
    }

    @Override
    public List<VehicleAlarm> findAll(AlarmStatus statusFilter) {
        if (statusFilter == null) {
            return jdbc.query("SELECT * FROM vehicle_alarm ORDER BY occurred_at DESC LIMIT 100", this::mapRow);
        }
        return jdbc.query("SELECT * FROM vehicle_alarm WHERE status = ? ORDER BY occurred_at DESC LIMIT 100",
                this::mapRow, statusFilter.name());
    }

    @Override
    public List<VehicleAlarm> findByRiderId(String riderId) {
        return jdbc.query("SELECT * FROM vehicle_alarm WHERE rider_id = ? ORDER BY occurred_at DESC LIMIT 50",
                this::mapRow, riderId);
    }

    @Override
    public void markAllReadForRider(String riderId) {
        jdbc.update("UPDATE vehicle_alarm SET rider_read = TRUE WHERE rider_id = ?", riderId);
    }

    private VehicleAlarm mapRow(ResultSet rs, int i) throws SQLException {
        return VehicleAlarm.reconstitute(
                rs.getString("alarm_id"), rs.getString("alarm_no"), rs.getString("vehicle_id"),
                rs.getString("vehicle_sn"), rs.getString("rider_id"),
                AlarmType.valueOf(rs.getString("alarm_type")),
                AlarmSeverity.valueOf(rs.getString("severity")),
                rs.getString("detail"), rs.getString("location_label"),
                AlarmStatus.valueOf(rs.getString("status")),
                rs.getString("handler_name"), rs.getString("linked_ticket_no"), rs.getString("resolution_note"),
                rs.getBoolean("rider_read"), rs.getTimestamp("occurred_at").toInstant(),
                rs.getTimestamp("resolved_at") != null ? rs.getTimestamp("resolved_at").toInstant() : null,
                rs.getLong("row_version")
        );
    }
}
