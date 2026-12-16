package com.polardynamics.iot.domain.telemetry;

import com.polardynamics.iot.common.domain.AggregateRoot;
import com.polardynamics.iot.common.domain.GenericDomainEvent;

import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

public class VehicleShadow extends AggregateRoot {
    public static final Duration HEARTBEAT_OFFLINE_THRESHOLD = Duration.ofMinutes(10);

    private final String vehicleId;
    private final String vehicleSn;
    private GeoPoint location;
    private String locationLabel;
    private int socPercent;
    private int estimatedRangeKm;
    private double speedKmh;
    private double batteryTempC;
    private MotionStatus motionStatus;
    private LockStatus lockStatus;
    private boolean powerCut;
    private boolean headlightOn;
    private boolean sentryEnabled;
    private String activeFaultCode;
    private Instant lastHeartbeatAt;

    private VehicleShadow(String vehicleId, String vehicleSn, GeoPoint location, String locationLabel,
                          int socPercent, int estimatedRangeKm, double speedKmh, double batteryTempC,
                          MotionStatus motionStatus, LockStatus lockStatus, boolean powerCut,
                          boolean headlightOn, boolean sentryEnabled, String activeFaultCode,
                          Instant lastHeartbeatAt, long rowVersion) {
        super(rowVersion);
        this.vehicleId = vehicleId;
        this.vehicleSn = vehicleSn;
        this.location = location;
        this.locationLabel = locationLabel;
        this.socPercent = socPercent;
        this.estimatedRangeKm = estimatedRangeKm;
        this.speedKmh = speedKmh;
        this.batteryTempC = batteryTempC;
        this.motionStatus = motionStatus;
        this.lockStatus = lockStatus;
        this.powerCut = powerCut;
        this.headlightOn = headlightOn;
        this.sentryEnabled = sentryEnabled;
        this.activeFaultCode = activeFaultCode;
        this.lastHeartbeatAt = lastHeartbeatAt;
    }

    public static VehicleShadow initialize(String vehicleId, String vehicleSn, GeoPoint initialLoc, String locationLabel) {
        return new VehicleShadow(vehicleId, vehicleSn, initialLoc, locationLabel,
                100, 90, 0.0, 26.0, MotionStatus.IDLE, LockStatus.LOCKED, false,
                false, true, null, Instant.now(), 0L);
    }

    public static VehicleShadow reconstitute(String vehicleId, String vehicleSn, GeoPoint location, String locationLabel,
                                             int socPercent, int estimatedRangeKm, double speedKmh, double batteryTempC,
                                             MotionStatus motionStatus, LockStatus lockStatus, boolean powerCut,
                                             boolean headlightOn, boolean sentryEnabled, String activeFaultCode,
                                             Instant lastHeartbeatAt, long rowVersion) {
        return new VehicleShadow(vehicleId, vehicleSn, location, locationLabel, socPercent, estimatedRangeKm,
                speedKmh, batteryTempC, motionStatus, lockStatus, powerCut, headlightOn, sentryEnabled,
                activeFaultCode, lastHeartbeatAt, rowVersion);
    }

    public void applyTelemetry(TelemetryPacket packet) {
        this.location = packet.location();
        if (packet.locationLabel() != null && !packet.locationLabel().isBlank()) {
            this.locationLabel = packet.locationLabel();
        }
        this.socPercent = packet.socPercent();
        this.estimatedRangeKm = Math.max(0, (int) Math.round(packet.socPercent() * 0.9));
        this.speedKmh = packet.speedKmh();
        this.batteryTempC = packet.batteryTempC();
        this.motionStatus = packet.speedKmh() > 0.5 ? MotionStatus.RIDING : MotionStatus.IDLE;
        if (packet.lockStatus() != null) {
            this.lockStatus = packet.lockStatus();
        }
        this.headlightOn = packet.headlightOn();
        this.sentryEnabled = packet.sentryEnabled();
        this.activeFaultCode = (packet.faultCode() != null && !packet.faultCode().isBlank()) ? packet.faultCode().trim() : null;
        this.lastHeartbeatAt = packet.reportedAt();

        Map<String, Object> payload = new HashMap<>();
        payload.put("vehicleId", vehicleId);
        payload.put("vehicleSn", vehicleSn);
        payload.put("lat", location.lat());
        payload.put("lng", location.lng());
        payload.put("socPercent", socPercent);
        payload.put("speedKmh", speedKmh);
        payload.put("batteryTempC", batteryTempC);
        payload.put("faultCode", activeFaultCode == null ? "" : activeFaultCode);
        registerEvent(GenericDomainEvent.of("TelemetryReportedEvent", "VehicleShadow", vehicleId, "DEVICE", payload));
    }

    public void applyCommandEffect(CommandType type) {
        switch (type) {
            case UNLOCK -> {
                this.lockStatus = LockStatus.UNLOCKED;
                this.powerCut = false;
            }
            case LOCK -> {
                this.lockStatus = LockStatus.LOCKED;
                this.sentryEnabled = true;
            }
            case HEADLIGHT -> this.headlightOn = !this.headlightOn;
            case POWER_OFF -> {
                this.powerCut = true;
                this.lockStatus = LockStatus.LOCKED;
                this.speedKmh = 0.0;
                this.motionStatus = MotionStatus.IDLE;
            }
            case HONK_FIND, OPEN_SEAT, READ_FAULT -> { /* transient device action */ }
        }
        this.lastHeartbeatAt = Instant.now();
    }

    public ConnectionStatus connectionStatus(Instant now) {
        if (lastHeartbeatAt == null) return ConnectionStatus.OFFLINE;
        return Duration.between(lastHeartbeatAt, now).compareTo(HEARTBEAT_OFFLINE_THRESHOLD) <= 0
                ? ConnectionStatus.ONLINE : ConnectionStatus.OFFLINE;
    }

    public String vehicleId() { return vehicleId; }
    public String vehicleSn() { return vehicleSn; }
    public GeoPoint location() { return location; }
    public String locationLabel() { return locationLabel; }
    public int socPercent() { return socPercent; }
    public int estimatedRangeKm() { return estimatedRangeKm; }
    public double speedKmh() { return speedKmh; }
    public double batteryTempC() { return batteryTempC; }
    public MotionStatus motionStatus() { return motionStatus; }
    public LockStatus lockStatus() { return lockStatus; }
    public boolean powerCut() { return powerCut; }
    public boolean headlightOn() { return headlightOn; }
    public boolean sentryEnabled() { return sentryEnabled; }
    public String activeFaultCode() { return activeFaultCode; }
    public Instant lastHeartbeatAt() { return lastHeartbeatAt; }
}
