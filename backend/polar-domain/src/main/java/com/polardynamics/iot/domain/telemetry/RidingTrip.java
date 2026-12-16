package com.polardynamics.iot.domain.telemetry;

import java.time.Instant;
import java.util.List;

public record RidingTrip(
        String tripId,
        String vehicleId,
        String vehicleSn,
        String riderId,
        String title,
        String startLabel,
        String endLabel,
        Instant startedAt,
        Instant endedAt,
        int durationMinutes,
        double distanceKm,
        double avgSpeedKmh,
        double maxSpeedKmh,
        int startSoc,
        int endSoc,
        double co2SavedKg,
        String eventTag,
        List<TrackPoint> points
) {}
