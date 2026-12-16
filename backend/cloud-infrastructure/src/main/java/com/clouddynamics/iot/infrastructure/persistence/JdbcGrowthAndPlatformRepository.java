package com.clouddynamics.iot.infrastructure.persistence;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.clouddynamics.iot.common.error.DomainException;
import com.clouddynamics.iot.common.error.ErrorCode;
import com.clouddynamics.iot.common.util.IdGenerator;
import com.clouddynamics.iot.domain.growth.DigitalKey;
import com.clouddynamics.iot.domain.growth.FamilyMember;
import com.clouddynamics.iot.domain.growth.GrowthAndPlatformRepository;
import com.clouddynamics.iot.domain.paas.OpenApiApp;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.*;

@Repository
public class JdbcGrowthAndPlatformRepository implements GrowthAndPlatformRepository {
    private final JdbcTemplate jdbc;
    private final ObjectMapper mapper;

    public JdbcGrowthAndPlatformRepository(JdbcTemplate jdbc, ObjectMapper mapper) {
        this.jdbc = jdbc;
        this.mapper = mapper;
    }

    @Override
    public void toggleRiderActive(String riderId, boolean active) {
        jdbc.update("UPDATE rider_account SET active = ? WHERE rider_id = ?", active, riderId);
    }

    @Override
    public List<MarketingCampaign> listCampaigns() {
        return jdbc.query("SELECT * FROM marketing_campaign ORDER BY created_at DESC", (rs, i) -> new MarketingCampaign(
                rs.getString("campaign_id"), rs.getString("title"), rs.getString("channel"),
                rs.getString("period"), rs.getString("target_audience"), rs.getInt("reached_count"),
                rs.getInt("converted_count"), rs.getString("status"), rs.getTimestamp("created_at").toInstant()
        ));
    }

    @Override
    public MarketingCampaign saveCampaign(MarketingCampaign c) {
        jdbc.update("""
                INSERT INTO marketing_campaign (campaign_id, title, channel, period, target_audience, reached_count, converted_count, status, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT (campaign_id) DO UPDATE SET status = EXCLUDED.status, reached_count = EXCLUDED.reached_count
                """, c.campaignId(), c.title(), c.channel(), c.period(), c.targetAudience(),
                c.reachedCount(), c.convertedCount(), c.status(), Timestamp.from(c.createdAt()));
        return c;
    }

    @Override
    public List<MallProduct> listMallProducts() {
        return jdbc.query("SELECT * FROM mall_product ORDER BY points_cost ASC", (rs, i) -> new MallProduct(
                rs.getString("product_id"), rs.getString("title"), rs.getInt("points_cost"),
                rs.getString("category"), rs.getInt("stock"), rs.getString("badge")
        ));
    }

    @Override
    public Optional<MallProduct> findMallProduct(String productId) {
        return jdbc.query("SELECT * FROM mall_product WHERE product_id = ?", (rs, i) -> new MallProduct(
                rs.getString("product_id"), rs.getString("title"), rs.getInt("points_cost"),
                rs.getString("category"), rs.getInt("stock"), rs.getString("badge")
        ), productId).stream().findFirst();
    }

    @Override
    public MallOrder redeemProduct(String riderId, MallProduct product) {
        Integer pts = jdbc.queryForObject("SELECT points_balance FROM rider_account WHERE rider_id = ?", Integer.class, riderId);
        if (pts == null || pts < product.pointsCost()) {
            throw new DomainException(ErrorCode.COMMON_BAD_REQUEST, "积分不足：需要 " + product.pointsCost() + " 积分，当前可用 " + (pts == null ? 0 : pts));
        }
        int updatedStock = jdbc.update("UPDATE mall_product SET stock = stock - 1 WHERE product_id = ? AND stock > 0", product.productId());
        if (updatedStock == 0) {
            throw new DomainException(ErrorCode.COMMON_BAD_REQUEST, "商品库存不足");
        }
        jdbc.update("UPDATE rider_account SET points_balance = points_balance - ? WHERE rider_id = ?", product.pointsCost(), riderId);
        String pickup = "PK-" + (100000 + new Random().nextInt(899999));
        MallOrder order = new MallOrder(IdGenerator.uuid("mord"), riderId, product.productId(),
                product.title(), product.pointsCost(), pickup, Instant.now());
        jdbc.update("""
                INSERT INTO mall_order (order_id, rider_id, product_id, product_title, points_cost, pickup_code, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """, order.orderId(), order.riderId(), order.productId(), order.productTitle(),
                order.pointsCost(), order.pickupCode(), Timestamp.from(order.createdAt()));
        return order;
    }

