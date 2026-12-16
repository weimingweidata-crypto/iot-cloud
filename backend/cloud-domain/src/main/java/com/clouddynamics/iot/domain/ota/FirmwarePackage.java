package com.clouddynamics.iot.domain.ota;

import com.clouddynamics.iot.common.domain.AggregateRoot;
import com.clouddynamics.iot.common.error.DomainException;
import com.clouddynamics.iot.common.error.ErrorCode;
import com.clouddynamics.iot.common.util.IdGenerator;

import java.time.Instant;

public class FirmwarePackage extends AggregateRoot {
    public enum Status { DRAFT, SIGNED_READY, GRAY_RELEASING, RELEASED }

    private final String firmwareId;
    private final String fileName;
    private final String targetComponent; // DASHBOARD, TBOX, BMS, CONTROLLER
    private final String targetModel;
    private final String version;
    private final String baselineVersion;
    private final String fileSizeDisplay;
    private boolean signatureVerified;
    private String releaseNotes;
    private Status status;
    private final Instant publishedAt;

    private FirmwarePackage(String firmwareId, String fileName, String targetComponent, String targetModel,
                            String version, String baselineVersion, String fileSizeDisplay, boolean signatureVerified,
                            String releaseNotes, Status status, Instant publishedAt, long rowVersion) {
        super(rowVersion);
        this.firmwareId = firmwareId;
        this.fileName = fileName;
        this.targetComponent = targetComponent;
        this.targetModel = targetModel;
        this.version = version;
        this.baselineVersion = baselineVersion;
        this.fileSizeDisplay = fileSizeDisplay;
        this.signatureVerified = signatureVerified;
        this.releaseNotes = releaseNotes;
        this.status = status;
        this.publishedAt = publishedAt;
    }

    public static FirmwarePackage create(String fileName, String targetComponent, String targetModel,
                                         String version, String baselineVersion, String fileSizeDisplay,
                                         boolean signatureVerified, String releaseNotes) {
        return new FirmwarePackage(IdGenerator.uuid("fw"), fileName, targetComponent.toUpperCase(),
                targetModel, version, baselineVersion, fileSizeDisplay, signatureVerified, releaseNotes,
                signatureVerified ? Status.SIGNED_READY : Status.DRAFT, Instant.now(), 0L);
    }

    public static FirmwarePackage reconstitute(String firmwareId, String fileName, String targetComponent,
                                               String targetModel, String version, String baselineVersion,
                                               String fileSizeDisplay, boolean signatureVerified, String releaseNotes,
                                               Status status, Instant publishedAt, long rowVersion) {
        return new FirmwarePackage(firmwareId, fileName, targetComponent, targetModel, version, baselineVersion,
                fileSizeDisplay, signatureVerified, releaseNotes, status, publishedAt, rowVersion);
    }

    public void verifySignature() {
        this.signatureVerified = true;
        if (this.status == Status.DRAFT) {
            this.status = Status.SIGNED_READY;
        }
    }

    public void markGrayReleasing() {
        if (!this.signatureVerified) {
            throw new DomainException(ErrorCode.OTA_FIRMWARE_UNSIGNED);
        }
        this.status = Status.GRAY_RELEASING;
    }

    public String firmwareId() { return firmwareId; }
    public String fileName() { return fileName; }
    public String targetComponent() { return targetComponent; }
    public String targetModel() { return targetModel; }
    public String version() { return version; }
    public String baselineVersion() { return baselineVersion; }
    public String fileSizeDisplay() { return fileSizeDisplay; }
    public boolean signatureVerified() { return signatureVerified; }
    public String releaseNotes() { return releaseNotes; }
    public Status status() { return status; }
    public Instant publishedAt() { return publishedAt; }
}
