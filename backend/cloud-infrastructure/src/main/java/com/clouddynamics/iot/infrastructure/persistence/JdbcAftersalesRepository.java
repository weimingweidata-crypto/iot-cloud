package com.clouddynamics.iot.infrastructure.persistence;

import com.clouddynamics.iot.domain.aftersales.AftersalesRepository;
import com.clouddynamics.iot.domain.aftersales.ServiceTicket;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.util.List;
import java.util.Optional;

@Repository
public class JdbcAftersalesRepository implements AftersalesRepository {
    private final JdbcTemplate jdbc;

    public JdbcAftersalesRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public ServiceTicket saveTicket(ServiceTicket t) {
        jdbc.update("""
                INSERT INTO service_ticket (ticket_id, ticket_no, type, vehicle_id, vehicle_sn, rider_id, description,
                    store_id, store_name, engineer_name, linked_alarm_no, status, diagnosis_note, rating,
                    sla_deadline, created_at, closed_at, row_version)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
                ON CONFLICT (ticket_id) DO UPDATE SET store_id = EXCLUDED.store_id, store_name = EXCLUDED.store_name,
                    engineer_name = EXCLUDED.engineer_name, status = EXCLUDED.status,
                    diagnosis_note = EXCLUDED.diagnosis_note, rating = EXCLUDED.rating, closed_at = EXCLUDED.closed_at,
                    row_version = service_ticket.row_version + 1
                """, t.ticketId(), t.ticketNo(), t.type().name(), t.vehicleId(), t.vehicleSn(), t.riderId(),
                t.description(), t.storeId(), t.storeName(), t.engineerName(), t.linkedAlarmNo(), t.status().name(),
                t.diagnosisNote(), t.rating(), Timestamp.from(t.slaDeadline()), Timestamp.from(t.createdAt()),
                t.closedAt() != null ? Timestamp.from(t.closedAt()) : null);
        return findTicketById(t.ticketId()).orElse(t);
    }

    @Override
    public Optional<ServiceTicket> findTicketById(String ticketId) {
        return jdbc.query("SELECT * FROM service_ticket WHERE ticket_id = ?", this::mapTicket, ticketId).stream().findFirst();
    }

    @Override
    public List<ServiceTicket> findAllTickets() {
        return jdbc.query("SELECT * FROM service_ticket ORDER BY created_at DESC", this::mapTicket);
    }

    @Override
    public List<ServiceTicket> findTicketsByRiderId(String riderId) {
        return jdbc.query("SELECT * FROM service_ticket WHERE rider_id = ? ORDER BY created_at DESC", this::mapTicket, riderId);
    }

    @Override
    public List<DealerOrg> findAllDealerOrgs() {
        return jdbc.query("SELECT * FROM sys_org ORDER BY org_id", (rs, i) -> new DealerOrg(
                rs.getString("org_id"), rs.getString("parent_org_id"), rs.getString("name"),
                rs.getString("level"), rs.getString("region")));
    }

    @Override
    public List<ServiceStore> findAllStores() {
        return jdbc.query("SELECT * FROM service_store ORDER BY store_code", this::mapStore);
    }

    @Override
    public Optional<ServiceStore> findStoreById(String storeId) {
        return jdbc.query("SELECT * FROM service_store WHERE store_id = ?", this::mapStore, storeId).stream().findFirst();
    }

    private ServiceTicket mapTicket(ResultSet rs, int i) throws SQLException {
        Integer rating = rs.getObject("rating") != null ? rs.getInt("rating") : null;
        return ServiceTicket.reconstitute(
                rs.getString("ticket_id"), rs.getString("ticket_no"),
                ServiceTicket.Type.valueOf(rs.getString("type")),
                rs.getString("vehicle_id"), rs.getString("vehicle_sn"), rs.getString("rider_id"),
                rs.getString("description"), rs.getString("store_id"), rs.getString("store_name"),
                rs.getString("engineer_name"), rs.getString("linked_alarm_no"),
                ServiceTicket.Status.valueOf(rs.getString("status")),
                rs.getString("diagnosis_note"), rating,
                rs.getTimestamp("sla_deadline").toInstant(), rs.getTimestamp("created_at").toInstant(),
                rs.getTimestamp("closed_at") != null ? rs.getTimestamp("closed_at").toInstant() : null,
                rs.getLong("row_version")
        );
    }

    private ServiceStore mapStore(ResultSet rs, int i) throws SQLException {
        return new ServiceStore(
                rs.getString("store_id"), rs.getString("store_code"), rs.getString("org_id"),
                rs.getString("name"), rs.getString("level"), rs.getString("auth_scope"),
                rs.getString("address"), rs.getDouble("lat"), rs.getDouble("lng"),
                rs.getInt("stock_count"), rs.getInt("monthly_activations"),
                rs.getDouble("service_score"), rs.getString("status")
        );
    }
}
