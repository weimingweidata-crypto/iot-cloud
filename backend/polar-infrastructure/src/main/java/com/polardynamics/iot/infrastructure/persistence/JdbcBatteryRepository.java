package com.polardynamics.iot.infrastructure.persistence;

import com.polardynamics.iot.domain.battery.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.Timestamp;
import java.util.List;
import java.util.Optional;

@Repository
public class JdbcBatteryRepository implements BatteryRepository {
    private final JdbcTemplate jdbc;

    public JdbcBatteryRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public BatteryAsset saveBattery(BatteryAsset b) {
        jdbc.update("""
                INSERT INTO battery_asset (battery_id, battery_sn, spec, bound_target, soh_percent, cycle_count,
                    full_charge_count, latest_temp_c, status, updated_at, row_version)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
                ON CONFLICT (battery_id) DO UPDATE SET bound_target = EXCLUDED.bound_target,
                    soh_percent = EXCLUDED.soh_percent, cycle_count = EXCLUDED.cycle_count,
                    latest_temp_c = EXCLUDED.latest_temp_c, status = EXCLUDED.status,
                    updated_at = EXCLUDED.updated_at, row_version = battery_asset.row_version + 1
                """, b.batteryId(), b.batterySn(), b.spec(), b.boundTarget(), b.sohPercent(),
                b.cycleCount(), b.fullChargeCount(), b.latestTempC(), b.status().name(), Timestamp.from(b.updatedAt()));
        return findBatteryBySn(b.batterySn()).orElse(b);
    }

    @Override
    public Optional<BatteryAsset> findBatteryBySn(String sn) {
        return jdbc.query("SELECT * FROM battery_asset WHERE battery_sn = ?", (rs, i) -> BatteryAsset.reconstitute(
                rs.getString("battery_id"), rs.getString("battery_sn"), rs.getString("spec"),
                rs.getString("bound_target"), rs.getDouble("soh_percent"), rs.getInt("cycle_count"),
                rs.getInt("full_charge_count"), rs.getDouble("latest_temp_c"),
                BatteryStatus.valueOf(rs.getString("status")), rs.getTimestamp("updated_at").toInstant(),
                rs.getLong("row_version")), sn).stream().findFirst();
    }

    @Override
    public List<BatteryAsset> findAllBatteries() {
        return jdbc.query("SELECT * FROM battery_asset ORDER BY updated_at DESC", (rs, i) -> BatteryAsset.reconstitute(
                rs.getString("battery_id"), rs.getString("battery_sn"), rs.getString("spec"),
                rs.getString("bound_target"), rs.getDouble("soh_percent"), rs.getInt("cycle_count"),
                rs.getInt("full_charge_count"), rs.getDouble("latest_temp_c"),
                BatteryStatus.valueOf(rs.getString("status")), rs.getTimestamp("updated_at").toInstant(),
                rs.getLong("row_version")));
    }

    @Override
    public SwapCabinet saveCabinet(SwapCabinet c) {
        jdbc.update("""
                UPDATE swap_cabinet SET empty_slots = ?, full_slots = ?, today_swap_count = ?,
                    status = ?, row_version = row_version + 1
                WHERE cabinet_id = ?
                """, c.emptySlots(), c.fullSlots(), c.todaySwapCount(), c.status().name(), c.cabinetId());
        return findCabinetByCode(c.cabinetCode()).orElse(c);
    }

    @Override
    public Optional<SwapCabinet> findCabinetByCode(String code) {
        return jdbc.query("SELECT * FROM swap_cabinet WHERE cabinet_code = ?", (rs, i) -> SwapCabinet.reconstitute(
                rs.getString("cabinet_id"), rs.getString("cabinet_code"), rs.getString("site_name"),
                rs.getString("city"), rs.getDouble("lat"), rs.getDouble("lng"),
                rs.getInt("total_slots"), rs.getInt("empty_slots"), rs.getInt("full_slots"),
                rs.getInt("today_swap_count"), SwapCabinet.Status.valueOf(rs.getString("status")),
                rs.getString("operator_name"), rs.getLong("row_version")), code).stream().findFirst();
    }

    @Override
    public List<SwapCabinet> findAllCabinets() {
        return jdbc.query("SELECT * FROM swap_cabinet ORDER BY today_swap_count DESC", (rs, i) -> SwapCabinet.reconstitute(
                rs.getString("cabinet_id"), rs.getString("cabinet_code"), rs.getString("site_name"),
                rs.getString("city"), rs.getDouble("lat"), rs.getDouble("lng"),
                rs.getInt("total_slots"), rs.getInt("empty_slots"), rs.getInt("full_slots"),
                rs.getInt("today_swap_count"), SwapCabinet.Status.valueOf(rs.getString("status")),
                rs.getString("operator_name"), rs.getLong("row_version")));
    }

    @Override
    public SwapOrder saveSwapOrder(SwapOrder o) {
        jdbc.update("""
                INSERT INTO swap_order (order_id, order_no, rider_id, rider_name_masked, vehicle_sn, cabinet_code,
                    in_battery_sn, out_battery_sn, soc_delta_percent, fee_display, status, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, o.orderId(), o.orderNo(), o.riderId(), o.riderNameMasked(), o.vehicleSn(), o.cabinetCode(),
                o.inBatterySn(), o.outBatterySn(), o.socDeltaPercent(), o.feeDisplay(), o.status(), Timestamp.from(o.createdAt()));
        return o;
    }

    @Override
    public List<SwapOrder> findRecentSwapOrders(int limit) {
        return jdbc.query("SELECT * FROM swap_order ORDER BY created_at DESC LIMIT ?", (rs, i) -> new SwapOrder(
                rs.getString("order_id"), rs.getString("order_no"), rs.getString("rider_id"),
                rs.getString("rider_name_masked"), rs.getString("vehicle_sn"), rs.getString("cabinet_code"),
                rs.getString("in_battery_sn"), rs.getString("out_battery_sn"), rs.getInt("soc_delta_percent"),
                rs.getString("fee_display"), rs.getString("status"), rs.getTimestamp("created_at").toInstant()
        ), limit);
    }
}
