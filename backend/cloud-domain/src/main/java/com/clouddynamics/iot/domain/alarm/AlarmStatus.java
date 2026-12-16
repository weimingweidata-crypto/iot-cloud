package com.clouddynamics.iot.domain.alarm;

import com.clouddynamics.iot.common.error.DomainException;
import com.clouddynamics.iot.common.error.ErrorCode;

public enum AlarmStatus {
    WAIT,
    DOING,
    DONE;

    public void assertCanTransitionTo(AlarmStatus target) {
        boolean ok = switch (this) {
            case WAIT -> target == DOING || target == DONE;
            case DOING -> target == DONE;
            case DONE -> false;
        };
        if (!ok) {
            throw new DomainException(ErrorCode.ALARM_INVALID_TRANSITION,
                    "Cannot transition alarm from " + this + " to " + target);
        }
    }
}
