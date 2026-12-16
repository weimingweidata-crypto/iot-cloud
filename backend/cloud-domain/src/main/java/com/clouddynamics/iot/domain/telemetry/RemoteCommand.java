package com.clouddynamics.iot.domain.telemetry;

import com.clouddynamics.iot.common.domain.AggregateRoot;
import com.clouddynamics.iot.common.domain.GenericDomainEvent;
import com.clouddynamics.iot.common.util.IdGenerator;

import java.time.Instant;
import java.util.Map;

public class RemoteCommand extends AggregateRoot {
    private final String commandId;
    private final String vehicleId;
    private final String vehicleSn;
    private final CommandType commandType;
    private final CommandRiskLevel riskLevel;
    private final String idempotencyKey;
    private final String issuerId;
    private final String issuerName;
    private final String approvalCode;
    private CommandStatus status;
    private String ackMessage;
    private final Instant createdAt;
    private Instant ackAt;

    private RemoteCommand(String commandId, String vehicleId, String vehicleSn, CommandType commandType,
                          CommandRiskLevel riskLevel, String idempotencyKey, String issuerId, String issuerName,
                          String approvalCode, CommandStatus status, String ackMessage,
                          Instant createdAt, Instant ackAt, long rowVersion) {
        super(rowVersion);
        this.commandId = commandId;
        this.vehicleId = vehicleId;
        this.vehicleSn = vehicleSn;
        this.commandType = commandType;
        this.riskLevel = riskLevel;
        this.idempotencyKey = idempotencyKey;
        this.issuerId = issuerId;
        this.issuerName = issuerName;
        this.approvalCode = approvalCode;
        this.status = status;
        this.ackMessage = ackMessage;
        this.createdAt = createdAt;
        this.ackAt = ackAt;
    }

    public static RemoteCommand issue(VehicleShadow shadow, CommandType type, String idempotencyKey,
                                      String issuerId, String issuerName, String approvalCode,
                                      CommandExecutionPolicy policy, Instant now) {
        Instant ts = now == null ? Instant.now() : now;
        policy.validate(shadow, type, approvalCode, ts);
        String idem = (idempotencyKey == null || idempotencyKey.isBlank()) ? IdGenerator.uuid("idem") : idempotencyKey.trim();
        RemoteCommand cmd = new RemoteCommand(
                IdGenerator.uuid("cmd"), shadow.vehicleId(), shadow.vehicleSn(),
                type, type.riskLevel(), idem, issuerId, issuerName,
                approvalCode, CommandStatus.DISPATCHED, "Dispatched to device gateway",
                ts, null, 0L
        );
        cmd.registerEvent(GenericDomainEvent.of("RemoteCommandIssuedEvent", "RemoteCommand", cmd.commandId, issuerId,
                Map.of("vehicleId", shadow.vehicleId(), "vehicleSn", shadow.vehicleSn(),
                        "commandType", type.name(), "riskLevel", type.riskLevel().name())));
        return cmd;
    }

    public static RemoteCommand reconstitute(String commandId, String vehicleId, String vehicleSn, CommandType commandType,
                                             CommandRiskLevel riskLevel, String idempotencyKey, String issuerId,
                                             String issuerName, String approvalCode, CommandStatus status,
                                             String ackMessage, Instant createdAt, Instant ackAt, long rowVersion) {
        return new RemoteCommand(commandId, vehicleId, vehicleSn, commandType, riskLevel, idempotencyKey,
                issuerId, issuerName, approvalCode, status, ackMessage, createdAt, ackAt, rowVersion);
    }

    public void acknowledgeSuccess(String message) {
        this.status = CommandStatus.ACK_SUCCESS;
        this.ackMessage = (message == null || message.isBlank()) ? "设备 ACK 成功" : message;
        this.ackAt = Instant.now();
        registerEvent(GenericDomainEvent.of("RemoteCommandCompletedEvent", "RemoteCommand", commandId, issuerId,
                Map.of("vehicleId", vehicleId, "commandType", commandType.name(), "status", status.name())));
    }

    public void markFailed(String reason) {
        this.status = CommandStatus.FAILED;
        this.ackMessage = reason == null ? "执行失败" : reason;
        this.ackAt = Instant.now();
    }

    public String commandId() { return commandId; }
    public String vehicleId() { return vehicleId; }
    public String vehicleSn() { return vehicleSn; }
    public CommandType commandType() { return commandType; }
    public CommandRiskLevel riskLevel() { return riskLevel; }
    public String idempotencyKey() { return idempotencyKey; }
    public String issuerId() { return issuerId; }
    public String issuerName() { return issuerName; }
    public String approvalCode() { return approvalCode; }
    public CommandStatus status() { return status; }
    public String ackMessage() { return ackMessage; }
    public Instant createdAt() { return createdAt; }
    public Instant ackAt() { return ackAt; }
}
