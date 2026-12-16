package com.polardynamics.iot.infrastructure.persistence;

import com.polardynamics.iot.domain.alarm.VehicleSecuritySetting;
import com.polardynamics.iot.domain.alarm.VehicleSecuritySettingRepository;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public class JdbcVehicleSecuritySettingRepository implements VehicleSecuritySettingRepository {
    private final JdbcTemplate jdbc;

    public JdbcVehicleSecuritySettingRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public VehicleSecuritySetting save(VehicleSecuritySetting s) {
        jdbc.update("""
                INSERT INTO vehicle_security_setting (vehicle_id, sentry_enabled, vibration_alert_enabled,
                    night_boost_enabled, tow_mode_enabled, charge_protect_enabled, sensitivity_level, emergency_contact_phone)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT (vehicle_id) DO UPDATE SET sentry_enabled = EXCLUDED.sentry_enabled,
                    vibration_alert_enabled = EXCLUDED.vibration_alert_enabled,
                    night_boost_enabled = EXCLUDED.night_boost_enabled,
                    tow_mode_enabled = EXCLUDED.tow_mode_enabled,
                    charge_protect_enabled = EXCLUDED.charge_protect_enabled,
                    sensitivity_level = EXCLUDED.sensitivity_level,
                    emergency_contact_phone = EXCLUDED.emergency_contact_phone
                """, s.vehicleId(), s.sentryEnabled(), s.vibrationAlertEnabled(), s.nightBoostEnabled(),
                s.towModeEnabled(), s.chargeProtectEnabled(), s.sensitivityLevel(), s.emergencyContactPhone());
        return s;
    }

    @Override
    public Optional<VehicleSecuritySetting> findByVehicleId(String vehicleId) {
        return jdbc.query("SELECT * FROM vehicle_security_setting WHERE vehicle_id = ?", (rs, i) ->
                new VehicleSecuritySetting(
                        rs.getString("vehicle_id"), rs.getBoolean("sentry_enabled"),
                        rs.getBoolean("vibration_alert_enabled"), rs.getBoolean("night_boost_enabled"),
                        rs.getBoolean("tow_mode_enabled"), rs.getBoolean("charge_protect_enabled"),
                        rs.getInt("sensitivity_level"), rs.getString("emergency_contact_phone")
                ), vehicleId).stream().findFirst();
    }
}
