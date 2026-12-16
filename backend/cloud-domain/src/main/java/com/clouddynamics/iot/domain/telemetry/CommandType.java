package com.clouddynamics.iot.domain.telemetry;

public enum CommandType {
    UNLOCK(CommandRiskLevel.P3, "车辆解锁"),
    LOCK(CommandRiskLevel.P3, "车辆上锁"),
    HONK_FIND(CommandRiskLevel.P3, "寻车鸣笛"),
    OPEN_SEAT(CommandRiskLevel.P3, "开座桶锁"),
    HEADLIGHT(CommandRiskLevel.P3, "大灯控制"),
    READ_FAULT(CommandRiskLevel.P2, "读取故障码"),
    POWER_OFF(CommandRiskLevel.P0, "整车断电");

    private final CommandRiskLevel riskLevel;
    private final String label;

    CommandType(CommandRiskLevel riskLevel, String label) {
        this.riskLevel = riskLevel;
        this.label = label;
    }

    public CommandRiskLevel riskLevel() { return riskLevel; }
    public String label() { return label; }
}
