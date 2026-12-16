package com.polardynamics.iot.domain.vehicle;

import com.polardynamics.iot.common.error.DomainException;
import com.polardynamics.iot.common.error.ErrorCode;

public enum LifecycleStatus {
    INACTIVE,
    ACTIVE,
    IN_REPAIR,
    SCRAPPED;

    public void assertCanTransitionTo(LifecycleStatus target) {
        boolean valid = switch (this) {
            case INACTIVE -> target == ACTIVE || target == SCRAPPED;
            case ACTIVE -> target == IN_REPAIR || target == SCRAPPED;
            case IN_REPAIR -> target == ACTIVE || target == SCRAPPED;
            case SCRAPPED -> false;
        };
        if (!valid) {
            throw new DomainException(ErrorCode.VEH_INVALID_STATE_TRANSITION,
                    "Cannot transition vehicle lifecycle from " + this + " to " + target);
        }
    }
}
