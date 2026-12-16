package com.clouddynamics.iot.infrastructure.persistence;

import com.clouddynamics.iot.domain.telemetry.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.util.List;
import java.util.Optional;

@Repository
public class JdbcRemoteCommandRepository implements RemoteCommandRepository {
    private final JdbcTemplate jdbc;

    public JdbcRemoteCommandRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public RemoteCommand save(RemoteCommand c) {
        jdbc.update("""
                INSERT INTO remote_command (command_id, vehicle_id, vehicle_sn, command_type, risk_level,
                    idempotency_key, issuer_id, issuer_name, approval_code, status, ack_message, created_at, ack_at, row_version)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
                ON CONFLICT (command_id) DO UPDATE SET status = EXCLUDED.status, ack_message = EXCLUDED.ack_message,
                    ack_at = EXCLUDED.ack_at, row_version = remote_command.row_version + 1
                """,
                c.commandId(), c.vehicleId(), c.vehicleSn(), c.commandType().name(), c.riskLevel().name(),
                c.idempotencyKey(), c.issuerId(), c.issuerName(), c.approvalCode(), c.status().name(),
                c.ackMessage(), Timestamp.from(c.createdAt()),
                c.ackAt() != null ? Timestamp.from(c.ackAt()) : null);
        return c;
    }

    @Override
    public Optional<RemoteCommand> findByVehicleIdAndIdempotencyKey(String vehicleId, String idempotencyKey) {
        return jdbc.query("SELECT * FROM remote_command WHERE vehicle_id = ? AND idempotency_key = ?",
                this::mapRow, vehicleId, idempotencyKey).stream().findFirst();
    }

    @Override
    public List<RemoteCommand> findRecent(int limit) {
        return jdbc.query("SELECT * FROM remote_command ORDER BY created_at DESC LIMIT ?", this::mapRow, limit);
    }

    @Override
    public List<RemoteCommand> findByVehicleId(String vehicleId, int limit) {
        return jdbc.query("SELECT * FROM remote_command WHERE vehicle_id = ? ORDER BY created_at DESC LIMIT ?",
                this::mapRow, vehicleId, limit);
    }

    private RemoteCommand mapRow(ResultSet rs, int i) throws SQLException {
        return RemoteCommand.reconstitute(
                rs.getString("command_id"), rs.getString("vehicle_id"), rs.getString("vehicle_sn"),
                CommandType.valueOf(rs.getString("command_type")),
                CommandRiskLevel.valueOf(rs.getString("risk_level")),
                rs.getString("idempotency_key"), rs.getString("issuer_id"), rs.getString("issuer_name"),
                rs.getString("approval_code"), CommandStatus.valueOf(rs.getString("status")),
                rs.getString("ack_message"), rs.getTimestamp("created_at").toInstant(),
                rs.getTimestamp("ack_at") != null ? rs.getTimestamp("ack_at").toInstant() : null,
                rs.getLong("row_version")
        );
    }
}
