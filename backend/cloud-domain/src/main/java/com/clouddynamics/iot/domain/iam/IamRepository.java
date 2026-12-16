package com.clouddynamics.iot.domain.iam;

import com.clouddynamics.iot.common.domain.DomainEvent;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface IamRepository {
    enum DataScopeType { ALL, PROVINCE, STORE, CUSTOMER_SERVICE, AUDIT_ONLY }
    enum PrincipalType { ADMIN, RIDER }

    record AuthPrincipal(String principalId, String username, String displayName, PrincipalType type,
                         String roleCode, String orgId, String storeId, DataScopeType dataScope) {}

    record AdminAccount(String userId, String username, String passwordHash, String displayName,
                        String roleCode, String roleName, String orgId, String orgName, String storeId,
                        DataScopeType dataScope, boolean mfaEnabled, boolean active, Instant lastLoginAt) {}

    record RoleSummary(String roleCode, String roleName, String roleType, String permissionSummary,
                       DataScopeType dataScope, int accountCount, boolean active) {}

    record RiderAccount(String riderId, String phone, String nickname, String vipLevel,
                        int growthPoints, int pointsBalance, double walletBalance, int couponCount,
                        String registerChannel, boolean active, Instant createdAt) {}

    record AuditLogEntry(String auditId, Instant occurredAt, String operatorName, String module,
                         String action, String targetObject, boolean success, boolean highRisk, String sourceIp) {}

    Optional<AdminAccount> findAdminByUsername(String username);
    List<AdminAccount> findAllAdmins();
    List<RoleSummary> findAllRoles();
    void updateAdminLastLogin(String userId, Instant now);

    Optional<RiderAccount> findRiderByPhone(String phone);
    Optional<RiderAccount> findRiderById(String riderId);
    RiderAccount saveRider(RiderAccount rider);
    List<RiderAccount> findAllRiders();

    void saveAuditLog(AuditLogEntry entry);
    List<AuditLogEntry> findRecentAuditLogs(int limit);

    void saveOutboxEvents(List<DomainEvent> events);
}