    @Override
    public int dailyCheckIn(String riderId) {
        jdbc.update("UPDATE rider_account SET points_balance = points_balance + 10, growth_points = growth_points + 10 WHERE rider_id = ?", riderId);
        Integer pts = jdbc.queryForObject("SELECT points_balance FROM rider_account WHERE rider_id = ?", Integer.class, riderId);
        return pts == null ? 0 : pts;
    }

    @Override
    public List<MallOrder> listRiderMallOrders(String riderId) {
        return jdbc.query("SELECT * FROM mall_order WHERE rider_id = ? ORDER BY created_at DESC", (rs, i) -> new MallOrder(
                rs.getString("order_id"), rs.getString("rider_id"), rs.getString("product_id"),
                rs.getString("product_title"), rs.getInt("points_cost"), rs.getString("pickup_code"),
                rs.getTimestamp("created_at").toInstant()
        ), riderId);
    }

    @Override
    public List<DigitalKey> listDigitalKeys(String vehicleId) {
        return jdbc.query("SELECT * FROM digital_key WHERE vehicle_id = ? ORDER BY created_at DESC", (rs, i) -> DigitalKey.reconstitute(
                rs.getString("key_id"), rs.getString("vehicle_id"), rs.getString("vehicle_sn"),
                rs.getString("owner_rider_id"), rs.getString("grantee_name"), rs.getString("grantee_phone"),
                rs.getString("permission_level"), rs.getTimestamp("expires_at").toInstant(),
                DigitalKey.Status.valueOf(rs.getString("status")), rs.getTimestamp("created_at").toInstant(),
                rs.getLong("row_version")
        ), vehicleId);
    }

    @Override
    public int countActiveDigitalKeys(String vehicleId) {
        Integer cnt = jdbc.queryForObject("SELECT COUNT(*) FROM digital_key WHERE vehicle_id = ? AND status = 'ACTIVE'", Integer.class, vehicleId);
        return cnt == null ? 0 : cnt;
    }

    @Override
    public DigitalKey saveDigitalKey(DigitalKey k) {
        jdbc.update("""
                INSERT INTO digital_key (key_id, vehicle_id, vehicle_sn, owner_rider_id, grantee_name, grantee_phone, permission_level, expires_at, status, created_at, row_version)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
                ON CONFLICT (key_id) DO UPDATE SET status = EXCLUDED.status, row_version = digital_key.row_version + 1
                """, k.keyId(), k.vehicleId(), k.vehicleSn(), k.ownerRiderId(), k.granteeName(), k.granteePhone(),
                k.permissionLevel(), Timestamp.from(k.expiresAt()), k.status().name(), Timestamp.from(k.createdAt()));
        return k;
    }

    @Override
    public Optional<DigitalKey> findDigitalKey(String keyId) {
        return jdbc.query("SELECT * FROM digital_key WHERE key_id = ?", (rs, i) -> DigitalKey.reconstitute(
                rs.getString("key_id"), rs.getString("vehicle_id"), rs.getString("vehicle_sn"),
                rs.getString("owner_rider_id"), rs.getString("grantee_name"), rs.getString("grantee_phone"),
                rs.getString("permission_level"), rs.getTimestamp("expires_at").toInstant(),
                DigitalKey.Status.valueOf(rs.getString("status")), rs.getTimestamp("created_at").toInstant(),
                rs.getLong("row_version")
        ), keyId).stream().findFirst();
    }

