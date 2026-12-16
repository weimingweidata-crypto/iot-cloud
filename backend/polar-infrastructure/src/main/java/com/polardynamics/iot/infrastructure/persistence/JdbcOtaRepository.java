package com.polardynamics.iot.infrastructure.persistence;

import com.polardynamics.iot.domain.ota.FirmwarePackage;
import com.polardynamics.iot.domain.ota.OtaCampaign;
import com.polardynamics.iot.domain.ota.OtaRepository;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.Timestamp;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Repository
public class JdbcOtaRepository implements OtaRepository {
    private final JdbcTemplate jdbc;

    public JdbcOtaRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public FirmwarePackage saveFirmware(FirmwarePackage fw) {
        jdbc.update("""
                INSERT INTO firmware_package (firmware_id, file_name, target_component, target_model, version,
                    baseline_version, file_size_display, signature_verified, release_notes, status, published_at, row_version)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
                ON CONFLICT (firmware_id) DO UPDATE SET signature_verified = EXCLUDED.signature_verified,
                    status = EXCLUDED.status, row_version = firmware_package.row_version + 1
                """, fw.firmwareId(), fw.fileName(), fw.targetComponent(), fw.targetModel(), fw.version(),
                fw.baselineVersion(), fw.fileSizeDisplay(), fw.signatureVerified(), fw.releaseNotes(),
                fw.status().name(), Timestamp.from(fw.publishedAt()));
        return findFirmwareById(fw.firmwareId()).orElse(fw);
    }

    @Override
    public Optional<FirmwarePackage> findFirmwareById(String firmwareId) {
        return jdbc.query("SELECT * FROM firmware_package WHERE firmware_id = ?", (rs, i) -> FirmwarePackage.reconstitute(
                rs.getString("firmware_id"), rs.getString("file_name"), rs.getString("target_component"),
                rs.getString("target_model"), rs.getString("version"), rs.getString("baseline_version"),
                rs.getString("file_size_display"), rs.getBoolean("signature_verified"), rs.getString("release_notes"),
                FirmwarePackage.Status.valueOf(rs.getString("status")), rs.getTimestamp("published_at").toInstant(),
                rs.getLong("row_version")), firmwareId).stream().findFirst();
    }

    @Override
    public List<FirmwarePackage> findAllFirmwares() {
        return jdbc.query("SELECT * FROM firmware_package ORDER BY published_at DESC", (rs, i) -> FirmwarePackage.reconstitute(
                rs.getString("firmware_id"), rs.getString("file_name"), rs.getString("target_component"),
                rs.getString("target_model"), rs.getString("version"), rs.getString("baseline_version"),
                rs.getString("file_size_display"), rs.getBoolean("signature_verified"), rs.getString("release_notes"),
                FirmwarePackage.Status.valueOf(rs.getString("status")), rs.getTimestamp("published_at").toInstant(),
                rs.getLong("row_version")));
    }

    @Override
    public OtaCampaign saveCampaign(OtaCampaign c) {
        jdbc.update("""
                INSERT INTO ota_campaign (campaign_id, campaign_no, firmware_id, firmware_display, target_scope,
                    rollout_strategy, total_count, success_count, failed_count, creator_name, status, created_at, row_version)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
                ON CONFLICT (campaign_id) DO UPDATE SET success_count = EXCLUDED.success_count,
                    failed_count = EXCLUDED.failed_count, status = EXCLUDED.status,
                    row_version = ota_campaign.row_version + 1
                """, c.campaignId(), c.campaignNo(), c.firmwareId(), c.firmwareDisplay(), c.targetScope(),
                c.rolloutStrategy(), c.totalCount(), c.successCount(), c.failedCount(), c.creatorName(),
                c.status().name(), Timestamp.from(c.createdAt()));
        return findCampaignById(c.campaignId()).orElse(c);
    }

    @Override
    public Optional<OtaCampaign> findCampaignById(String campaignId) {
        return jdbc.query("SELECT * FROM ota_campaign WHERE campaign_id = ?", (rs, i) -> OtaCampaign.reconstitute(
                rs.getString("campaign_id"), rs.getString("campaign_no"), rs.getString("firmware_id"),
                rs.getString("firmware_display"), rs.getString("target_scope"), rs.getString("rollout_strategy"),
                rs.getInt("total_count"), rs.getInt("success_count"), rs.getInt("failed_count"),
                rs.getString("creator_name"), OtaCampaign.Status.valueOf(rs.getString("status")),
                rs.getTimestamp("created_at").toInstant(), rs.getLong("row_version")), campaignId).stream().findFirst();
    }

    @Override
    public List<OtaCampaign> findAllCampaigns() {
        return jdbc.query("SELECT * FROM ota_campaign ORDER BY created_at DESC", (rs, i) -> OtaCampaign.reconstitute(
                rs.getString("campaign_id"), rs.getString("campaign_no"), rs.getString("firmware_id"),
                rs.getString("firmware_display"), rs.getString("target_scope"), rs.getString("rollout_strategy"),
                rs.getInt("total_count"), rs.getInt("success_count"), rs.getInt("failed_count"),
                rs.getString("creator_name"), OtaCampaign.Status.valueOf(rs.getString("status")),
                rs.getTimestamp("created_at").toInstant(), rs.getLong("row_version")));
    }

    @Override
    public void recordUpgradeLog(String campaignId, String vehicleId, String vehicleSn, String status, String failureReason) {
        jdbc.update("INSERT INTO ota_upgrade_log (campaign_id, vehicle_id, vehicle_sn, status, failure_reason) VALUES (?, ?, ?, ?, ?)",
                campaignId, vehicleId, vehicleSn, status, failureReason);
    }

    @Override
    public Map<String, Long> countFailureReasons() {
        Map<String, Long> result = new LinkedHashMap<>();
        jdbc.query("SELECT failure_reason, COUNT(*) AS cnt FROM ota_upgrade_log WHERE failure_reason IS NOT NULL GROUP BY failure_reason ORDER BY cnt DESC",
                rs -> { result.put(rs.getString("failure_reason"), rs.getLong("cnt")); });
        return result;
    }
}
