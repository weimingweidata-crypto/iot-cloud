package com.polardynamics.iot.domain.aftersales;

import com.polardynamics.iot.common.domain.AggregateRoot;
import com.polardynamics.iot.common.domain.GenericDomainEvent;
import com.polardynamics.iot.common.error.DomainException;
import com.polardynamics.iot.common.error.ErrorCode;
import com.polardynamics.iot.common.util.IdGenerator;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;

public class ServiceTicket extends AggregateRoot {
    public enum Type { REPAIR, MAINTENANCE, WARRANTY_CLAIM, ACCIDENT }
    public enum Status { WAIT_DISPATCH, REPAIRING, WAIT_QC, CLOSED }

    private final String ticketId;
    private final String ticketNo;
    private final Type type;
    private final String vehicleId;
    private final String vehicleSn;
    private final String riderId;
    private final String description;
    private String storeId;
    private String storeName;
    private String engineerName;
    private final String linkedAlarmNo;
    private Status status;
    private String diagnosisNote;
    private Integer rating; // 1..5
    private final Instant slaDeadline;
    private final Instant createdAt;
    private Instant closedAt;

    private ServiceTicket(String ticketId, String ticketNo, Type type, String vehicleId, String vehicleSn,
                          String riderId, String description, String storeId, String storeName, String engineerName,
                          String linkedAlarmNo, Status status, String diagnosisNote, Integer rating,
                          Instant slaDeadline, Instant createdAt, Instant closedAt, long rowVersion) {
        super(rowVersion);
        this.ticketId = ticketId;
        this.ticketNo = ticketNo;
        this.type = type;
        this.vehicleId = vehicleId;
        this.vehicleSn = vehicleSn;
        this.riderId = riderId;
        this.description = description;
        this.storeId = storeId;
        this.storeName = storeName;
        this.engineerName = engineerName;
        this.linkedAlarmNo = linkedAlarmNo;
        this.status = status;
        this.diagnosisNote = diagnosisNote;
        this.rating = rating;
        this.slaDeadline = slaDeadline;
        this.createdAt = createdAt;
        this.closedAt = closedAt;
    }

    public static ServiceTicket create(Type type, String vehicleId, String vehicleSn, String riderId,
                                       String description, String storeId, String storeName,
                                       String linkedAlarmNo, String operatorId) {
        if (description == null || description.isBlank()) {
            throw new DomainException(ErrorCode.COMMON_BAD_REQUEST, "Ticket description is required");
        }
        Instant now = Instant.now();
        int slaHours = (type == Type.REPAIR || type == Type.ACCIDENT) ? 6 : 24;
        ServiceTicket t = new ServiceTicket(
                IdGenerator.uuid("tkt"), IdGenerator.datedNo("WO"),
                type, vehicleId, vehicleSn, riderId, description.trim(),
                storeId, storeName, null, linkedAlarmNo,
                Status.WAIT_DISPATCH, null, null, now.plus(Duration.ofHours(slaHours)),
                now, null, 0L
        );
        t.registerEvent(GenericDomainEvent.of("TicketCreatedEvent", "ServiceTicket", t.ticketId, operatorId,
                Map.of("ticketNo", t.ticketNo, "vehicleId", vehicleId, "vehicleSn", vehicleSn, "type", type.name())));
        return t;
    }

    public static ServiceTicket reconstitute(String ticketId, String ticketNo, Type type, String vehicleId,
                                             String vehicleSn, String riderId, String description, String storeId,
                                             String storeName, String engineerName, String linkedAlarmNo,
                                             Status status, String diagnosisNote, Integer rating, Instant slaDeadline,
                                             Instant createdAt, Instant closedAt, long rowVersion) {
        return new ServiceTicket(ticketId, ticketNo, type, vehicleId, vehicleSn, riderId, description,
                storeId, storeName, engineerName, linkedAlarmNo, status, diagnosisNote, rating,
                slaDeadline, createdAt, closedAt, rowVersion);
    }

    public void dispatch(String storeId, String storeName, String engineerName, String operatorId) {
        if (this.status != Status.WAIT_DISPATCH) {
            throw new DomainException(ErrorCode.TICKET_INVALID_TRANSITION, "Only WAIT_DISPATCH ticket can be dispatched");
        }
        this.storeId = storeId;
        this.storeName = storeName;
        this.engineerName = engineerName;
        this.status = Status.REPAIRING;
        registerEvent(GenericDomainEvent.of("TicketDispatchedEvent", "ServiceTicket", ticketId, operatorId,
                Map.of("ticketNo", ticketNo, "vehicleId", vehicleId, "engineer", engineerName)));
    }

    public void submitForQc(String diagnosisNote, String operatorId) {
        if (this.status != Status.REPAIRING) {
            throw new DomainException(ErrorCode.TICKET_INVALID_TRANSITION, "Only REPAIRING ticket can enter WAIT_QC");
        }
        this.diagnosisNote = diagnosisNote;
        this.status = Status.WAIT_QC;
        registerEvent(GenericDomainEvent.of("TicketSubmittedQcEvent", "ServiceTicket", ticketId, operatorId,
                Map.of("ticketNo", ticketNo)));
    }

    public void close(String note, String operatorId) {
        if (this.status != Status.WAIT_QC && this.status != Status.REPAIRING) {
            throw new DomainException(ErrorCode.TICKET_INVALID_TRANSITION, "Ticket must be REPAIRING or WAIT_QC to close");
        }
        if (note != null && !note.isBlank()) {
            this.diagnosisNote = note;
        }
        this.status = Status.CLOSED;
        this.closedAt = Instant.now();
        registerEvent(GenericDomainEvent.of("TicketClosedEvent", "ServiceTicket", ticketId, operatorId,
                Map.of("ticketNo", ticketNo, "vehicleId", vehicleId)));
    }

    public void rate(int score) {
        if (this.status != Status.CLOSED) {
            throw new DomainException(ErrorCode.TICKET_INVALID_TRANSITION, "Only CLOSED ticket can be rated");
        }
        if (score < 1 || score > 5) {
            throw new DomainException(ErrorCode.TICKET_INVALID_RATING);
        }
        this.rating = score;
    }

    public String ticketId() { return ticketId; }
    public String ticketNo() { return ticketNo; }
    public Type type() { return type; }
    public String vehicleId() { return vehicleId; }
    public String vehicleSn() { return vehicleSn; }
    public String riderId() { return riderId; }
    public String description() { return description; }
    public String storeId() { return storeId; }
    public String storeName() { return storeName; }
    public String engineerName() { return engineerName; }
    public String linkedAlarmNo() { return linkedAlarmNo; }
    public Status status() { return status; }
    public String diagnosisNote() { return diagnosisNote; }
    public Integer rating() { return rating; }
    public Instant slaDeadline() { return slaDeadline; }
    public Instant createdAt() { return createdAt; }
    public Instant closedAt() { return closedAt; }
}
