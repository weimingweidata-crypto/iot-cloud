package com.clouddynamics.iot.infrastructure.persistence;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.clouddynamics.iot.common.domain.DomainEvent;
import com.clouddynamics.iot.domain.iam.IamRepository;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Repository
public class JdbcIamRepository implements IamRepository {
    private final JdbcTemplate jdbc;
    private final ObjectMapper objectMapper;

    public JdbcIamRepository(JdbcTemplate jdbc, ObjectMapper objectMapper) {
        this.jdbc = jdbc;
        this.objectMapper = objectMapper;
    }

    @Override
    public Optional<AdminAccount> findAdminByUsername(String username) {
        String sql = """
                SELECT u.user_id, u.username, u.password_hash, u.display_name, u.role_code,
                       r.role_name, u.org_id, o.name AS org_name, u.store_id, r.data_scope,
                       u.mfa_enabled, u.active, u.last_login_at
                FROM sys_user u
                JOIN sys_role r ON u.role_code = r.role_code
                JOIN sys_org o ON u.org_id = o.org_id
                WHERE u.username = ?
                """;
        List<AdminAccount> list = jdbc.query(sql, (rs, i) -> new AdminAccount(
                rs.getString("user_id"), rs.getString("username"), rs.getString("password_hash"),
                rs.getString("display_name"), rs.getString("role_code"), rs.getString("role_name"),
                rs.getString("org_id"), rs.getString("org_name"), rs.getString("store_id"),
                DataScopeType.valueOf(rs.getString("data_scope")),
                rs.getBoolean("mfa_enabled"), rs.getBoolean("active"),
                rs.getTimestamp("last_login_at") != null ? rs.getTimestamp("last_login_at").toInstant() : null
        ), username);
        return list.stream().findFirst();
    }

    @Override
    public List<AdminAccount> findAllAdmins() {
        String sql = """
                SELECT u.user_id, u.username, u.password_hash, u.display_name, u.role_code,
                       r.role_name, u.org_id, o.name AS org_name, u.store_id, r.data_scope,
                       u.mfa_enabled, u.active, u.last_login_at
                FROM sys_user u
                JOIN sys_role r ON u.role_code = r.role_code
                JOIN sys_org o ON u.org_id = o.org_id
                ORDER BY u.user_id
                """;
        return jdbc.query(sql, (rs, i) -> new AdminAccount(
                rs.getString("user_id"), rs.getString("username"), "***",
                rs.getString("display_name"), rs.getString("role_code"), rs.getString("role_name"),
                rs.getString("org_id"), rs.getString("org_name"), rs.getString("store_id"),
                DataScopeType.valueOf(rs.getString("data_scope")),
                rs.getBoolean("mfa_enabled"), rs.getBoolean("active"),
                rs.getTimestamp("last_login_at") != null ? rs.getTimestamp("last_login_at").toInstant() : null
        ));
    }

    @Override
    public List<RoleSummary> findAllRoles() {
        String sql = """
                SELECT r.role_code, r.role_name, r.role_type, r.permission_summary, r.data_scope, r.active,
                       (SELECT COUNT(*) FROM sys_user u WHERE u.role_code = r.role_code) AS acct_cnt
                FROM sys_role r ORDER BY r.role_code
                """;
        return jdbc.query(sql, (rs, i) -> new RoleSummary(
                rs.getString("role_code"), rs.getString("role_name"), rs.getString("role_type"),
                rs.getString("permission_summary"), DataScopeType.valueOf(rs.getString("data_scope")),
                rs.getInt("acct_cnt"), rs.getBoolean("active")
        ));
    }

    @Override
    public void updateAdminLastLogin(String userId, Instant now) {
        jdbc.update("UPDATE sys_user SET last_login_at = ? WHERE user_id = ?", Timestamp.from(now), userId);
    }

    @Override
    public Optional<RiderAccount> findRiderByPhone(String phone) {
        List<RiderAccount> list = jdbc.query("SELECT * FROM rider_account WHERE phone = ?", this::mapRider, phone);
        return list.stream().findFirst();
    }

    @Override
    public Optional<RiderAccount> findRiderById(String riderId) {
        List<RiderAccount> list = jdbc.query("SELECT * FROM rider_account WHERE rider_id = ?", this::mapRider, riderId);
        return list.stream().findFirst();
    }

    @Override
    public RiderAccount saveRider(RiderAccount r) {
        jdbc.update("""
                INSERT INTO rider_account (rider_id, phone, nickname, vip_level, growth_points, points_balance, wallet_balance, coupon_count, register_channel, active, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT (rider_id) DO UPDATE SET nickname = EXCLUDED.nickname, points_balance = EXCLUDED.points_balance
                """, r.riderId(), r.phone(), r.nickname(), r.vipLevel(), r.growthPoints(), r.pointsBalance(),
                r.walletBalance(), r.couponCount(), r.registerChannel(), r.active(), Timestamp.from(r.createdAt()));
        return r;
    }

    @Override
    public List<RiderAccount> findAllRiders() {
        return jdbc.query("SELECT * FROM rider_account ORDER BY created_at DESC", this::mapRider);
    }

    @Override
    public void saveAuditLog(AuditLogEntry e) {
        jdbc.update("""
                INSERT INTO audit_log (audit_id, occurred_at, operator_name, module, action, target_object, success, high_risk, source_ip)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, e.auditId(), Timestamp.from(e.occurredAt()), e.operatorName(), e.module(),
                e.action(), e.targetObject(), e.success(), e.highRisk(), e.sourceIp());
    }

    @Override
    public List<AuditLogEntry> findRecentAuditLogs(int limit) {
        return jdbc.query("SELECT * FROM audit_log ORDER BY occurred_at DESC LIMIT ?", (rs, i) -> new AuditLogEntry(
                rs.getString("audit_id"), rs.getTimestamp("occurred_at").toInstant(),
                rs.getString("operator_name"), rs.getString("module"), rs.getString("action"),
                rs.getString("target_object"), rs.getBoolean("success"), rs.getBoolean("high_risk"),
                rs.getString("source_ip")
        ), limit);
    }

    @Override
    public void saveOutboxEvents(List<DomainEvent> events) {
        for (DomainEvent e : events) {
            String json;
            try {
                json = objectMapper.writeValueAsString(e.payload());
            } catch (JsonProcessingException ex) {
                json = "{}";
            }
            jdbc.update("""
                    INSERT INTO outbox_event (event_id, event_type, aggregate_type, aggregate_id, operator_id, payload_json, published, occurred_at)
                    VALUES (?, ?, ?, ?, ?, ?, FALSE, ?) ON CONFLICT (event_id) DO NOTHING
                    """, e.eventId(), e.eventType(), e.aggregateType(), e.aggregateId(),
                    e.operatorId(), json, Timestamp.from(e.occurredAt()));
        }
    }

    private RiderAccount mapRider(java.sql.ResultSet rs, int rowNum) throws java.sql.SQLException {
        return new RiderAccount(
                rs.getString("rider_id"), rs.getString("phone"), rs.getString("nickname"),
                rs.getString("vip_level"), rs.getInt("growth_points"), rs.getInt("points_balance"),
                rs.getDouble("wallet_balance"), rs.getInt("coupon_count"), rs.getString("register_channel"),
                rs.getBoolean("active"), rs.getTimestamp("created_at").toInstant()
        );
    }
}
