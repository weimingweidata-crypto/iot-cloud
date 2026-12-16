package com.clouddynamics.iot.domain.alarm;

import com.clouddynamics.iot.common.domain.AggregateRoot;
import com.clouddynamics.iot.common.domain.GenericDomainEvent;
import com.clouddynamics.iot.common.util.IdGenerator;

import java.time.Instant;
import java.util.Map;

public class VehicleAlarm extends AggregateRoot {
    private final String alarmId;
    private final String alarmNo;
    private final String vehicleId;
    private final String vehicleSn;
    private final String riderId;
    private final AlarmType alarmType;
    private final AlarmSeverity severity;
    private final String detail;
    private final String locationLabel;
    private AlarmStatus status;
    private String handlerName;
    private String linkedTicketNo;
    private String resolutionNote;
    private boolean riderRead;
    private final Instant occurredAt;
    private Instant resolvedAt;

    private VehicleAlarm(String alarmId, String alarmNo, String vehicleId, String vehicleSn, String riderId,
                         AlarmType alarmType, AlarmSeverity severity, String detail, String locationLabel,
                         AlarmStatus status, String handlerName, String linkedTicketNo, String resolutionNote,
                         boolean riderRead, Instant occurredAt, Instant resolvedAt, long rowVersion) {
        super(rowVersion);
        this.alarmId = alarmId;
        this.alarmNo = alarmNo;
        this.vehicleId = vehicleId;
        this.vehicleSn = vehicleSn;
        this.riderId = riderId;
        this.alarmType = alarmType;
        this.severity = severity;
        this.detail = detail;
        this.locationLabel = locationLabel;
        this.status = status;
        this.handlerName = handlerName;
        this.linkedTicketNo = linkedTicketNo;
        this.resolutionNote = resolutionNote;
        this.riderRead = riderRead;
        this.occurredAt = occurredAt;
        this.resolvedAt = resolvedAt;
    }

    public static VehicleAlarm trigger(String vehicleId, String vehicleSn, String riderId,
                                       AlarmType type, String detail, String locationLabel) {
        VehicleAlarm alarm = new VehicleAlarm(
                IdGenerator.uuid("alm"), IdGenerator.datedNo("AL"),
                vehicleId, vehicleSn, riderId,
                type, type.defaultSeverity(), detail, locationLabel == null ? "未知位置" : locationLabel,
                AlarmStatus.WAIT, null, null, null, false, Instant.now(), null, 0L
        );
        alarm.registerEvent(GenericDomainEvent.of("AlarmTriggeredEvent", "VehicleAlarm", alarm.alarmId, "RULE_ENGINE",
                Map.of("alarmNo", alarm.alarmNo, "vehicleId", vehicleId, "vehicleSn", vehicleSn,
                        "alarmType", type.name(), "severity", type.defaultSeverity().name(), "detail", detail)));
        return alarm;
    }

    public static VehicleAlarm reconstitute(String alarmId, String alarmNo, String vehicleId, String vehicleSn,
                                            String riderId, AlarmType alarmType, AlarmSeverity severity,
                                            String detail, String locationLabel, AlarmStatus status,
                                            String handlerName, String linkedTicketNo, String resolutionNote,
                                            boolean riderRead, Instant occurredAt, Instant resolvedAt, long rowVersion) {
        return new VehicleAlarm(alarmId, alarmNo, vehicleId, vehicleSn, riderId, alarmType, severity, detail,
                locationLabel, status, handlerName, linkedTicketNo, resolutionNote, riderRead, occurredAt, resolvedAt, rowVersion);
    }

    public void accept(String handlerName, String operatorId) {
        this.status.assertCanTransitionTo(AlarmStatus.DOING);
        this.status = AlarmStatus.DOING;
        this.handlerName = handlerName;
        registerEvent(GenericDomainEvent.of("AlarmAcceptedEvent", "VehicleAlarm", alarmId, operatorId,
                Map.of("alarmNo", alarmNo, "handler", handlerName)));
    }

    public void linkTicket(String ticketNo, String handlerName, String operatorId) {
        if (this.status == AlarmStatus.WAIT) {
            this.status = AlarmStatus.DOING;
        }
        this.linkedTicketNo = ticketNo;
        if (handlerName != null && !handlerName.isBlank()) {
            this.handlerName = handlerName;
        }
        registerEvent(GenericDomainEvent.of("AlarmEscalatedToTicketEvent", "VehicleAlarm", alarmId, operatorId,
                Map.of("alarmNo", alarmNo, "ticketNo", ticketNo)));
    }

    public void resolve(String handlerName, String resolutionNote, String operatorId) {
        this.status.assertCanTransitionTo(AlarmStatus.DONE);
        this.status = AlarmStatus.DONE;
        this.handlerName = (handlerName == null || handlerName.isBlank()) ? "系统自动" : handlerName;
        this.resolutionNote = resolutionNote;
        this.resolvedAt = Instant.now();
        registerEvent(GenericDomainEvent.of("AlarmResolvedEvent", "VehicleAlarm", alarmId, operatorId,
                Map.of("alarmNo", alarmNo, "note", resolutionNote == null ? "" : resolutionNote)));
    }

    public void markRiderRead() {
        this.riderRead = true;
    }

    public String alarmId() { return alarmId; }
    public String alarmNo() { return alarmNo; }
    public String vehicleId() { return vehicleId; }
    public String vehicleSn() { return vehicleSn; }
    public String riderId() { return riderId; }
    public AlarmType alarmType() { return alarmType; }
    public AlarmSeverity severity() { return severity; }
    public String detail() { return detail; }
    public String locationLabel() { return locationLabel; }
    public AlarmStatus status() { return status; }
    public String handlerName() { return handlerName; }
    public String linkedTicketNo() { return linkedTicketNo; }
    public String resolutionNote() { return resolutionNote; }
    public boolean riderRead() { return riderRead; }
    public Instant occurredAt() { return occurredAt; }
    public Instant resolvedAt() { return resolvedAt; }
}