    @Override
    public List<SdvFeature> listSdvFeatures() {
        return jdbc.query("SELECT * FROM sdv_feature ORDER BY monthly_price ASC", (rs, i) -> new SdvFeature(
                rs.getString("feature_code"), rs.getString("name"), rs.getString("category"),
                rs.getString("ecu_domain"), rs.getDouble("monthly_price"), rs.getString("description"),
                rs.getInt("active_subscribers"), rs.getBoolean("enabled")
        ));
    }

    @Override
    public List<String> listRiderSubscribedFeatures(String riderId) {
        return jdbc.queryForList("SELECT feature_code FROM rider_subscription WHERE rider_id = ?", String.class, riderId);
    }

    @Override
    public void setRiderFeatureSubscription(String riderId, String vehicleId, String featureCode, boolean subscribed) {
        if (subscribed) {
            int inserted = jdbc.update("""
                    INSERT INTO rider_subscription (rider_id, vehicle_id, feature_code) VALUES (?, ?, ?)
                    ON CONFLICT (rider_id, feature_code) DO NOTHING
                    """, riderId, vehicleId, featureCode);
            if (inserted > 0) {
                jdbc.update("UPDATE sdv_feature SET active_subscribers = active_subscribers + 1 WHERE feature_code = ?", featureCode);
            }
        } else {
            int deleted = jdbc.update("DELETE FROM rider_subscription WHERE rider_id = ? AND feature_code = ?", riderId, featureCode);
            if (deleted > 0) {
                jdbc.update("UPDATE sdv_feature SET active_subscribers = GREATEST(0, active_subscribers - 1) WHERE feature_code = ?", featureCode);
            }
        }
    }

    @Override
    public List<SmartScene> listRiderScenes(String riderId) {
        return jdbc.query("SELECT * FROM smart_scene WHERE rider_id = ? ORDER BY scene_id", (rs, i) -> new SmartScene(
                rs.getString("scene_id"), rs.getString("rider_id"), rs.getString("name"),
                rs.getString("trigger_expr"), rs.getString("action_expr"), rs.getBoolean("enabled"),
                rs.getInt("triggered_count")
        ), riderId);
    }

    @Override
    public SmartScene saveScene(SmartScene s) {
        jdbc.update("""
                INSERT INTO smart_scene (scene_id, rider_id, name, trigger_expr, action_expr, enabled, triggered_count)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT (scene_id) DO UPDATE SET name = EXCLUDED.name, enabled = EXCLUDED.enabled
                """, s.sceneId(), s.riderId(), s.name(), s.triggerExpr(), s.actionExpr(), s.enabled(), s.triggeredCount());
        return s;
    }

    @Override
    public void toggleScene(String sceneId, boolean enabled) {
        jdbc.update("UPDATE smart_scene SET enabled = ? WHERE scene_id = ?", enabled, sceneId);
    }

    @Override
    public List<FamilyMember> listFamilyMembers(String ownerRiderId) {
        return jdbc.query("SELECT * FROM family_member WHERE owner_rider_id = ? ORDER BY permission_tier DESC", (rs, i) -> new FamilyMember(
                rs.getString("member_id"), rs.getString("owner_rider_id"), rs.getString("member_name"),
                rs.getString("relation_role"), rs.getInt("permission_tier"), rs.getInt("max_speed_limit_kmh"),
                rs.getBoolean("geofence_guard_enabled"), rs.getBoolean("sos_auto_call_enabled")
        ), ownerRiderId);
    }

    @Override
    public FamilyMember saveFamilyMember(FamilyMember m) {
        jdbc.update("""
                INSERT INTO family_member (member_id, owner_rider_id, member_name, relation_role, permission_tier, max_speed_limit_kmh, geofence_guard_enabled, sos_auto_call_enabled)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT (member_id) DO UPDATE SET max_speed_limit_kmh = EXCLUDED.max_speed_limit_kmh, permission_tier = EXCLUDED.permission_tier
                """, m.memberId(), m.ownerRiderId(), m.memberName(), m.relationRole(), m.permissionTier(),
                m.maxSpeedLimitKmh(), m.geofenceGuardEnabled(), m.sosAutoCallEnabled());
        return m;
    }

