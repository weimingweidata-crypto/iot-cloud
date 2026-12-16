package com.polardynamics.iot.domain.telemetry;

import java.time.Instant;
import java.util.List;

public record TrackPoint(
        double lat,
        double lng,
        double speedKmh,
        int socPercent,
        Instant recordedAt
) {}
