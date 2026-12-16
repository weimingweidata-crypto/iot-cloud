package com.polardynamics.iot.domain.battery;

import com.polardynamics.iot.common.domain.AggregateRoot;
import com.polardynamics.iot.common.error.DomainException;
import com.polardynamics.iot.common.error.ErrorCode;

public class SwapCabinet extends AggregateRoot {
    public enum Status { ONLINE, OFFLINE, FAULT }

    private final String cabinetId;
    private final String cabinetCode;
    private final String siteName;
    private final String city;
    private final double lat;
    private final double lng;
    private final int totalSlots;
    private int emptySlots;
    private int fullSlots;
    private int todaySwapCount;
    private Status status;
    private final String operatorName;

    private SwapCabinet(String cabinetId, String cabinetCode, String siteName, String city,
                        double lat, double lng, int totalSlots, int emptySlots, int fullSlots,
                        int todaySwapCount, Status status, String operatorName, long rowVersion) {
        super(rowVersion);
        if (totalSlots <= 0 || emptySlots < 0 || fullSlots < 0 || emptySlots + fullSlots > totalSlots) {
            throw new DomainException(ErrorCode.BATT_CABINET_SLOT_INVARIANT,
                    "Invalid slot inventory: total=" + totalSlots + ", empty=" + emptySlots + ", full=" + fullSlots);
        }
        this.cabinetId = cabinetId;
        this.cabinetCode = cabinetCode;
        this.siteName = siteName;
        this.city = city;
        this.lat = lat;
        this.lng = lng;
        this.totalSlots = totalSlots;
        this.emptySlots = emptySlots;
        this.fullSlots = fullSlots;
        this.todaySwapCount = todaySwapCount;
        this.status = status;
        this.operatorName = operatorName;
    }

    public static SwapCabinet reconstitute(String cabinetId, String cabinetCode, String siteName, String city,
                                           double lat, double lng, int totalSlots, int emptySlots, int fullSlots,
                                           int todaySwapCount, Status status, String operatorName, long rowVersion) {
        return new SwapCabinet(cabinetId, cabinetCode, siteName, city, lat, lng, totalSlots, emptySlots,
                fullSlots, todaySwapCount, status, operatorName, rowVersion);
    }

    public void executeSwap() {
        if (this.status != Status.ONLINE || this.fullSlots <= 0) {
            throw new DomainException(ErrorCode.BATT_CABINET_NO_FULL_SLOT,
                    "Cabinet " + cabinetCode + " cannot swap (status=" + status + ", fullSlots=" + fullSlots + ")");
        }
        this.fullSlots -= 1;
        this.todaySwapCount += 1;
    }

    public String cabinetId() { return cabinetId; }
    public String cabinetCode() { return cabinetCode; }
    public String siteName() { return siteName; }
    public String city() { return city; }
    public double lat() { return lat; }
    public double lng() { return lng; }
    public int totalSlots() { return totalSlots; }
    public int emptySlots() { return emptySlots; }
    public int fullSlots() { return fullSlots; }
    public int todaySwapCount() { return todaySwapCount; }
    public Status status() { return status; }
    public String operatorName() { return operatorName; }
}