    @Override
    public void deleteFamilyMember(String memberId) {
        jdbc.update("DELETE FROM family_member WHERE member_id = ?", memberId);
    }

    @Override
    public List<CommunityPost> listCommunityPosts() {
        return jdbc.query("SELECT * FROM community_post ORDER BY created_at DESC LIMIT 30", (rs, i) -> new CommunityPost(
                rs.getString("post_id"), rs.getString("rider_id"), rs.getString("author_name"),
                rs.getString("tag"), rs.getString("content"), rs.getInt("likes"),
                rs.getTimestamp("created_at").toInstant()
        ));
    }

    @Override
    public CommunityPost createCommunityPost(String riderId, String authorName, String tag, String content) {
        CommunityPost post = new CommunityPost(IdGenerator.uuid("pst"), riderId, authorName,
                (tag == null || tag.isBlank()) ? "骑行分享" : tag, content.trim(), 0, Instant.now());
        jdbc.update("INSERT INTO community_post (post_id, rider_id, author_name, tag, content, likes, created_at) VALUES (?, ?, ?, ?, ?, 0, ?)",
                post.postId(), post.riderId(), post.authorName(), post.tag(), post.content(), Timestamp.from(post.createdAt()));
        return post;
    }

    @Override
    public void likeCommunityPost(String postId) {
        jdbc.update("UPDATE community_post SET likes = likes + 1 WHERE post_id = ?", postId);
    }

    @Override
    public List<CarbonTrade> listCarbonTrades(String riderId) {
        return jdbc.query("SELECT * FROM carbon_trade WHERE rider_id = ? ORDER BY created_at DESC", (rs, i) -> new CarbonTrade(
                rs.getString("trade_id"), rs.getString("rider_id"), rs.getDouble("tons_co2"),
                rs.getDouble("unit_price_cny"), rs.getDouble("total_cny"), rs.getString("exchange_name"),
                rs.getString("status"), rs.getTimestamp("created_at").toInstant()
        ), riderId);
    }

    @Override
    public CarbonTrade createCarbonTrade(String riderId, double tonsCo2, double unitPriceCny, String exchangeName) {
        double total = Math.round(tonsCo2 * unitPriceCny * 100.0) / 100.0;
        CarbonTrade trade = new CarbonTrade(IdGenerator.uuid("ct"), riderId, tonsCo2, unitPriceCny, total,
                exchangeName == null ? "上海环交所 CCER" : exchangeName, "SETTLED", Instant.now());
        jdbc.update("INSERT INTO carbon_trade (trade_id, rider_id, tons_co2, unit_price_cny, total_cny, exchange_name, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                trade.tradeId(), trade.riderId(), trade.tonsCo2(), trade.unitPriceCny(), trade.totalCny(),
                trade.exchangeName(), trade.status(), Timestamp.from(trade.createdAt()));
        jdbc.update("UPDATE rider_account SET wallet_balance = ROUND((wallet_balance + ?)::numeric, 2) WHERE rider_id = ?", total, riderId);
        return trade;
    }

    @Override
    public Map<String, Object> getRiderExtensionState(String riderId) {
        List<String> rows = jdbc.queryForList("SELECT state_json FROM rider_extension_state WHERE rider_id = ?", String.class, riderId);
        if (rows.isEmpty()) return new LinkedHashMap<>();
        try {
            return mapper.readValue(rows.get(0), new TypeReference<>() {});
        } catch (Exception ex) {
            return new LinkedHashMap<>();
        }
    }

