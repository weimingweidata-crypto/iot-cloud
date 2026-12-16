package com.polardynamics.iot.domain.growth;

import com.polardynamics.iot.common.domain.AggregateRoot;
import com.polardynamics.iot.common.error.DomainException;
import com.polardynamics.iot.common.error.ErrorCode;
import com.polardynamics.iot.common.util.IdGenerator;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

/**
 * Digital Key Sharing Aggregate Root: enforces max 5 active keys per vehicle (CCC 3.0 / UWB).
 */
public class DigitalKey extends AggregateRoot {
    public static final int MAX_ACTIVE_KEYS_PER_VEHICLE = 5;
    public enum Status { ACTIVE, REVOKED, EXPIRED }

    private final String keyId;
    private final String vehicleId;
    private final String vehicleSn;
    private final String ownerRiderId;
    private final String granteeName;
    private final String granteePhone;
    private final String permissionLevel; // FULL, RIDE_ONLY, TEMP_VALET
    private final Instant expiresAt;
    private Status status;
    private final Instant createdAt;

    private DigitalKey(String keyId, String vehicleId, String vehicleSn, String ownerRiderId,
                       String granteeName, String granteePhone, String permissionLevel,
                       Instant expiresAt, Status status, Instant createdAt, long rowVersion) {
        super(rowVersion);
        this.keyId = keyId;
        this.vehicleId = vehicleId;
        this.vehicleSn = vehicleSn;
        this.ownerRiderId = ownerRiderId;
        this.granteeName = granteeName;
        this.granteePhone = granteePhone;
        this.permissionLevel = permissionLevel;
        this.expiresAt = expiresAt;
        this.status = status;
        this.createdAt = createdAt;
    }

    public static DigitalKey issue(String vehicleId, String vehicleSn, String ownerRiderId,
                                   String granteeName, String granteePhone, String permissionLevel,
                                   int validHours, int currentActiveCount) {
        if (currentActiveCount >= MAX_ACTIVE_KEYS_PER_VEHICLE) {
            throw new DomainException(ErrorCode.COMMON_BAD_REQUEST,
                    "单车最多同时分享 " + MAX_ACTIVE_KEYS_PER_VEHICLE + " 把数字钥匙，请先撤销旧钥匙");
        }
        if (granteeName == null || granteeName.isBlank()) {
            throw new DomainException(ErrorCode.COMMON_BAD_REQUEST, "接收人姓名不能为空");
        }
        int hours = Math.max(1, Math.min(720, validHours <= 0 ? 24 : validHours));
        Instant now = Instant.now();
        return new DigitalKey(
                IdGenerator.uuid("dkey"), vehicleId, vehicleSn, ownerRiderId,
                granteeName.trim(), granteePhone == null ? "" : granteePhone.trim(),
                (permissionLevel == null || permissionLevel.isBlank()) ? "RIDE_ONLY" : permissionLevel,
                now.plus(hours, ChronoUnit.HOURS), Status.ACTIVE, now, 0L
        );
    }

    public static DigitalKey reconstitute(String keyId, String vehicleId, String vehicleSn, String ownerRiderId,
                                          String granteeName, String granteePhone, String permissionLevel,
                                          Instant expiresAt, Status status, Instant createdAt, long rowVersion) {
        return new DigitalKey(keyId, vehicleId, vehicleSn, ownerRiderId, granteeName, granteePhone,
                permissionLevel, expiresAt, status, createdAt, rowVersion);
    }

    public void revoke() {
        this.status = Status.REVOKED;
    }

    public String keyId() { return keyId; }
    public String vehicleId() { return vehicleId; }
    public String vehicleSn() { return vehicleSn; }
    public String ownerRiderId() { return ownerRiderId; }
    public String granteeName() { return granteeName; }
    public String granteePhone() { return granteePhone; }
    public String permissionLevel() { return permissionLevel; }
    public Instant expiresAt() { return expiresAt; }
    public Status status() { return status; }
    public Instant createdAt() { return createdAt; }
}
