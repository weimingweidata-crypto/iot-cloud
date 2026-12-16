package com.polardynamics.iot.interfaces.app;

import com.polardynamics.iot.application.growth.GrowthAndInnovationApplicationService;
import com.polardynamics.iot.application.iam.AuthApplicationService;
import com.polardynamics.iot.domain.growth.DigitalKey;
import com.polardynamics.iot.interfaces.common.ApiResponse;
import com.polardynamics.iot.interfaces.security.JwtAuthInterceptor;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/app")
public class AppStage2Controller {
    private final AuthApplicationService authService;
    private final GrowthAndInnovationApplicationService growthService;

    public AppStage2Controller(AuthApplicationService authService,
                               GrowthAndInnovationApplicationService growthService) {
        this.authService = authService;
        this.growthService = growthService;
    }

    public record RefreshReq(@NotBlank String refreshToken) {}

    @PostMapping("/auth/refresh")
    public ApiResponse<AuthApplicationService.RiderLoginResult> refresh(@Valid @RequestBody RefreshReq req) {
        return ApiResponse.ok(authService.refreshRiderToken(req.refreshToken()));
    }

    // Mall
    @GetMapping("/mall")
    public ApiResponse<Map<String, Object>> mall(HttpServletRequest req) {
        return ApiResponse.ok(growthService.getMallOverview(JwtAuthInterceptor.requirePrincipal(req).principalId()));
    }

    @PostMapping("/mall/checkin")
    public ApiResponse<Map<String, Object>> checkin(HttpServletRequest req) {
        int pts = growthService.dailyCheckIn(JwtAuthInterceptor.requirePrincipal(req).principalId());
        return ApiResponse.ok(Map.of("pointsBalance", pts, "added", 10));
    }

    public record RedeemReq(@NotBlank String productId) {}

    @PostMapping("/mall/redeem")
    public ApiResponse<Object> redeem(@Valid @RequestBody RedeemReq body, HttpServletRequest req) {
        return ApiResponse.ok(growthService.redeemProduct(JwtAuthInterceptor.requirePrincipal(req).principalId(), body.productId()));
    }

    // Digital Keys
    @GetMapping("/vehicles/{vehicleId}/keys")
    public ApiResponse<List<Map<String, Object>>> listKeys(@PathVariable String vehicleId) {
        return ApiResponse.ok(growthService.listDigitalKeys(vehicleId).stream().map(this::toKeyDto).toList());
    }

    public record ShareKeyReq(@NotBlank String granteeName, String granteePhone, String permissionLevel, int validHours) {}

    @PostMapping("/vehicles/{vehicleId}/keys")
    public ApiResponse<Map<String, Object>> shareKey(@PathVariable String vehicleId, @Valid @RequestBody ShareKeyReq body, HttpServletRequest req) {
        return ApiResponse.ok(toKeyDto(growthService.shareDigitalKey(
                vehicleId, body.granteeName(), body.granteePhone(), body.permissionLevel(), body.validHours(),
                JwtAuthInterceptor.requirePrincipal(req))));
    }

    @PostMapping("/keys/{keyId}/revoke")
    public ApiResponse<Map<String, String>> revokeKey(@PathVariable String keyId, HttpServletRequest req) {
        growthService.revokeDigitalKey(keyId, JwtAuthInterceptor.requirePrincipal(req));
        return ApiResponse.ok(Map.of("revoked", keyId));
    }

    // SDV Subscriptions
    @GetMapping("/subscriptions")
    public ApiResponse<Map<String, Object>> subscriptions(HttpServletRequest req) {
        return ApiResponse.ok(growthService.getSdvOverview(JwtAuthInterceptor.requirePrincipal(req).principalId()));
    }

    public record ToggleSubReq(@NotBlank String featureCode, String vehicleId, boolean subscribe) {}

    @PostMapping("/subscriptions/toggle")
    public ApiResponse<Map<String, Object>> toggleSub(@Valid @RequestBody ToggleSubReq body, HttpServletRequest req) {
        return ApiResponse.ok(growthService.toggleSubscription(
                JwtAuthInterceptor.requirePrincipal(req).principalId(), body.vehicleId(), body.featureCode(), body.subscribe()));
    }

    // Smart Scenes
    @GetMapping("/scenes")
    public ApiResponse<Object> scenes(HttpServletRequest req) {
        return ApiResponse.ok(growthService.listScenes(JwtAuthInterceptor.requirePrincipal(req).principalId()));
    }

    public record CreateSceneReq(@NotBlank String name, @NotBlank String triggerExpr, @NotBlank String actionExpr) {}

    @PostMapping("/scenes")
    public ApiResponse<Object> createScene(@Valid @RequestBody CreateSceneReq body, HttpServletRequest req) {
        return ApiResponse.ok(growthService.createScene(JwtAuthInterceptor.requirePrincipal(req).principalId(), body.name(), body.triggerExpr(), body.actionExpr()));
    }