    @Override
    public Map<String, Object> mergeRiderExtensionState(String riderId, Map<String, Object> patch) {
        Map<String, Object> merged = new LinkedHashMap<>(getRiderExtensionState(riderId));
        if (patch != null) merged.putAll(patch);
        String json;
        try {
            json = mapper.writeValueAsString(merged);
        } catch (Exception ex) {
            json = "{}";
        }
        jdbc.update("""
                INSERT INTO rider_extension_state (rider_id, state_json) VALUES (?, ?)
                ON CONFLICT (rider_id) DO UPDATE SET state_json = EXCLUDED.state_json
                """, riderId, json);
        return merged;
    }

    @Override
    public List<OpenApiApp> listOpenApiApps() {
        return jdbc.query("SELECT * FROM paas_open_app ORDER BY created_at DESC", (rs, i) -> OpenApiApp.reconstitute(
                rs.getString("app_id"), rs.getString("app_name"), rs.getString("partner_type"),
                rs.getString("app_key"), rs.getString("app_secret"), rs.getString("webhook_url"),
                rs.getInt("daily_quota"), rs.getInt("today_calls"), rs.getBoolean("active"),
                rs.getTimestamp("created_at").toInstant(), rs.getLong("row_version")
        ));
    }

    @Override
    public Optional<OpenApiApp> findOpenApiApp(String appId) {
        return jdbc.query("SELECT * FROM paas_open_app WHERE app_id = ?", (rs, i) -> OpenApiApp.reconstitute(
                rs.getString("app_id"), rs.getString("app_name"), rs.getString("partner_type"),
                rs.getString("app_key"), rs.getString("app_secret"), rs.getString("webhook_url"),
                rs.getInt("daily_quota"), rs.getInt("today_calls"), rs.getBoolean("active"),
                rs.getTimestamp("created_at").toInstant(), rs.getLong("row_version")
        ), appId).stream().findFirst();
    }

    @Override
    public OpenApiApp saveOpenApiApp(OpenApiApp a) {
        jdbc.update("""
                INSERT INTO paas_open_app (app_id, app_name, partner_type, app_key, app_secret, webhook_url, daily_quota, today_calls, active, created_at, row_version)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
                ON CONFLICT (app_id) DO UPDATE SET app_secret = EXCLUDED.app_secret, webhook_url = EXCLUDED.webhook_url,
                    today_calls = EXCLUDED.today_calls, active = EXCLUDED.active, row_version = paas_open_app.row_version + 1
                """, a.appId(), a.appName(), a.partnerType(), a.appKey(), a.appSecret(), a.webhookUrl(),
                a.dailyQuota(), a.todayCalls(), a.active(), Timestamp.from(a.createdAt()));
        return a;
    }

    @Override
    public List<Map<String, Object>> listInnovationItems(String moduleKey) {
        return jdbc.query("SELECT item_id, payload_json, updated_at FROM innovation_module_item WHERE module_key = ? ORDER BY item_id",
                (rs, i) -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    try {
                        m.putAll(mapper.readValue(rs.getString("payload_json"), new TypeReference<Map<String, Object>>() {}));
                    } catch (Exception ignored) {}
                    m.put("itemId", rs.getString("item_id"));
                    m.put("updatedAt", rs.getTimestamp("updated_at").toInstant());
                    return m;
                }, moduleKey);
    }

    @Override
    public Map<String, Object> upsertInnovationItem(String moduleKey, String itemId, Map<String, Object> payload) {
        String id = (itemId == null || itemId.isBlank()) ? IdGenerator.uuid(moduleKey) : itemId;
        Map<String, Object> clean = new LinkedHashMap<>(payload);
        clean.remove("itemId");
        clean.remove("updatedAt");
        String json;
        try {
            json = mapper.writeValueAsString(clean);
        } catch (Exception ex) {
            json = "{}";
        }
        jdbc.update("""
                INSERT INTO innovation_module_item (item_id, module_key, payload_json, updated_at)
                VALUES (?, ?, ?, NOW())
                ON CONFLICT (item_id) DO UPDATE SET payload_json = EXCLUDED.payload_json, updated_at = NOW()
                """, id, moduleKey, json);
        clean.put("itemId", id);
        clean.put("updatedAt", Instant.now());
        return clean;
    }
}
