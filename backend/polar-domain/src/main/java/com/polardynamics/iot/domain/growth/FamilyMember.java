package com.polardynamics.iot.domain.growth;

import com.polardynamics.iot.common.error.DomainException;
import com.polardynamics.iot.common.error.ErrorCode;

/**
 * Family Pro member entity enforcing GB 17761 child/elderly speed limit invariants.
 */
public record FamilyMember(
        String memberId,
        String ownerRiderId,
        String memberName,
        String relationRole, // SPOUSE, CHILD, ELDER, GUEST
        int permissionTier,  // 1..6
        int maxSpeedLimitKmh,
        boolean geofenceGuardEnabled,
        boolean sosAutoCallEnabled
) {
    public FamilyMember {
        if (memberName == null || memberName.isBlank()) {
            throw new DomainException(ErrorCode.COMMON_BAD_REQUEST, "家庭成员称呼不能为空");
        }
        permissionTier = Math.max(1, Math.min(6, permissionTier));
        if ("CHILD".equalsIgnoreCase(relationRole) && maxSpeedLimitKmh > 15) {
            throw new DomainException(ErrorCode.COMMON_BAD_REQUEST, "GB 17761 规范：儿童/青少年模式最高限速不得超过 15 km/h");
        }
        if ("ELDER".equalsIgnoreCase(relationRole) && maxSpeedLimitKmh > 20) {
            throw new DomainException(ErrorCode.COMMON_BAD_REQUEST, "银发亲情守护模式最高限速不得超过 20 km/h");
        }
        maxSpeedLimitKmh = Math.max(10, Math.min(25, maxSpeedLimitKmh));
    }
}
