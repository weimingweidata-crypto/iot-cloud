package com.clouddynamics.iot.domain.alarm;

public enum AlarmType {
    LOW_BATTERY("低电量提醒", AlarmSeverity.NORMAL),
    OVERSPEED("超速告警", AlarmSeverity.IMPORTANT),
    VIBRATION("振动异动", AlarmSeverity.NORMAL),
    GEOFENCE_BREACH("出围栏告警", AlarmSeverity.CRITICAL),
    BMS_OVERHEAT("BMS 高温预警", AlarmSeverity.IMPORTANT),
    FAULT_CODE("故障码上报", AlarmSeverity.CRITICAL),
    OFFLINE("设备离线", AlarmSeverity.NORMAL),
    FALL_DETECTED("摔车检测", AlarmSeverity.CRITICAL),
    TOW_MOTION("拖车模式异动", AlarmSeverity.CRITICAL);

    private final String label;
    private final AlarmSeverity defaultSeverity;

    AlarmType(String label, AlarmSeverity defaultSeverity) {
        this.label = label;
        this.defaultSeverity = defaultSeverity;
    }

    public String label() { return label; }
    public AlarmSeverity defaultSeverity() { return defaultSeverity; }
}
