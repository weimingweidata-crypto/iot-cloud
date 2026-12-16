package com.clouddynamics.iot.domain.alarm;

import com.clouddynamics.iot.common.domain.AggregateRoot;
import com.clouddynamics.iot.common.error.DomainException;
import com.clouddynamics.iot.common.error.ErrorCode;
import com.clouddynamics.iot.common.util.IdGenerator;
import com.clouddynamics.iot.domain.telemetry.GeoPoint;

import java.time.Instant;
import java.util.List;

public class Geofence extends AggregateRoot {
    private final String fenceId;
    private String name;
    private final FenceType fenceType;
    private FenceTriggerMode triggerMode;
    private GeoPoint center;
    private double radiusMeters;
    private List<GeoPoint> polygonPoints;
    private String activeWindow;
    private String ownerScopeLabel;
    private String boundVehicleId;
    private String boundRiderId;
    private boolean enabled;
    private int alertCount7d;
    private final Instant createdAt;

    private Geofence(String fenceId, String name, FenceType fenceType, FenceTriggerMode triggerMode,
                     GeoPoint center, double radiusMeters, List<GeoPoint> polygonPoints,
                     String activeWindow, String ownerScopeLabel, String boundVehicleId, String boundRiderId,
                     boolean enabled, int alertCount7d, Instant createdAt, long rowVersion) {
        super(rowVersion);
        if (name == null || name.isBlank()) {
            throw new DomainException(ErrorCode.FENCE_INVALID_GEOMETRY, "Geofence name is required");
        }
        if (fenceType == FenceType.CIRCLE && (center == null || radiusMeters < 50 || radiusMeters > 50000)) {
            throw new DomainException(ErrorCode.FENCE_INVALID_GEOMETRY, "Circle fence radius must be between 50m and 50000m");
        }
        if (fenceType == FenceType.POLYGON && (polygonPoints == null || polygonPoints.size() < 3)) {
            throw new DomainException(ErrorCode.FENCE_INVALID_GEOMETRY, "Polygon fence requires at least 3 vertices");
        }
        this.fenceId = fenceId;
        this.name = name.trim();
        this.fenceType = fenceType;
        this.triggerMode = triggerMode == null ? FenceTriggerMode.EXIT : triggerMode;
        this.center = center;
        this.radiusMeters = radiusMeters;
        this.polygonPoints = polygonPoints == null ? List.of() : List.copyOf(polygonPoints);
        this.activeWindow = (activeWindow == null || activeWindow.isBlank()) ? "全天" : activeWindow;
        this.ownerScopeLabel = ownerScopeLabel == null ? "个人车辆" : ownerScopeLabel;
        this.boundVehicleId = boundVehicleId;
        this.boundRiderId = boundRiderId;
        this.enabled = enabled;
        this.alertCount7d = alertCount7d;
        this.createdAt = createdAt;
    }

    public static Geofence createCircle(String name, GeoPoint center, double radiusMeters, FenceTriggerMode mode,
                                        String activeWindow, String ownerScopeLabel, String boundVehicleId, String boundRiderId) {
        return new Geofence(IdGenerator.uuid("fen"), name, FenceType.CIRCLE, mode, center, radiusMeters, List.of(),
                activeWindow, ownerScopeLabel, boundVehicleId, boundRiderId, true, 0, Instant.now(), 0L);
    }

    public static Geofence createPolygon(String name, List<GeoPoint> vertices, FenceTriggerMode mode,
                                         String activeWindow, String ownerScopeLabel, String boundVehicleId, String boundRiderId) {
        return new Geofence(IdGenerator.uuid("fen"), name, FenceType.POLYGON, mode, null, 0, vertices,
                activeWindow, ownerScopeLabel, boundVehicleId, boundRiderId, true, 0, Instant.now(), 0L);
    }

    public static Geofence reconstitute(String fenceId, String name, FenceType fenceType, FenceTriggerMode triggerMode,
                                        GeoPoint center, double radiusMeters, List<GeoPoint> polygonPoints,
                                        String activeWindow, String ownerScopeLabel, String boundVehicleId,
                                        String boundRiderId, boolean enabled, int alertCount7d,
                                        Instant createdAt, long rowVersion) {
        return new Geofence(fenceId, name, fenceType, triggerMode, center, radiusMeters, polygonPoints,
                activeWindow, ownerScopeLabel, boundVehicleId, boundRiderId, enabled, alertCount7d, createdAt, rowVersion);
    }

    public boolean isBreachedBy(GeoPoint point) {
        if (!enabled || point == null) return false;
        boolean inside = FenceGeometryMatcher.forType(fenceType).contains(this, point);
        return switch (triggerMode) {
            case EXIT -> !inside;
            case ENTER -> inside;
            case BOTH, MOVE_ANY -> !inside;
        };
    }

    public void toggle(boolean enabled) {
        this.enabled = enabled;
    }

    public void incrementAlertCount() {
        this.alertCount7d += 1;
    }

    public String fenceId() { return fenceId; }
    public String name() { return name; }
    public FenceType fenceType() { return fenceType; }
    public FenceTriggerMode triggerMode() { return triggerMode; }
    public GeoPoint center() { return center; }
    public double radiusMeters() { return radiusMeters; }
    public List<GeoPoint> polygonPoints() { return polygonPoints; }
    public String activeWindow() { return activeWindow; }
    public String ownerScopeLabel() { return ownerScopeLabel; }
    public String boundVehicleId() { return boundVehicleId; }
    public String boundRiderId() { return boundRiderId; }
    public boolean enabled() { return enabled; }
    public int alertCount7d() { return alertCount7d; }
    public Instant createdAt() { return createdAt; }
}
