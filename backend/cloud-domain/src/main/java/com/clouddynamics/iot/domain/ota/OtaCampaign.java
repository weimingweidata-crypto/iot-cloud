package com.clouddynamics.iot.domain.ota;

import com.clouddynamics.iot.common.domain.AggregateRoot;
import com.clouddynamics.iot.common.domain.GenericDomainEvent;
import com.clouddynamics.iot.common.error.DomainException;
import com.clouddynamics.iot.common.error.ErrorCode;
import com.clouddynamics.iot.common.util.IdGenerator;

import java.time.Instant;
import java.util.Map;

public class OtaCampaign extends AggregateRoot {
    public enum Status { RUNNING, PAUSED, COMPLETED, ROLLED_BACK }

    private final String campaignId;
    private final String campaignNo;
    private final String firmwareId;
    private final String firmwareDisplay;
    private final String targetScope;
    private final String rolloutStrategy;
    private final int totalCount;
    private int successCount;
    private int failedCount;
    private final String creatorName;
    private Status status;
    private final Instant createdAt;

    private OtaCampaign(String campaignId, String campaignNo, String firmwareId, String firmwareDisplay,
                        String targetScope, String rolloutStrategy, int totalCount, int successCount,
                        int failedCount, String creatorName, Status status, Instant createdAt, long rowVersion) {
        super(rowVersion);
        this.campaignId = campaignId;
        this.campaignNo = campaignNo;
        this.firmwareId = firmwareId;
        this.firmwareDisplay = firmwareDisplay;
        this.targetScope = targetScope;
        this.rolloutStrategy = rolloutStrategy;
        this.totalCount = Math.max(1, totalCount);
        this.successCount = Math.max(0, successCount);
        this.failedCount = Math.max(0, failedCount);
        this.creatorName = creatorName;
        this.status = status;
        this.createdAt = createdAt;
    }

    public static OtaCampaign launch(FirmwarePackage fw, String targetScope, String rolloutStrategy,
                                     int totalCount, String creatorName, String operatorId) {
        if (!fw.signatureVerified()) {
            throw new DomainException(ErrorCode.OTA_FIRMWARE_UNSIGNED,
                    "固件包 " + fw.fileName() + " 未通过签名校验，禁止创建灰度任务");
        }
        OtaCampaign c = new OtaCampaign(
                IdGenerator.uuid("ota"), IdGenerator.datedNo("T"),
                fw.firmwareId(), fw.targetComponent() + " " + fw.version(),
                targetScope, rolloutStrategy, totalCount, 0, 0,
                creatorName, Status.RUNNING, Instant.now(), 0L
        );
        c.registerEvent(GenericDomainEvent.of("OtaCampaignStartedEvent", "OtaCampaign", c.campaignId, operatorId,
                Map.of("campaignNo", c.campaignNo, "firmware", c.firmwareDisplay)));
        return c;
    }

    public static OtaCampaign reconstitute(String campaignId, String campaignNo, String firmwareId,
                                           String firmwareDisplay, String targetScope, String rolloutStrategy,
                                           int totalCount, int successCount, int failedCount, String creatorName,
                                           Status status, Instant createdAt, long rowVersion) {
        return new OtaCampaign(campaignId, campaignNo, firmwareId, firmwareDisplay, targetScope, rolloutStrategy,
                totalCount, successCount, failedCount, creatorName, status, createdAt, rowVersion);
    }

    public void pause(String operatorId) {
        if (this.status != Status.RUNNING) {
            throw new DomainException(ErrorCode.OTA_INVALID_TRANSITION, "Only RUNNING campaign can be paused");
        }
        this.status = Status.PAUSED;
        registerEvent(GenericDomainEvent.of("OtaCampaignPausedEvent", "OtaCampaign", campaignId, operatorId,
                Map.of("campaignNo", campaignNo)));
    }

    public void resume(String operatorId) {
        if (this.status != Status.PAUSED) {
            throw new DomainException(ErrorCode.OTA_INVALID_TRANSITION, "Only PAUSED campaign can be resumed");
        }
        this.status = Status.RUNNING;
        registerEvent(GenericDomainEvent.of("OtaCampaignResumedEvent", "OtaCampaign", campaignId, operatorId,
                Map.of("campaignNo", campaignNo)));
    }

    public void rollback(String operatorId) {
        if (this.status == Status.ROLLED_BACK) {
            throw new DomainException(ErrorCode.OTA_INVALID_TRANSITION, "Campaign already rolled back");
        }
        this.status = Status.ROLLED_BACK;
        registerEvent(GenericDomainEvent.of("OtaCampaignRolledBackEvent", "OtaCampaign", campaignId, operatorId,
                Map.of("campaignNo", campaignNo)));
    }

    public void recordSuccess() {
        this.successCount = Math.min(this.totalCount, this.successCount + 1);
        if (this.successCount >= this.totalCount && this.status == Status.RUNNING) {
            this.status = Status.COMPLETED;
        }
    }

    public void recordFailure() {
        this.failedCount += 1;
    }

    public double successRatePercent() {
        int attempted = successCount + failedCount;
        if (attempted == 0) return 100.0;
        return Math.round((successCount * 1000.0) / attempted) / 10.0;
    }

    public String campaignId() { return campaignId; }
    public String campaignNo() { return campaignNo; }
    public String firmwareId() { return firmwareId; }
    public String firmwareDisplay() { return firmwareDisplay; }
    public String targetScope() { return targetScope; }
    public String rolloutStrategy() { return rolloutStrategy; }
    public int totalCount() { return totalCount; }
    public int successCount() { return successCount; }
    public int failedCount() { return failedCount; }
    public String creatorName() { return creatorName; }
    public Status status() { return status; }
    public Instant createdAt() { return createdAt; }
}
