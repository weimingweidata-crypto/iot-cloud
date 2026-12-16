package com.clouddynamics.iot.application.growth;

import com.clouddynamics.iot.common.error.DomainException;
import com.clouddynamics.iot.common.error.ErrorCode;
import com.clouddynamics.iot.common.util.IdGenerator;
import com.clouddynamics.iot.common.util.PrivacyMasker;
import com.clouddynamics.iot.domain.aftersales.AftersalesRepository;
import com.clouddynamics.iot.domain.aftersales.ServiceTicket;
import com.clouddynamics.iot.domain.alarm.VehicleAlarm;
import com.clouddynamics.iot.domain.alarm.VehicleAlarmRepository;
import com.clouddynamics.iot.domain.battery.BatteryAsset;
import com.clouddynamics.iot.domain.battery.BatteryRepository;
import com.clouddynamics.iot.domain.growth.DigitalKey;
import com.clouddynamics.iot.domain.growth.FamilyMember;
import com.clouddynamics.iot.domain.growth.GrowthAndPlatformRepository;
import com.clouddynamics.iot.domain.growth.GrowthAndPlatformRepository.*;
import com.clouddynamics.iot.domain.iam.IamRepository;
import com.clouddynamics.iot.domain.iam.IamRepository.AuditLogEntry;
import com.clouddynamics.iot.domain.iam.IamRepository.AuthPrincipal;
import com.clouddynamics.iot.domain.iam.IamRepository.RiderAccount;
import com.clouddynamics.iot.domain.paas.OpenApiApp;
import com.clouddynamics.iot.domain.telemetry.VehicleShadow;
import com.clouddynamics.iot.domain.telemetry.VehicleShadowRepository;
import com.clouddynamics.iot.domain.vehicle.Vehicle;
import com.clouddynamics.iot.domain.vehicle.VehicleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class GrowthAndInnovationApplicationService {
    private final GrowthAndPlatformRepository repo;
    private final IamRepository iamRepo;
    private final VehicleRepository vehicleRepo;
    private final VehicleShadowRepository shadowRepo;
    private final VehicleAlarmRepository alarmRepo;
    private final BatteryRepository batteryRepo;
    private final AftersalesRepository aftersalesRepo;

    public GrowthAndInnovationApplicationService(GrowthAndPlatformRepository repo,
                                                 IamRepository iamRepo,
                                                 VehicleRepository vehicleRepo,
                                                 VehicleShadowRepository shadowRepo,
                                                 VehicleAlarmRepository alarmRepo,
                                                 BatteryRepository batteryRepo,
                                                 AftersalesRepository aftersalesRepo) {
        this.repo = repo;
        this.iamRepo = iamRepo;
        this.vehicleRepo = vehicleRepo;
        this.shadowRepo = shadowRepo;
        this.alarmRepo = alarmRepo;
        this.batteryRepo = batteryRepo;
        this.aftersalesRepo = aftersalesRepo;
    }

    // === 1. User Operations (Admin) ===
    public Map<String, Object> getUserOpsOverview() {
        List<RiderAccount> riders = iamRepo.findAllRiders();
        List<Vehicle> allVehicles = vehicleRepo.findAll();
        Map<String, List<Vehicle>> byOwner = allVehicles.stream()
                .filter(v -> v.ownerRiderId() != null)
                .collect(Collectors.groupingBy(Vehicle::ownerRiderId));

        List<Map<String, Object>> riderRows = riders.stream().map(r -> {
            List<Vehicle> owned = byOwner.getOrDefault(r.riderId(), List.of());
            double totalKm = Math.round(owned.stream().mapToDouble(Vehicle::totalMileageKm).sum() * 10.0) / 10.0;
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("riderId", r.riderId());
            m.put("nickname", r.nickname());
            m.put("phoneMasked", PrivacyMasker.maskPhone(r.phone()));
            m.put("registerChannel", r.registerChannel());
            m.put("vehicleCount", owned.size());
            m.put("totalMileageKm", totalKm);
            m.put("vipLevel", r.vipLevel());
            m.put("pointsBalance", r.pointsBalance());
            m.put("active", r.active());
            return m;
        }).toList();

        Map<String, Long> vipDist = riders.stream().collect(Collectors.groupingBy(RiderAccount::vipLevel, Collectors.counting()));
        return Map.of("riders", riderRows, "vipDistribution", vipDist, "campaigns", repo.listCampaigns());
    }

    @Transactional
    public void toggleRiderStatus(String riderId, boolean active, AuthPrincipal admin, String ip) {
        repo.toggleRiderActive(riderId, active);
        iamRepo.saveAuditLog(new AuditLogEntry(IdGenerator.uuid("aud"), Instant.now(),
                admin.displayName(), "用户运营", active ? "解冻车主账号" : "冻结车主账号", riderId, true, true, ip));
    }

    @Transactional
    public MarketingCampaign createCampaign(String title, String channel, String period, String targetAudience, AuthPrincipal admin, String ip) {
        MarketingCampaign c = new MarketingCampaign(IdGenerator.uuid("cmp"), title, channel, period, targetAudience, 0, 0, "RUNNING", Instant.now());
        repo.saveCampaign(c);
        iamRepo.saveAuditLog(new AuditLogEntry(IdGenerator.uuid("aud"), Instant.now(),
                admin.displayName(), "用户运营", "创建营销活动", title, true, false, ip));
        return c;
    }

    // === 2. Analytics Center (Admin) ===
    public Map<String, Object> getAnalyticsOverview() {
        List<Vehicle> vehicles = vehicleRepo.findAll();
        List<RiderAccount> riders = iamRepo.findAllRiders();
        List<VehicleAlarm> alarms = alarmRepo.findAll(null);
        List<BatteryAsset> batteries = batteryRepo.findAllBatteries();
        List<ServiceTicket> tickets = aftersalesRepo.findAllTickets();

        long boundVehicles = vehicles.stream().filter(v -> v.ownerRiderId() != null).count();
        long riddenVehicles = vehicles.stream().filter(v -> v.totalRideCount() > 0).count();

        Map<String, Long> alarmByType = alarms.stream().collect(Collectors.groupingBy(a -> a.alarmType().label(), Collectors.counting()));
        Map<String, Long> ticketByType = tickets.stream().collect(Collectors.groupingBy(t -> t.type().name(), Collectors.counting()));

        List<Map<String, Object>> sohCohorts = batteries.stream().map(b -> Map.<String, Object>of(
                "batterySn", b.batterySn(), "spec", b.spec(), "soh", b.sohPercent(), "cycles", b.cycleCount(), "status", b.status().name()
        )).toList();

        return Map.of(
                "funnel", List.of(
                        Map.of("stage", "注册车主", "count", riders.size(), "pct", 100),
                        Map.of("stage", "已绑车激活", "count", boundVehicles, "pct", riders.isEmpty() ? 0 : Math.min(100, (int) (boundVehicles * 100 / Math.max(1, riders.size())))),
                        Map.of("stage", "完成首次骑行", "count", riddenVehicles, "pct", vehicles.isEmpty() ? 0 : (int) (riddenVehicles * 100 / vehicles.size()))
                ),
                "alarmDistribution", alarmByType,
                "ticketDistribution", ticketByType,
                "sohCohorts", sohCohorts,
                "totalMileageKm", Math.round(vehicles.stream().mapToDouble(Vehicle::totalMileageKm).sum() * 10.0) / 10.0,
                "avgSoh", batteries.isEmpty() ? 0 : Math.round(batteries.stream().mapToDouble(BatteryAsset::sohPercent).average().orElse(0) * 10.0) / 10.0
        );
    }

    // === 3. Mall, Digital Keys, SDV, Scenes, Family, Community, Carbon, Extensions ===
    public Map<String, Object> getMallOverview(String riderId) {
        RiderAccount r = iamRepo.findRiderById(riderId).orElseThrow(() -> new DomainException(ErrorCode.COMMON_NOT_FOUND));
        return Map.of(
                "pointsBalance", r.pointsBalance(),
                "products", repo.listMallProducts(),
                "orders", repo.listRiderMallOrders(riderId)
        );
    }

    @Transactional
    public int dailyCheckIn(String riderId) { return repo.dailyCheckIn(riderId); }

    @Transactional
    public MallOrder redeemProduct(String riderId, String productId) {
        MallProduct p = repo.findMallProduct(productId).orElseThrow(() -> new DomainException(ErrorCode.COMMON_NOT_FOUND, "商品不存在"));
        return repo.redeemProduct(riderId, p);
    }

    public List<DigitalKey> listDigitalKeys(String vehicleId) { return repo.listDigitalKeys(vehicleId); }

    @Transactional
    public DigitalKey shareDigitalKey(String vehicleId, String granteeName, String granteePhone, String permissionLevel, int validHours, AuthPrincipal rider) {
        Vehicle v = vehicleRepo.findById(vehicleId).orElseThrow(() -> new DomainException(ErrorCode.COMMON_NOT_FOUND, "车辆不存在"));
        if (!rider.principalId().equals(v.ownerRiderId())) {
            throw new DomainException(ErrorCode.VEH_NOT_BOUND_TO_RIDER);
        }
        int activeCount = repo.countActiveDigitalKeys(vehicleId);
        DigitalKey key = DigitalKey.issue(vehicleId, v.sn(), rider.principalId(), granteeName, granteePhone, permissionLevel, validHours, activeCount);
        return repo.saveDigitalKey(key);
    }

    @Transactional
    public void revokeDigitalKey(String keyId, AuthPrincipal rider) {
        DigitalKey key = repo.findDigitalKey(keyId).orElseThrow(() -> new DomainException(ErrorCode.COMMON_NOT_FOUND, "数字钥匙不存在"));
        if (!rider.principalId().equals(key.ownerRiderId())) {
            throw new DomainException(ErrorCode.AUTH_FORBIDDEN_ROLE);
        }
        key.revoke();
        repo.saveDigitalKey(key);
    }

    public Map<String, Object> getSdvOverview(String riderId) {
        List<SdvFeature> features = repo.listSdvFeatures();
        List<String> subscribed = riderId != null ? repo.listRiderSubscribedFeatures(riderId) : List.of();
        double estMonthlyArr = features.stream().mapToDouble(f -> f.monthlyPrice() * f.activeSubscribers()).sum();
        return Map.of("features", features, "subscribedCodes", subscribed, "monthlyRevenueCny", Math.round(estMonthlyArr));
    }

    @Transactional
    public Map<String, Object> toggleSubscription(String riderId, String vehicleId, String featureCode, boolean subscribe) {
        repo.setRiderFeatureSubscription(riderId, vehicleId, featureCode, subscribe);
        return getSdvOverview(riderId);
    }

    public List<SmartScene> listScenes(String riderId) { return repo.listRiderScenes(riderId); }

    @Transactional
    public SmartScene createScene(String riderId, String name, String triggerExpr, String actionExpr) {
        return repo.saveScene(new SmartScene(IdGenerator.uuid("scn"), riderId, name, triggerExpr, actionExpr, true, 0));
    }

    @Transactional
    public void toggleScene(String sceneId, boolean enabled) { repo.toggleScene(sceneId, enabled); }

    public List<FamilyMember> listFamilyMembers(String riderId) { return repo.listFamilyMembers(riderId); }

    @Transactional
    public FamilyMember addFamilyMember(String riderId, String name, String role, int tier, int maxSpeed) {
        FamilyMember m = new FamilyMember(IdGenerator.uuid("fm"), riderId, name, role, tier, maxSpeed, true, true);
        return repo.saveFamilyMember(m);
    }

    @Transactional
    public void removeFamilyMember(String memberId) { repo.deleteFamilyMember(memberId); }

    public List<CommunityPost> listCommunityPosts() { return repo.listCommunityPosts(); }

    @Transactional
    public CommunityPost createPost(AuthPrincipal rider, String tag, String content) {
        return repo.createCommunityPost(rider.principalId(), rider.displayName(), tag, content);
    }

    @Transactional
    public void likePost(String postId) { repo.likeCommunityPost(postId); }

    public Map<String, Object> getCarbonOverviewForRider(String riderId) {
        Map<String, Object> ext = repo.getRiderExtensionState(riderId);
        double balanceTons = ext.get("carbonBalanceTons") instanceof Number n ? n.doubleValue() : 1.86;
        return Map.of(
                "carbonBalanceTons", balanceTons,
                "estimatedValueCny", Math.round(balanceTons * 86.4 * 100.0) / 100.0,
                "exchanges", repo.listInnovationItems("carbon"),
                "trades", repo.listCarbonTrades(riderId)
        );
    }

    @Transactional
    public CarbonTrade sellCarbon(String riderId, double tons, String exchangeName) {
        if (tons <= 0 || tons > 10) {
            throw new DomainException(ErrorCode.COMMON_BAD_REQUEST, "单笔碳交易数量需在 0.01 ~ 10 tCO₂e 之间");
        }
        Map<String, Object> ext = repo.getRiderExtensionState(riderId);
        double current = ext.get("carbonBalanceTons") instanceof Number n ? n.doubleValue() : 1.86;
        if (tons > current) {
            throw new DomainException(ErrorCode.COMMON_BAD_REQUEST, "碳积分余额不足（当前 " + current + " tCO₂e）");
        }
        CarbonTrade trade = repo.createCarbonTrade(riderId, tons, 86.4, exchangeName);
        repo.mergeRiderExtensionState(riderId, Map.of("carbonBalanceTons", Math.round((current - tons) * 100.0) / 100.0));
        return trade;
    }

    public Map<String, Object> getRiderExtensionState(String riderId) { return repo.getRiderExtensionState(riderId); }

    @Transactional
    public Map<String, Object> patchRiderExtensionState(String riderId, Map<String, Object> patch) {
        return repo.mergeRiderExtensionState(riderId, patch);
    }

    public Map<String, Object> askAiAssistant(String riderId, String vehicleId, String prompt) {
        VehicleShadow shadow = vehicleId != null ? shadowRepo.findByVehicleId(vehicleId).orElse(null) : null;
        String q = prompt == null ? "" : prompt.trim();
        String answer;
        String suggestedAction = null;
        if (q.contains("电量") || q.contains("续航") || q.contains("换电")) {
            answer = shadow != null
                    ? String.format("您的爱车当前电量 %d%%，预计可续航 %d km，电池温度 %.1f℃。推荐前往 480m 外的「莘庄商务区南门换电柜」(满电 9 仓)，30 秒即可满电出发。", shadow.socPercent(), shadow.estimatedRangeKm(), shadow.batteryTempC())
                    : "您当前暂无绑定车辆，可在绑定页扫码激活爱车。";
            suggestedAction = "NAV_SERVICE";
        } else if (q.contains("维修") || q.contains("保养") || q.contains("故障") || q.contains("刹车")) {
            answer = "已为您读取整车电控体检数据：系统健康分 98 分。如发现异响或需首保，已为您匹配最近的「物联网·莘庄旗舰店」，点击下方按钮可一键提交报修/保养工单。";
            suggestedAction = "NAV_SERVICE";
        } else if (q.contains("升级") || q.contains("OTA")) {
            answer = "检测到仪表/T-Box 新版本固件可用！请确保车辆处于静止状态且电量 ≥30%，前往「车辆体检与 OTA」即可一键安全升级。";
            suggestedAction = "NAV_HEALTH";
        } else {
            answer = "小星 AI 管家已收到您的指令「" + q + "」。当前车辆" + (shadow != null ? ("位于" + shadow.locationLabel() + "，锁态：" + shadow.lockStatus().name() + "，SOC " + shadow.socPercent() + "%") : "状态正常")
                    + "。您可以问我「查看续航换电」「预约保养报修」或「检测 OTA 升级」。";
        }
        return Map.of("reply", answer, "suggestedAction", suggestedAction == null ? "" : suggestedAction, "answeredAt", Instant.now());
    }

    // === 4. PaaS Open Platform ===
    public List<OpenApiApp> listOpenApiApps() { return repo.listOpenApiApps(); }

    @Transactional
    public OpenApiApp createOpenApiApp(String appName, String partnerType, String webhookUrl, int dailyQuota, AuthPrincipal admin, String ip) {
        OpenApiApp app = OpenApiApp.create(appName, partnerType, webhookUrl, dailyQuota);
        repo.saveOpenApiApp(app);
        iamRepo.saveAuditLog(new AuditLogEntry(IdGenerator.uuid("aud"), Instant.now(),
                admin.displayName(), "PaaS 开放平台", "签发开放应用 AppKey", app.appName(), true, true, ip));
        return app;
    }

    @Transactional
    public OpenApiApp controlOpenApiApp(String appId, String action, AuthPrincipal admin, String ip) {
        OpenApiApp app = repo.findOpenApiApp(appId).orElseThrow(() -> new DomainException(ErrorCode.COMMON_NOT_FOUND, "开放应用不存在"));
        switch (action.toUpperCase()) {
            case "ROTATE_SECRET" -> app.rotateSecret();
            case "ENABLE" -> app.toggle(true);
            case "DISABLE" -> app.toggle(false);
            case "TEST_CALL" -> app.consumeCall();
            default -> throw new DomainException(ErrorCode.COMMON_BAD_REQUEST, "未知操作: " + action);
        }
        repo.saveOpenApiApp(app);
        iamRepo.saveAuditLog(new AuditLogEntry(IdGenerator.uuid("aud"), Instant.now(),
                admin.displayName(), "PaaS 开放平台", "应用操作: " + action, app.appKey(), true, action.equals("ROTATE_SECRET"), ip));
        return app;
    }

    // === 5. Innovation Hub Modules (All 13 modules) ===
    public List<Map<String, Object>> listInnovationModule(String moduleKey) {
        return repo.listInnovationItems(moduleKey);
    }

    @Transactional
    public Map<String, Object> upsertInnovationModuleItem(String moduleKey, String itemId, Map<String, Object> payload, AuthPrincipal admin, String ip) {
        Map<String, Object> saved = repo.upsertInnovationItem(moduleKey, itemId, payload);
        iamRepo.saveAuditLog(new AuditLogEntry(IdGenerator.uuid("aud"), Instant.now(),
                admin.displayName(), "创新中心·" + moduleKey.toUpperCase(), "更新模块配置/状态", String.valueOf(saved.get("itemId")), true, false, ip));
        return saved;
    }

    @Transactional
    public ServiceTicket dispatchAiPredictiveTicket(String itemId, AuthPrincipal admin, String ip) {
        Map<String, Object> target = repo.listInnovationItems("ai").stream()
                .filter(m -> itemId.equals(m.get("itemId")))
                .findFirst().orElseThrow(() -> new DomainException(ErrorCode.COMMON_NOT_FOUND, "预测记录不存在"));
        String vehicleId = String.valueOf(target.get("vehicleId"));
        String vehicleSn = String.valueOf(target.get("vehicleSn"));
        String riskItem = String.valueOf(target.get("riskItem"));
        Vehicle v = vehicleRepo.findById(vehicleId).orElse(null);

        ServiceTicket ticket = ServiceTicket.create(
                ServiceTicket.Type.MAINTENANCE, vehicleId, vehicleSn, v != null ? v.ownerRiderId() : null,
                "[AI 预测性维护预派] " + riskItem, v != null ? v.storeId() : "store_xz",
                String.valueOf(target.getOrDefault("recommendedStore", "物联网·莘庄旗舰店")),
                null, admin.principalId()
        );
        aftersalesRepo.saveTicket(ticket);

        Map<String, Object> updated = new LinkedHashMap<>(target);
        updated.put("status", "DISPATCHED");
        updated.put("ticketNo", ticket.ticketNo());
        repo.upsertInnovationItem("ai", itemId, updated);

        iamRepo.saveAuditLog(new AuditLogEntry(IdGenerator.uuid("aud"), Instant.now(),
                admin.displayName(), "AI 智能引擎", "AI 预测一键预派工单 -> " + ticket.ticketNo(), vehicleSn, true, false, ip));
        return ticket;
    }
}
