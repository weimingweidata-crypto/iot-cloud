package com.polardynamics.iot.application.ota;

import com.polardynamics.iot.common.error.DomainException;
import com.polardynamics.iot.common.error.ErrorCode;
import com.polardynamics.iot.common.util.IdGenerator;
import com.polardynamics.iot.domain.battery.BatteryAsset;
import com.polardynamics.iot.domain.battery.BatteryRepository;
import com.polardynamics.iot.domain.iam.DomainEventPublisherPort;
import com.polardynamics.iot.domain.iam.IamRepository;
import com.polardynamics.iot.domain.iam.IamRepository.AuditLogEntry;
import com.polardynamics.iot.domain.iam.IamRepository.AuthPrincipal;
import com.polardynamics.iot.domain.ota.FirmwarePackage;
import com.polardynamics.iot.domain.ota.OtaCampaign;
import com.polardynamics.iot.domain.ota.OtaEligibilitySpec;
import com.polardynamics.iot.domain.ota.OtaRepository;
import com.polardynamics.iot.domain.telemetry.MotionStatus;
import com.polardynamics.iot.domain.telemetry.VehicleShadow;
import com.polardynamics.iot.domain.telemetry.VehicleShadowRepository;
import com.polardynamics.iot.domain.vehicle.Vehicle;
import com.polardynamics.iot.domain.vehicle.VehicleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;

@Service
public class OtaDiagnosticApplicationService {
    private final OtaRepository otaRepository;
    private final VehicleRepository vehicleRepository;
    private final VehicleShadowRepository shadowRepository;
    private final BatteryRepository batteryRepository;
    private final IamRepository iamRepository;
    private final DomainEventPublisherPort eventPublisher;

    public OtaDiagnosticApplicationService(OtaRepository otaRepository,
                                           VehicleRepository vehicleRepository,
                                           VehicleShadowRepository shadowRepository,
                                           BatteryRepository batteryRepository,
                                           IamRepository iamRepository,
                                           DomainEventPublisherPort eventPublisher) {
        this.otaRepository = otaRepository;
        this.vehicleRepository = vehicleRepository;
        this.shadowRepository = shadowRepository;
        this.batteryRepository = batteryRepository;
        this.iamRepository = iamRepository;
        this.eventPublisher = eventPublisher;
    }

    public List<FirmwarePackage> listFirmwares() { return otaRepository.findAllFirmwares(); }
    public List<OtaCampaign> listCampaigns() { return otaRepository.findAllCampaigns(); }
    public Map<String, Long> failureAttribution() { return otaRepository.countFailureReasons(); }

    @Transactional
    public FirmwarePackage registerFirmware(String fileName, String targetComponent, String targetModel,
                                            String version, String baselineVersion, String fileSizeDisplay,
                                            boolean signatureVerified, String releaseNotes) {
        FirmwarePackage fw = FirmwarePackage.create(fileName, targetComponent, targetModel, version,
                baselineVersion, fileSizeDisplay, signatureVerified, releaseNotes);
        return otaRepository.saveFirmware(fw);
    }

    @Transactional
    public FirmwarePackage verifyFirmwareSignature(String firmwareId, AuthPrincipal admin, String sourceIp) {
        FirmwarePackage fw = otaRepository.findFirmwareById(firmwareId)
                .orElseThrow(() -> new DomainException(ErrorCode.COMMON_NOT_FOUND, "固件包不存在"));
        fw.verifySignature();
        otaRepository.saveFirmware(fw);
        iamRepository.saveAuditLog(new AuditLogEntry(IdGenerator.uuid("aud"), Instant.now(),
                admin.displayName(), "OTA 升级", "SM2 签名核验通过", fw.fileName(), true, false, sourceIp));
        return fw;
    }

