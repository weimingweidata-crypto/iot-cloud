package com.polardynamics.iot.domain.ota;

import java.util.List;
import java.util.Map;
import java.util.Optional;

public interface OtaRepository {
    FirmwarePackage saveFirmware(FirmwarePackage fw);
    Optional<FirmwarePackage> findFirmwareById(String firmwareId);
    List<FirmwarePackage> findAllFirmwares();

    OtaCampaign saveCampaign(OtaCampaign campaign);
    Optional<OtaCampaign> findCampaignById(String campaignId);
    List<OtaCampaign> findAllCampaigns();

    void recordUpgradeLog(String campaignId, String vehicleId, String vehicleSn, String status, String failureReason);
    Map<String, Long> countFailureReasons();
}
