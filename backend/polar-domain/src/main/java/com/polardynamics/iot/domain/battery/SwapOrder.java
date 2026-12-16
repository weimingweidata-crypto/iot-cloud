package com.polardynamics.iot.domain.battery;

import java.time.Instant;

public record SwapOrder(
        String orderId,
        String orderNo,
        String riderId,
        String riderNameMasked,
        String vehicleSn,
        String cabinetCode,
        String inBatterySn,
        String outBatterySn,
        int socDeltaPercent,
        String feeDisplay,
        String status,
        Instant createdAt
) {}