    public record ToggleReq(boolean enabled) {}

    @PatchMapping("/scenes/{sceneId}/toggle")
    public ApiResponse<Map<String, String>> toggleScene(@PathVariable String sceneId, @RequestBody ToggleReq body) {
        growthService.toggleScene(sceneId, body.enabled());
        return ApiResponse.ok(Map.of("sceneId", sceneId));
    }

    // Family Pro
    @GetMapping("/family")
    public ApiResponse<Object> family(HttpServletRequest req) {
        return ApiResponse.ok(growthService.listFamilyMembers(JwtAuthInterceptor.requirePrincipal(req).principalId()));
    }

    public record AddFamilyReq(@NotBlank String memberName, @NotBlank String relationRole, int permissionTier, int maxSpeedLimitKmh) {}

    @PostMapping("/family")
    public ApiResponse<Object> addFamily(@Valid @RequestBody AddFamilyReq body, HttpServletRequest req) {
        return ApiResponse.ok(growthService.addFamilyMember(
                JwtAuthInterceptor.requirePrincipal(req).principalId(),
                body.memberName(), body.relationRole(), body.permissionTier(), body.maxSpeedLimitKmh()));
    }

    @DeleteMapping("/family/{memberId}")
    public ApiResponse<Map<String, String>> removeFamily(@PathVariable String memberId) {
        growthService.removeFamilyMember(memberId);
        return ApiResponse.ok(Map.of("deleted", memberId));
    }

    // Community
    @GetMapping("/community")
    public ApiResponse<Object> community() { return ApiResponse.ok(growthService.listCommunityPosts()); }

    public record PostReq(String tag, @NotBlank String content) {}

    @PostMapping("/community")
    public ApiResponse<Object> createPost(@Valid @RequestBody PostReq body, HttpServletRequest req) {
        return ApiResponse.ok(growthService.createPost(JwtAuthInterceptor.requirePrincipal(req), body.tag(), body.content()));
    }

    @PostMapping("/community/{postId}/like")
    public ApiResponse<Map<String, String>> likePost(@PathVariable String postId) {
        growthService.likePost(postId);
        return ApiResponse.ok(Map.of("liked", postId));
    }

    // Carbon
    @GetMapping("/carbon")
    public ApiResponse<Map<String, Object>> carbon(HttpServletRequest req) {
        return ApiResponse.ok(growthService.getCarbonOverviewForRider(JwtAuthInterceptor.requirePrincipal(req).principalId()));
    }

    public record SellCarbonReq(double tonsCo2, String exchangeName) {}

    @PostMapping("/carbon/sell")
    public ApiResponse<Object> sellCarbon(@Valid @RequestBody SellCarbonReq body, HttpServletRequest req) {
        return ApiResponse.ok(growthService.sellCarbon(JwtAuthInterceptor.requirePrincipal(req).principalId(), body.tonsCo2(), body.exchangeName()));
    }

    // Rider Extension State (KYC / PDI Delivery / ADAS / Climate / HUD / NVH / Helmet / Privacy / Global / Academy / V2G / Custom C2M)
    @GetMapping("/extensions")
    public ApiResponse<Map<String, Object>> extensions(HttpServletRequest req) {
        return ApiResponse.ok(growthService.getRiderExtensionState(JwtAuthInterceptor.requirePrincipal(req).principalId()));
    }

    @PatchMapping("/extensions")
    public ApiResponse<Map<String, Object>> patchExtensions(@RequestBody Map<String, Object> patch, HttpServletRequest req) {
        return ApiResponse.ok(growthService.patchRiderExtensionState(JwtAuthInterceptor.requirePrincipal(req).principalId(), patch));
    }

    // AI Assistant / AI Customer Service
    public record AiChatReq(String vehicleId, @NotBlank String prompt) {}

    @PostMapping("/ai/chat")
    public ApiResponse<Map<String, Object>> aiChat(@Valid @RequestBody AiChatReq body, HttpServletRequest req) {
        return ApiResponse.ok(growthService.askAiAssistant(JwtAuthInterceptor.requirePrincipal(req).principalId(), body.vehicleId(), body.prompt()));
    }

    // Charge / Factory / UBI / Innovation read for App screens
    @GetMapping("/innovation/{moduleKey}")
    public ApiResponse<List<Map<String, Object>>> appInnovation(@PathVariable String moduleKey) {
        return ApiResponse.ok(growthService.listInnovationModule(moduleKey.toLowerCase()));
    }

    private Map<String, Object> toKeyDto(DigitalKey k) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("keyId", k.keyId());
        m.put("vehicleId", k.vehicleId());
        m.put("vehicleSn", k.vehicleSn());
        m.put("granteeName", k.granteeName());
        m.put("granteePhone", k.granteePhone());
        m.put("permissionLevel", k.permissionLevel());
        m.put("expiresAt", k.expiresAt());
        m.put("status", k.status().name());
        m.put("createdAt", k.createdAt());
        return m;
    }
}