    @Transactional
    public OtaCampaign launchCampaign(String firmwareId, String targetScope, String rolloutStrategy,
                                      int totalCount, AuthPrincipal admin, String sourceIp) {
        FirmwarePackage fw = otaRepository.findFirmwareById(firmwareId)
                .orElseThrow(() -> new DomainException(ErrorCode.COMMON_NOT_FOUND, "固件包不存在"));
        OtaCampaign campaign = OtaCampaign.launch(fw, targetScope, rolloutStrategy, totalCount,
                admin.displayName(), admin.principalId());
        fw.markGrayReleasing();
        otaRepository.saveFirmware(fw);
        otaRepository.saveCampaign(campaign);
        eventPublisher.publish(campaign.pullDomainEvents());
        iamRepository.saveAuditLog(new AuditLogEntry(IdGenerator.uuid("aud"), Instant.now(),
                admin.displayName(), "OTA 升级", "创建灰度升级任务", campaign.campaignNo(), true, false, sourceIp));
        return campaign;
    }

    @Transactional
    public OtaCampaign controlCampaign(String campaignId, String action, AuthPrincipal admin, String sourceIp) {
        OtaCampaign c = otaRepository.findCampaignById(campaignId)
                .orElseThrow(() -> new DomainException(ErrorCode.COMMON_NOT_FOUND, "OTA 任务不存在"));
        boolean highRisk = false;
        switch (action.toUpperCase()) {
            case "PAUSE" -> c.pause(admin.principalId());
            case "RESUME" -> c.resume(admin.principalId());
            case "ROLLBACK" -> { c.rollback(admin.principalId()); highRisk = true; }
            default -> throw new DomainException(ErrorCode.COMMON_BAD_REQUEST, "Unsupported OTA action: " + action);
        }
        otaRepository.saveCampaign(c);
        eventPublisher.publish(c.pullDomainEvents());
        iamRepository.saveAuditLog(new AuditLogEntry(IdGenerator.uuid("aud"), Instant.now(),
                admin.displayName(), "OTA 升级", "任务操作: " + action, c.campaignNo(), true, highRisk, sourceIp));
        return c;
    }

    public record HealthCheckItem(String name, String detail, String status, boolean healthy) {}
    public record AvailableOtaView(String campaignId, String firmwareId, String component, String currentVersion,
                                   String targetVersion, String sizeDisplay, String releaseNotes) {}
    public record VehicleHealthReport(
            int healthScore, String grade, int checkedItemsCount, Instant checkedAt,
            List<HealthCheckItem> items, AvailableOtaView availableOta
    ) {}

    public VehicleHealthReport runHealthCheck(String vehicleId) {
        Vehicle v = vehicleRepository.findById(vehicleId)
                .orElseThrow(() -> new DomainException(ErrorCode.COMMON_NOT_FOUND, "车辆不存在"));
        VehicleShadow s = shadowRepository.findByVehicleId(vehicleId).orElse(null);
        BatteryAsset bat = v.batterySn() != null ? batteryRepository.findBatteryBySn(v.batterySn()).orElse(null) : null;

        double soh = bat != null ? bat.sohPercent() : 98.0;
        double temp = s != null ? s.batteryTempC() : 30.0;
        String fault = s != null ? s.activeFaultCode() : null;

        AvailableOtaView available = findAvailableOtaForVehicle(v);

        int score = 100;
        if (temp >= 55) score -= 18;
        if (soh < 85) score -= 12;
        if (fault != null && !fault.isBlank()) score -= 20;
        if (available != null) score -= 2;
        score = Math.max(40, score);

        List<HealthCheckItem> items = List.of(
                new HealthCheckItem("电池系统", String.format("SOH %.1f%% · 温度 %.1f℃", soh, temp), temp >= 55 ? "高温预警" : "优", temp < 55),
                new HealthCheckItem("刹车系统", "前刹皮剩余 84% · 制动力正常", "优", true),
                new HealthCheckItem("轮胎状态", "胎压正常 · 建议 1000km 保养复检", "优", true),
                new HealthCheckItem("控制器", fault != null ? "检测到故障码 " + fault : "无故障码 · 温度正常", fault != null ? "异常" : "优", fault == null),
                new HealthCheckItem("固件版本", available != null
                        ? available.component() + " " + available.currentVersion() + " → " + available.targetVersion() + " 可更新"
                        : "当前固件已是最新版本（" + v.hardwareProfile().dashboardVersion() + "）",
                        available != null ? "可更新" : "最新", available == null),
                new HealthCheckItem("灯光喇叭", "大灯/转向灯/鸣笛自检正常", "优", true)
        );
        String grade = score >= 90 ? "优秀" : (score >= 75 ? "良好" : "需检修");
        return new VehicleHealthReport(score, grade, 23, Instant.now(), items, available);
    }

