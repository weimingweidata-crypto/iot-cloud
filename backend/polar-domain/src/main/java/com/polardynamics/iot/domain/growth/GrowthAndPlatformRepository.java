package com.polardynamics.iot.domain.growth;

import com.polardynamics.iot.domain.paas.OpenApiApp;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;

public interface GrowthAndPlatformRepository {
    // User Ops & Campaigns
    record MarketingCampaign(String campaignId, String title, String channel, String period, String targetAudience,
                             int reachedCount, int convertedCount, String status, Instant createdAt) {}
    void toggleRiderActive(String riderId, boolean active);
    List<MarketingCampaign> listCampaigns();
    MarketingCampaign saveCampaign(MarketingCampaign c);

    // Mall & Points
    record MallProduct(String productId, String title, int pointsCost, String category, int stock, String badge) {}
    record MallOrder(String orderId, String riderId, String productId, String productTitle, int pointsCost, String pickupCode, Instant createdAt) {}
    List<MallProduct> listMallProducts();
    Optional<MallProduct> findMallProduct(String productId);
    MallOrder redeemProduct(String riderId, MallProduct product);
    int dailyCheckIn(String riderId);
    List<MallOrder> listRiderMallOrders(String riderId);

    // Digital Keys
    List<DigitalKey> listDigitalKeys(String vehicleId);
    int countActiveDigitalKeys(String vehicleId);
    DigitalKey saveDigitalKey(DigitalKey key);
    Optional<DigitalKey> findDigitalKey(String keyId);

    // SDV Subscriptions
    record SdvFeature(String featureCode, String name, String category, String ecuDomain, double monthlyPrice,
                      String description, int activeSubscribers, boolean enabled) {}
    List<SdvFeature> listSdvFeatures();
    List<String> listRiderSubscribedFeatures(String riderId);
    void setRiderFeatureSubscription(String riderId, String vehicleId, String featureCode, boolean subscribed);

    // Smart Scenes & Family Pro & Community & Carbon & Custom C2M & Preferences
    record SmartScene(String sceneId, String riderId, String name, String triggerExpr, String actionExpr, boolean enabled, int triggeredCount) {}
    List<SmartScene> listRiderScenes(String riderId);
    SmartScene saveScene(SmartScene scene);
    void toggleScene(String sceneId, boolean enabled);

    List<FamilyMember> listFamilyMembers(String ownerRiderId);
    FamilyMember saveFamilyMember(FamilyMember member);
    void deleteFamilyMember(String memberId);

    record CommunityPost(String postId, String riderId, String authorName, String tag, String content, int likes, Instant createdAt) {}
    List<CommunityPost> listCommunityPosts();
    CommunityPost createCommunityPost(String riderId, String authorName, String tag, String content);
    void likeCommunityPost(String postId);

    record CarbonTrade(String tradeId, String riderId, double tonsCo2, double unitPriceCny, double totalCny, String exchangeName, String status, Instant createdAt) {}
    List<CarbonTrade> listCarbonTrades(String riderId);
    CarbonTrade createCarbonTrade(String riderId, double tonsCo2, double unitPriceCny, String exchangeName);

    // Rider Extended Preferences (KYC, Delivery PDI, ADAS, Climate, Privacy, Global, Cockpit, Academy, Helmet, Custom Order)
    Map<String, Object> getRiderExtensionState(String riderId);
    Map<String, Object> mergeRiderExtensionState(String riderId, Map<String, Object> patch);

    // PaaS Open Platform
    List<OpenApiApp> listOpenApiApps();
    Optional<OpenApiApp> findOpenApiApp(String appId);
    OpenApiApp saveOpenApiApp(OpenApiApp app);

    // Innovation Hub Modules (AI / Twin / V2X / UBI / Carbon / Edge / Factory / Data / Charge / Human / Compliance / Global)
    List<Map<String, Object>> listInnovationItems(String moduleKey);
    Map<String, Object> upsertInnovationItem(String moduleKey, String itemId, Map<String, Object> payload);
}
