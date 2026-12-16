package com.polardynamics.iot.infrastructure.persistence;

import com.polardynamics.iot.common.error.DomainException;
import com.polardynamics.iot.common.error.ErrorCode;
import com.polardynamics.iot.domain.vehicle.HardwareProfile;
import com.polardynamics.iot.domain.vehicle.LifecycleStatus;
import com.polardynamics.iot.domain.vehicle.Vehicle;
import com.polardynamics.iot.domain.vehicle.VehicleRepository;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.Date;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.util.List;
import java.util.Optional;

@Repository
public class JdbcVehicleRepository implements VehicleRepository {
    private final JdbcTemplate jdbc;

    public JdbcVehicleRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public Vehicle save(Vehicle v) {
        Integer exists = jdbc.queryForObject("SELECT COUNT(*) FROM vehicle WHERE vehicle_id = ?", Integer.class, v.vehicleId());
        if (exists != null && exists > 0) {
            int updated = jdbc.update("""
                    UPDATE vehicle SET plate_no = ?, battery_sn = ?, org_id = ?, store_id = ?, owner_rider_id = ?,
                        activated_date = ?, warranty_expire_date = ?, total_mileage_km = ?, total_ride_count = ?,
                        lifecycle_status = ?, tbox_version = ?, controller_version = ?, dashboard_version = ?,
                        bms_version = ?, row_version = row_version + 1, updated_at = ?
                    WHERE vehicle_id = ? AND row_version = ?
                    """,
                    v.plateNo(), v.batterySn(), v.orgId(), v.storeId(), v.ownerRiderId(),
                    v.activatedDate() != null ? Date.valueOf(v.activatedDate()) : null,
                    v.warrantyExpireDate() != null ? Date.valueOf(v.warrantyExpireDate()) : null,
                    v.totalMileageKm(), v.totalRideCount(), v.lifecycleStatus().name(),
                    v.hardwareProfile().tboxVersion(), v.hardwareProfile().controllerVersion(),
                    v.hardwareProfile().dashboardVersion(), v.hardwareProfile().bmsVersion(),
                    Timestamp.from(v.updatedAt()), v.vehicleId(), v.rowVersion());
            if (updated == 0) {
                throw new DomainException(ErrorCode.COMMON_CONCURRENT_CONFLICT, "车辆档案已被并发修改，请刷新重试");
            }
        } else {
            jdbc.update("""
                    INSERT INTO vehicle (vehicle_id, sn, vin, model_code, model_name, color, factory_batch, manufactured_date,
                        plate_no, battery_sn, org_id, store_id, owner_rider_id, activated_date, warranty_expire_date,
                        total_mileage_km, total_ride_count, lifecycle_status, tbox_model, tbox_imei, tbox_version,
                        controller_version, dashboard_version, bms_version, row_version, created_at, updated_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
                    """,
                    v.vehicleId(), v.sn(), v.vin(), v.modelCode(), v.modelName(), v.color(), v.factoryBatch(),
                    Date.valueOf(v.manufacturedDate()), v.plateNo(), v.batterySn(), v.orgId(), v.storeId(),
                    v.ownerRiderId(),
                    v.activatedDate() != null ? Date.valueOf(v.activatedDate()) : null,
                    v.warrantyExpireDate() != null ? Date.valueOf(v.warrantyExpireDate()) : null,
                    v.totalMileageKm(), v.totalRideCount(), v.lifecycleStatus().name(),
                    v.hardwareProfile().tboxModel(), v.hardwareProfile().tboxImei(),
                    v.hardwareProfile().tboxVersion(), v.hardwareProfile().controllerVersion(),
                    v.hardwareProfile().dashboardVersion(), v.hardwareProfile().bmsVersion(),
                    Timestamp.from(v.createdAt()), Timestamp.from(v.updatedAt()));
        }
        return findById(v.vehicleId()).orElse(v);
    }

    @Override
    public Optional<Vehicle> findById(String vehicleId) {
        return jdbc.query("SELECT * FROM vehicle WHERE vehicle_id = ?", this::mapRow, vehicleId).stream().findFirst();
    }

    @Override
    public Optional<Vehicle> findBySn(String sn) {
        return jdbc.query("SELECT * FROM vehicle WHERE sn = ?", this::mapRow, sn).stream().findFirst();
    }

    @Override
    public boolean existsBySnOrVin(String sn, String vin) {
        Integer cnt = jdbc.queryForObject("SELECT COUNT(*) FROM vehicle WHERE sn = ? OR vin = ?", Integer.class, sn, vin);
        return cnt != null && cnt > 0;
    }

    @Override
    public List<Vehicle> findByOwnerRiderId(String riderId) {
        return jdbc.query("SELECT * FROM vehicle WHERE owner_rider_id = ? ORDER BY updated_at DESC", this::mapRow, riderId);
    }

    @Override
    public int countByOwnerRiderId(String riderId) {
        Integer cnt = jdbc.queryForObject("SELECT COUNT(*) FROM vehicle WHERE owner_rider_id = ?", Integer.class, riderId);
        return cnt == null ? 0 : cnt;
    }

    @Override
    public List<Vehicle> findAll() {
        return jdbc.query("SELECT * FROM vehicle ORDER BY created_at DESC", this::mapRow);
    }

    private Vehicle mapRow(ResultSet rs, int rowNum) throws SQLException {
        return Vehicle.reconstitute(
                rs.getString("vehicle_id"), rs.getString("sn"), rs.getString("vin"),
                rs.getString("model_code"), rs.getString("model_name"), rs.getString("color"),
                rs.getString("factory_batch"), rs.getDate("manufactured_date").toLocalDate(),
                rs.getString("plate_no"), rs.getString("battery_sn"), rs.getString("org_id"),
                rs.getString("store_id"), rs.getString("owner_rider_id"),
                rs.getDate("activated_date") != null ? rs.getDate("activated_date").toLocalDate() : null,
                rs.getDate("warranty_expire_date") != null ? rs.getDate("warranty_expire_date").toLocalDate() : null,
                rs.getDouble("total_mileage_km"), rs.getInt("total_ride_count"),
                LifecycleStatus.valueOf(rs.getString("lifecycle_status")),
                new HardwareProfile(rs.getString("tbox_model"), rs.getString("tbox_imei"),
                        rs.getString("tbox_version"), rs.getString("controller_version"),
                        rs.getString("dashboard_version"), rs.getString("bms_version")),
                rs.getLong("row_version"),
                rs.getTimestamp("created_at").toInstant(), rs.getTimestamp("updated_at").toInstant()
        );
    }
}
