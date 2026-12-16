package com.polardynamics.iot.domain.battery;

import com.polardynamics.iot.common.domain.AggregateRoot;
import com.polardynamics.iot.common.domain.GenericDomainEvent;
import com.polardynamics.iot.common.error.DomainException;
import com.polardynamics.iot.common.error.ErrorCode;
import com.polardynamics.iot.common.util.IdGenerator;

import java.time.Instant;
import java.util.Map;

public class BatteryAsset extends AggregateRoot {
    public static final double OVERHEAT_THRESHOLD_C = 55.0;
    public static final double RETIRING_SOH_THRESHOLD = 70.0;

    private final String batteryId;
    private final String batterySn;
    private final String spec;
    private String boundTarget; // Vehicle SN or Cabinet ID or "(在库)"
    private double sohPercent;
    private int cycleCount;
    private int fullChargeCount;
    private double latestTempC;
    private BatteryStatus status;
    private Instant updatedAt;

    private BatteryAsset(String batteryId, String batterySn, String spec, String boundTarget,
                         double sohPercent, int cycleCount, int fullChargeCount, double latestTempC,
                         BatteryStatus status, Instant updatedAt, long rowVersion) {
        super(rowVersion);
        if (batterySn == null || batterySn.isBlank()) {
            throw new DomainException(ErrorCode.COMMON_BAD_REQUEST, "Battery SN is required");
        }
        this.batteryId = batteryId;
        this.batterySn = batterySn.trim().toUpperCase();
        this.spec = spec;
        this.boundTarget = boundTarget;
        this.sohPercent = Math.max(0.0, Math.min(100.0, sohPercent));
        this.cycleCount = Math.max(0, cycleCount);
        this.fullChargeCount = Math.max(0, fullChargeCount);
        this.latestTempC = latestTempC;
        this.status = status;
        this.updatedAt = updatedAt;
    }

    public static BatteryAsset create(String batterySn, String spec, String boundTarget, double sohPercent) {
        BatteryStatus st = (boundTarget == null || boundTarget.isBlank() || boundTarget.equals("（在库）"))
                ? BatteryStatus.IN_STOCK : BatteryStatus.NORMAL;
        if (sohPercent < RETIRING_SOH_THRESHOLD) st = BatteryStatus.RETIRING;
        return new BatteryAsset(IdGenerator.uuid("bat"), batterySn, spec,
                boundTarget == null ? "（在库）" : boundTarget, sohPercent, 0, 0, 26.0, st, Instant.now(), 0L);
    }

    public static BatteryAsset reconstitute(String batteryId, String batterySn, String spec, String boundTarget,
                                            double sohPercent, int cycleCount, int fullChargeCount, double latestTempC,
                                            BatteryStatus status, Instant updatedAt, long rowVersion) {
        return new BatteryAsset(batteryId, batterySn, spec, boundTarget, sohPercent, cycleCount,
                fullChargeCount, latestTempC, status, updatedAt, rowVersion);
    }

    public void recordTelemetry(double sohPercent, double tempC, int cycleDelta) {
        if (sohPercent > 0) {
            this.sohPercent = Math.min(100.0, sohPercent);
        }
        this.latestTempC = tempC;
        if (cycleDelta > 0) {
            this.cycleCount += cycleDelta;
        }
        if (tempC >= OVERHEAT_THRESHOLD_C) {
            this.status = BatteryStatus.OVERHEAT_WARN;
            registerEvent(GenericDomainEvent.of("BatteryOverheatDetectedEvent", "BatteryAsset", batteryId, "BMS",
                    Map.of("batterySn", batterySn, "tempC", tempC)));
        } else if (this.sohPercent < RETIRING_SOH_THRESHOLD) {
            this.status = BatteryStatus.RETIRING;
            registerEvent(GenericDomainEvent.of("BatteryRetiringTriggeredEvent", "BatteryAsset", batteryId, "BMS",
                    Map.of("batterySn", batterySn, "sohPercent", this.sohPercent)));
        } else if (this.status == BatteryStatus.OVERHEAT_WARN) {
            this.status = BatteryStatus.NORMAL;
        }
        this.updatedAt = Instant.now();
    }

    public void assignTarget(String target) {
        this.boundTarget = target;
        if (this.status == BatteryStatus.IN_STOCK) {
            this.status = BatteryStatus.NORMAL;
        }
        this.updatedAt = Instant.now();
    }

    public String batteryId() { return batteryId; }
    public String batterySn() { return batterySn; }
    public String spec() { return spec; }
    public String boundTarget() { return boundTarget; }
    public double sohPercent() { return sohPercent; }
    public int cycleCount() { return cycleCount; }
    public int fullChargeCount() { return fullChargeCount; }
    public double latestTempC() { return latestTempC; }
    public BatteryStatus status() { return status; }
    public Instant updatedAt() { return updatedAt; }
}
