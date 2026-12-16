package com.polardynamics.iot.infrastructure.persistence;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.polardynamics.iot.domain.telemetry.RidingTrip;
import com.polardynamics.iot.domain.telemetry.RidingTripRepository;
import com.polardynamics.iot.domain.telemetry.TrackPoint;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Repository
public class JdbcRidingTripRepository implements RidingTripRepository {
    private final JdbcTemplate jdbc;
    private final ObjectMapper objectMapper;

    public JdbcRidingTripRepository(JdbcTemplate jdbc, ObjectMapper objectMapper) {
        this.jdbc = jdbc;
        this.objectMapper = objectMapper;
    }

    @Override
    public RidingTrip save(RidingTrip t) {
        String json;
        try {
            json = objectMapper.writeValueAsString(t.points());
        } catch (Exception ex) {
            json = "[]";
        }
        jdbc.update("""
                INSERT INTO riding_trip (trip_id, vehicle_id, vehicle_sn, rider_id, title, start_label, end_label,
                    started_at, ended_at, duration_minutes, distance_km, avg_speed_kmh, max_speed_kmh,
                    start_soc, end_soc, co2_saved_kg, event_tag, points_json)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT (trip_id) DO NOTHING
                """,
                t.tripId(), t.vehicleId(), t.vehicleSn(), t.riderId(), t.title(), t.startLabel(), t.endLabel(),
                Timestamp.from(t.startedAt()), Timestamp.from(t.endedAt()), t.durationMinutes(), t.distanceKm(),
                t.avgSpeedKmh(), t.maxSpeedKmh(), t.startSoc(), t.endSoc(), t.co2SavedKg(), t.eventTag(), json);
        return t;
    }

    @Override
    public void appendTelemetryPoint(String vehicleId, TrackPoint pt) {
        jdbc.update("INSERT INTO telemetry_point (vehicle_id, lat, lng, speed_kmh, soc_percent, recorded_at) VALUES (?, ?, ?, ?, ?, ?)",
                vehicleId, pt.lat(), pt.lng(), pt.speedKmh(), pt.socPercent(), Timestamp.from(pt.recordedAt()));
    }

    @Override
    public Optional<RidingTrip> findById(String tripId) {
        return jdbc.query("SELECT * FROM riding_trip WHERE trip_id = ?", this::mapRow, tripId).stream().findFirst();
    }

    @Override
    public List<RidingTrip> findByVehicleSnAndDate(String vehicleSn, LocalDate date) {
        if (vehicleSn == null || vehicleSn.isBlank()) {
            return jdbc.query("SELECT * FROM riding_trip ORDER BY started_at DESC LIMIT 30", this::mapRow);
        }
        if (date == null) {
            return jdbc.query("SELECT * FROM riding_trip WHERE vehicle_sn = ? ORDER BY started_at DESC LIMIT 30",
                    this::mapRow, vehicleSn.trim().toUpperCase());
        }
        Instant start = date.atStartOfDay(ZoneId.systemDefault()).toInstant();
        Instant end = date.plusDays(1).atStartOfDay(ZoneId.systemDefault()).toInstant();
        return jdbc.query("SELECT * FROM riding_trip WHERE vehicle_sn = ? AND started_at >= ? AND started_at < ? ORDER BY started_at DESC",
                this::mapRow, vehicleSn.trim().toUpperCase(), Timestamp.from(start), Timestamp.from(end));
    }

    @Override
    public List<RidingTrip> findRecentByVehicleId(String vehicleId, int limit) {
        return jdbc.query("SELECT * FROM riding_trip WHERE vehicle_id = ? ORDER BY started_at DESC LIMIT ?",
                this::mapRow, vehicleId, limit);
    }

    private RidingTrip mapRow(ResultSet rs, int i) throws SQLException {
        List<TrackPoint> pts = List.of();
        try {
            List<Map<String, Object>> raw = objectMapper.readValue(rs.getString("points_json"), new TypeReference<>() {});
            pts = raw.stream().map(m -> new TrackPoint(
                    ((Number) m.get("lat")).doubleValue(),
                    ((Number) m.get("lng")).doubleValue(),
                    m.get("speedKmh") != null ? ((Number) m.get("speedKmh")).doubleValue() : 15.0,
                    m.get("socPercent") != null ? ((Number) m.get("socPercent")).intValue() : 80,
                    Instant.now()
            )).toList();
        } catch (Exception ignored) {}
        return new RidingTrip(
                rs.getString("trip_id"), rs.getString("vehicle_id"), rs.getString("vehicle_sn"),
                rs.getString("rider_id"), rs.getString("title"), rs.getString("start_label"),
                rs.getString("end_label"), rs.getTimestamp("started_at").toInstant(),
                rs.getTimestamp("ended_at").toInstant(), rs.getInt("duration_minutes"),
                rs.getDouble("distance_km"), rs.getDouble("avg_speed_kmh"), rs.getDouble("max_speed_kmh"),
                rs.getInt("start_soc"), rs.getInt("end_soc"), rs.getDouble("co2_saved_kg"),
                rs.getString("event_tag"), pts
        );
    }
}
