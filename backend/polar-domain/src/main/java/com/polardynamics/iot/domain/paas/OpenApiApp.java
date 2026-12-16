package com.polardynamics.iot.domain.paas;

import com.polardynamics.iot.common.domain.AggregateRoot;
import com.polardynamics.iot.common.error.DomainException;
import com.polardynamics.iot.common.error.ErrorCode;
import com.polardynamics.iot.common.util.IdGenerator;

import java.time.Instant;
import java.util.UUID;

/**
 * PaaS Open Platform Application Aggregate Root.
 */
public class OpenApiApp extends AggregateRoot {
    private final String appId;
    private final String appName;
    private final String partnerType; // DEALER_SAAS, FLEET_API, INSURANCE_UBI, GOV_REGULATOR
    private final String appKey;
    private String appSecret;
    private String webhookUrl;
    private int dailyQuota;
    private int todayCalls;
    private boolean active;
    private final Instant createdAt;

    private OpenApiApp(String appId, String appName, String partnerType, String appKey, String appSecret,
                       String webhookUrl, int dailyQuota, int todayCalls, boolean active, Instant createdAt, long rowVersion) {
        super(rowVersion);
        if (appName == null || appName.isBlank()) {
            throw new DomainException(ErrorCode.COMMON_BAD_REQUEST, "开放应用名称不能为空");
        }
        this.appId = appId;
        this.appName = appName.trim();
        this.partnerType = partnerType == null ? "FLEET_API" : partnerType;
        this.appKey = appKey;
        this.appSecret = appSecret;
        this.webhookUrl = webhookUrl == null ? "" : webhookUrl.trim();
        this.dailyQuota = Math.max(100, dailyQuota);
        this.todayCalls = Math.max(0, todayCalls);
        this.active = active;
        this.createdAt = createdAt;
    }

    public static OpenApiApp create(String appName, String partnerType, String webhookUrl, int dailyQuota) {
        String key = "pk_" + UUID.randomUUID().toString().replace("-", "").substring(0, 16);
        String secret = "sk_" + UUID.randomUUID().toString().replace("-", "");
        return new OpenApiApp(IdGenerator.uuid("oapp"), appName, partnerType, key, secret,
                webhookUrl, dailyQuota <= 0 ? 100000 : dailyQuota, 0, true, Instant.now(), 0L);
    }

    public static OpenApiApp reconstitute(String appId, String appName, String partnerType, String appKey,
                                          String appSecret, String webhookUrl, int dailyQuota, int todayCalls,
                                          boolean active, Instant createdAt, long rowVersion) {
        return new OpenApiApp(appId, appName, partnerType, appKey, appSecret, webhookUrl,
                dailyQuota, todayCalls, active, createdAt, rowVersion);
    }

    public void consumeCall() {
        if (!active) {
            throw new DomainException(ErrorCode.AUTH_FORBIDDEN_ROLE, "开放应用已停用");
        }
        if (todayCalls >= dailyQuota) {
            throw new DomainException(ErrorCode.COMMON_BAD_REQUEST, "已超出当日 API 调用配额 (" + dailyQuota + ")");
        }
        this.todayCalls += 1;
    }

    public void rotateSecret() {
        this.appSecret = "sk_" + UUID.randomUUID().toString().replace("-", "");
    }

    public void toggle(boolean enabled) {
        this.active = enabled;
    }

    public String appId() { return appId; }
    public String appName() { return appName; }
    public String partnerType() { return partnerType; }
    public String appKey() { return appKey; }
    public String appSecret() { return appSecret; }
    public String webhookUrl() { return webhookUrl; }
    public int dailyQuota() { return dailyQuota; }
    public int todayCalls() { return todayCalls; }
    public boolean active() { return active; }
    public Instant createdAt() { return createdAt; }
}
