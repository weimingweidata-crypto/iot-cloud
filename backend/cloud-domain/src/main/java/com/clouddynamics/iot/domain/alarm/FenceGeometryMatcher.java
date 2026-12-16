package com.clouddynamics.iot.domain.alarm;

import com.clouddynamics.iot.domain.telemetry.GeoPoint;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;

/**
 * Strategy pattern for evaluating whether a GeoPoint lies inside a Geofence.
 */
public interface FenceGeometryMatcher {
    FenceType supportedType();
    boolean contains(Geofence fence, GeoPoint point);

    static FenceGeometryMatcher forType(FenceType type) {
        Map<FenceType, FenceGeometryMatcher> map = new EnumMap<>(FenceType.class);
        map.put(FenceType.CIRCLE, new CircleFenceMatcher());
        map.put(FenceType.POLYGON, new PolygonFenceMatcher());
        return map.get(type);
    }

    final class CircleFenceMatcher implements FenceGeometryMatcher {
        @Override public FenceType supportedType() { return FenceType.CIRCLE; }
        @Override public boolean contains(Geofence fence, GeoPoint point) {
            if (fence.center() == null || fence.radiusMeters() <= 0) return true;
            return fence.center().distanceMetersTo(point) <= fence.radiusMeters();
        }
    }

    final class PolygonFenceMatcher implements FenceGeometryMatcher {
        @Override public FenceType supportedType() { return FenceType.POLYGON; }
        @Override public boolean contains(Geofence fence, GeoPoint point) {
            List<GeoPoint> poly = fence.polygonPoints();
            if (poly == null || poly.size() < 3) return true;
            boolean inside = false;
            int n = poly.size();
            for (int i = 0, j = n - 1; i < n; j = i++) {
                double xi = poly.get(i).lng(), yi = poly.get(i).lat();
                double xj = poly.get(j).lng(), yj = poly.get(j).lat();
                boolean intersect = ((yi > point.lat()) != (yj > point.lat()))
                        && (point.lng() < (xj - xi) * (point.lat() - yi) / ((yj - yi) + 1e-12) + xi);
                if (intersect) inside = !inside;
            }
            return inside;
        }
    }
}
