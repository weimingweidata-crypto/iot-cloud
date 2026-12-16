package com.polardynamics.iot.infrastructure.persistence;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.polardynamics.iot.domain.alarm.*;
import com.polardynamics.iot.domain.telemetry.GeoPoint;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Repository
public class JdbcGeofenceRepository implements GeofenceRepository {
    private final JdbcTemplate jdbc;
    private final ObjectMapper objectMapper;

    public JdbcGeofenceRepository(JdbcTemplate jdbc, ObjectMapper objectMapper) {
        this.jdbc = jdbc;
        this.objectMapper = objectMapper;
    }

    @Override
    public Geofence save(Geofence f) {
        String polyJson = "[]";
        try {
            polyJson = objectMapper.writeValueAsString(f.polygonPoints());
        } catch (Exception ignored) {}
        jdbc.update("""
                INSERT INTO geofence (fence_id, name, fence_type, trigger_mode, center_lat, center_lng, radius_meters,
                    polygon_json, active_window, owner_scope_label, bound_vehicle_id, bound_rider_id, enabled, alert_count_7d, created_at, row_version)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
                ON CONFLICT (fence_id) DO UPDATE SET name = EXCLUDED.name, enabled = EXCLUDED.enabled,
                    alert_count_7d = EXCLUDED.alert_count_7d, row_version = geofence.row_version + 1
                """,
                f.fenceId(), f.name(), f.fenceType().name(), f.triggerMode().name(),
                f.center() != null ? f.center().lat() : null,
                f.center() != null ? f.center().lng() : null,
                f.radiusMeters(), polyJson, f.activeWindow(), f.ownerScopeLabel(),
                f.boundVehicleId(), f.boundRiderId(), f.enabled(), f.alertCount7d(), Timestamp.from(f.createdAt()));
        return findById(f.fenceId()).orElse(f);
    }

    @Override
    public Optional<Geofence> findById(String fenceId) {
        return jdbc.query("SELECT * FROM geofence WHERE fence_id = ?", this::mapRow, fenceId).stream().findFirst();
    }

    @Override
    public List<Geofence> findAll() {
        return jdbc.query("SELECT * FROM geofence ORDER BY created_at DESC", this::mapRow);
    }

    @Override
    public List<Geofence> findEnabledByVehicleId(String vehicleId) {
        return jdbc.query("SELECT * FROM geofence WHERE enabled = TRUE AND (bound_vehicle_id = ? OR bound_vehicle_id IS NULL)",
                this::mapRow, vehicleId);
    }

    @Override
    public List<Geofence> findByRiderId(String riderId) {
        return jdbc.query("SELECT * FROM geofence WHERE bound_rider_id = ? ORDER BY created_at DESC", this::mapRow, riderId);
    }

    @Override
    public void deleteById(String fenceId) {
        jdbc.update("DELETE FROM geofence WHERE fence_id = ?", fenceId);
    }

    private Geofence mapRow(ResultSet rs, int i) throws SQLException {
        Double clat = rs.getObject("center_lat") != null ? rs.getDouble("center_lat") : null;
        Double clng = rs.getObject("center_lng") != null ? rs.getDouble("center_lng") : null;
        GeoPoint center = (clat != null && clng != null) ? new GeoPoint(clat, clng) : null;
        List<GeoPoint> poly = List.of();
        try {
            List<Map<String, Object>> raw = objectMapper.readValue(rs.getString("polygon_json"), new TypeReference<>() {});
            poly = raw.stream().map(m -> new GeoPoint(((Number) m.get("lat")).doubleValue(), ((Number) m.get("lng")).doubleValue())).toList();
        } catch (Exception ignored) {}
        return Geofence.reconstitute(
                rs.getString("fence_id"), rs.getString("name"),
                FenceType.valueOf(rs.getString("fence_type")),
                FenceTriggerMode.valueOf(rs.getString("trigger_mode")),
                center, rs.getDouble("radius_meters"), poly,
                rs.getString("active_window"), rs.getString("owner_scope_label"),
                rs.getString("bound_vehicle_id"), rs.getString("bound_rider_id"),
                rs.getBoolean("enabled"), rs.getInt("alert_count_7d"),
                rs.getTimestamp("created_at").toInstant(), rs.getLong("row_version")
        );
    }
}