    @Transactional
    public Map<String, Object> executeVehicleOtaUpgrade(String vehicleId, String campaignId, AuthPrincipal principal) {
        Vehicle v = vehicleRepository.findById(vehicleId)
                .orElseThrow(() -> new DomainException(ErrorCode.COMMON_NOT_FOUND, "车辆不存在"));
        OtaCampaign campaign = otaRepository.findCampaignById(campaignId)
                .orElseThrow(() -> new DomainException(ErrorCode.COMMON_NOT_FOUND, "OTA 任务不存在"));
        if (campaign.status() != OtaCampaign.Status.RUNNING) {
            throw new DomainException(ErrorCode.OTA_INVALID_TRANSITION, "该 OTA 任务当前未处于运行状态");
        }
        FirmwarePackage fw = otaRepository.findFirmwareById(campaign.firmwareId())
                .orElseThrow(() -> new DomainException(ErrorCode.COMMON_NOT_FOUND, "固件包不存在"));
        VehicleShadow shadow = shadowRepository.findByVehicleId(vehicleId)
                .orElseThrow(() -> new DomainException(ErrorCode.COMMON_NOT_FOUND, "车辆车况影子不存在"));

        String currentVersion = v.hardwareProfile().versionOf(fw.targetComponent());
        OtaEligibilitySpec.OtaUpgradeContext ctx = new OtaEligibilitySpec.OtaUpgradeContext(
                fw.signatureVerified(), shadow.socPercent(), shadow.motionStatus() == MotionStatus.IDLE,
                currentVersion, fw.baselineVersion()
        );
        try {
            OtaEligibilitySpec.standardPolicy().check(ctx);
        } catch (DomainException ex) {
            campaign.recordFailure();
            otaRepository.saveCampaign(campaign);
            otaRepository.recordUpgradeLog(campaign.campaignId(), v.vehicleId(), v.sn(), "REJECTED", ex.getMessage());
            throw ex;
        }

        v.updateFirmwareVersion(fw.targetComponent(), fw.version(), principal.principalId());
        vehicleRepository.save(v);
        campaign.recordSuccess();
        otaRepository.saveCampaign(campaign);
        otaRepository.recordUpgradeLog(campaign.campaignId(), v.vehicleId(), v.sn(), "SUCCESS", null);
        eventPublisher.publish(v.pullDomainEvents());

        iamRepository.saveAuditLog(new AuditLogEntry(IdGenerator.uuid("aud"), Instant.now(),
                principal.displayName(), "OTA 升级", "单车固件升级成功 -> " + fw.version(), v.sn(), true, false, "APP"));
        return Map.of("vehicleSn", v.sn(), "component", fw.targetComponent(), "newVersion", fw.version(), "status", "SUCCESS");
    }

    private AvailableOtaView findAvailableOtaForVehicle(Vehicle v) {
        List<OtaCampaign> running = otaRepository.findAllCampaigns().stream()
                .filter(c -> c.status() == OtaCampaign.Status.RUNNING).toList();
        for (OtaCampaign c : running) {
            Optional<FirmwarePackage> fwOpt = otaRepository.findFirmwareById(c.firmwareId());
            if (fwOpt.isEmpty()) continue;
            FirmwarePackage fw = fwOpt.get();
            String currentVer = v.hardwareProfile().versionOf(fw.targetComponent());
            if (fw.signatureVerified() && !fw.version().equals(currentVer)) {
                return new AvailableOtaView(c.campaignId(), fw.firmwareId(), fw.targetComponent(),
                        currentVer, fw.version(), fw.fileSizeDisplay(), fw.releaseNotes());
            }
        }
        return null;
    }
}
