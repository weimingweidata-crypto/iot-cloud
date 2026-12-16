package com.clouddynamics.iot.domain.ota;

import com.clouddynamics.iot.common.error.DomainException;
import com.clouddynamics.iot.common.error.ErrorCode;

/**
 * Composable Specification pattern for OTA upgrade eligibility.
 */
@FunctionalInterface
public interface OtaEligibilitySpec {
    void check(OtaUpgradeContext ctx);

    default OtaEligibilitySpec and(OtaEligibilitySpec other) {
        return ctx -> {
            this.check(ctx);
            other.check(ctx);
        };
    }

    record OtaUpgradeContext(
            boolean firmwareSigned,
            int vehicleSocPercent,
            boolean vehicleIdle,
            String currentVersion,
            String requiredBaselineVersion
    ) {}

    static OtaEligibilitySpec standardPolicy() {
        OtaEligibilitySpec signedSpec = ctx -> {
            if (!ctx.firmwareSigned()) {
                throw new DomainException(ErrorCode.OTA_FIRMWARE_UNSIGNED);
            }
        };
        OtaEligibilitySpec socSpec = ctx -> {
            if (ctx.vehicleSocPercent() < 30) {
                throw new DomainException(ErrorCode.OTA_SOC_BELOW_THRESHOLD,
                        "当前电量 " + ctx.vehicleSocPercent() + "%，低于 30% 安全升级阈值");
            }
        };
        OtaEligibilitySpec idleSpec = ctx -> {
            if (!ctx.vehicleIdle()) {
                throw new DomainException(ErrorCode.OTA_VEHICLE_NOT_IDLE,
                        "车辆当前处于骑行状态，请驻车静止后再执行 OTA 升级");
            }
        };
        OtaEligibilitySpec baselineSpec = ctx -> {
            if (ctx.requiredBaselineVersion() != null && !ctx.requiredBaselineVersion().isBlank()
                    && ctx.currentVersion() != null && !ctx.currentVersion().isBlank()
                    && !ctx.requiredBaselineVersion().equals("*")
                    && !ctx.requiredBaselineVersion().equals(ctx.currentVersion())) {
                throw new DomainException(ErrorCode.OTA_BASELINE_MISMATCH,
                        "差分基线不匹配：需要 " + ctx.requiredBaselineVersion() + "，当前 " + ctx.currentVersion());
            }
        };
        return signedSpec.and(socSpec).and(idleSpec).and(baselineSpec);
    }
}
