package com.clouddynamics.iot.infrastructure.persistence;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.clouddynamics.iot.common.error.DomainException;
import com.clouddynamics.iot.common.error.ErrorCode;
import com.clouddynamics.iot.domain.telemetry.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.*;

@Repository
public class JdbcVehicleShadowRepository implements VehicleShadowRepository {
    private static final Logger log = LoggerFactory.getLogger(JdbcVehicleShadowRepository.class);
    private final JdbcTemplate jdbc;
    private final StringRedisTemplate redis;

    public JdbcVehicleShadowRepository(JdbcTemplate jdbc, StringRedisTemplate redis) {
        this.jdbc = jdbc;
        this.redis = redis;
    }

    @Override
    public VehicleShadow save(VehicleShadow s) {
        Integer exists = jdbc.queryForObject("SELECT COUNT(*) FROM vehicle_shadow WHERE vehicle_id = ?", Integer.class, s.vehicleId());
        if (exists != null && exists > 0) {
            int updated = jdbc.update("""
                    UPDATE vehicle_shadow SET lat = ?, lng = ?, location_label = ?, soc_percent = ?,
                        estimated_range_km = ?, speed_kmh = ?, battery_temp_c = ?, motion_status = ?,
                        lock_status = ?, power_cut = ?, headlight_on = ?, sentry_enabled = ?,
                        active_fault_code = ?, last_heartbeat_at = ?, row_version = row_version + 1
                    WHERE vehicle_id = ? AND row_version = ?
                    """,
                    s.location().lat(), s.location().lng(), s.locationLabel(), s.socPercent(),
                    s.estimatedRangeKm(), s.speedKmh(), s.batteryTempC(), s.motionStatus().name(),
                    s.lockStatus().name(), s.powerCut(), s.headlightOn(), s.sentryEnabled(),
                    s.activeFaultCode(), Timestamp.from(s.lastHeartbeatAt()), s.vehicleId(), s.rowVersion());
            if (updated == 0) {
                throw new DomainException(ErrorCode.COMMON_CONCURRENT_CONFLICT, "车况影子并发冲突，请重试");
            }
        } else {
            jdbc.update("""
                    INSERT INTO vehicle_shadow (vehicle_id, vehicle_sn, lat, lng, location_label, soc_percent,
                        estimated_range_km, speed_kmh, battery_temp_c, motion_status, lock_status, power_cut,
                        headlight_on, sentry_enabled, active_fault_code, last_heartbeat_at, row_version)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
                    """,
                    s.vehicleId(), s.vehicleSn(), s.location().lat(), s.location().lng(), s.locationLabel(),
                    s.socPercent(), s.estimatedRangeKm(), s.speedKmh(), s.batteryTempC(), s.motionStatus().name(),
                    s.lockStatus().name(), s.powerCut(), s.headlightOn(), s.sentryEnabled(),
                    s.activeFaultCode(), Timestamp.from(s.lastHeartbeatAt()));
        }
        try {
            redis.opsForValue().set("cloud:shadow:" + s.vehicleId(),
                    s.socPercent() + ":" + s.lockStatus().name() + ":" + s.lastHeartbeatAt().toEpochMilli(),
                    Duration.ofMinutes(15));
        } catch (Exception ex) {
            log.debug("Redis shadow cache skipped: {}", ex.getMessage());
        }
        return findByVehicleId(s.vehicleId()).orElse(s);
    }

    @Override
    public Optional<VehicleShadow> findByVehicleId(String vehicleId) {
        return jdbc.query("SELECT * FROM vehicle_shadow WHERE vehicle_id = ?", this::mapRow, vehicleId).stream().findFirst();
    }

    @Override
    public Optional<VehicleShadow> findByVehicleSn(String vehicleSn) {
        return jdbc.query("SELECT * FROM vehicle_shadow WHERE vehicle_sn = ?", this::mapRow, vehicleSn).stream().findFirst();
    }

    @Override
    public List<VehicleShadow> findAll() {
        return jdbc.query("SELECT * FROM vehicle_shadow ORDER BY last_heartbeat_at DESC", this::mapRow);
    }

    private VehicleShadow mapRow(ResultSet rs, int i) throws SQLException {
        return VehicleShadow.reconstitute(
                rs.getString("vehicle_id"), rs.getString("vehicle_sn"),
                new GeoPoint(rs.getDouble("lat"), rs.getDouble("lng")),
                rs.getString("location_label"), rs.getInt("soc_percent"), rs.getInt("estimated_range_km"),
                rs.getDouble("speed_kmh"), rs.getDouble("battery_temp_c"),
                MotionStatus.valueOf(rs.getString("motion_status")),
                LockStatus.valueOf(rs.getString("lock_status")),
                rs.getBoolean("power_cut"), rs.getBoolean("headlight_on"), rs.getBoolean("sentry_enabled"),
                rs.getString("active_fault_code"), rs.getTimestamp("last_heartbeat_at").toInstant(),
                rs.getLong("row_version")
        );
    }
}
