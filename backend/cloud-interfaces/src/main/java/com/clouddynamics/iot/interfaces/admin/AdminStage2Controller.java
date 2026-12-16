package com.clouddynamics.iot.interfaces.admin;

import com.clouddynamics.iot.application.growth.GrowthAndInnovationApplicationService;
import com.clouddynamics.iot.domain.paas.OpenApiApp;
import com.clouddynamics.iot.interfaces.common.ApiResponse;
import com.clouddynamics.iot.interfaces.common.ResponseMapper;
import com.clouddynamics.iot.interfaces.security.JwtAuthInterceptor;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminStage2Controller {
    private final GrowthAndInnovationApplicationService growthService;

    public AdminStage2Controller(GrowthAndInnovationApplicationService growthService) {
        this.growthService = growthService;
    }

    @GetMapping("/users/overview")
    public ApiResponse<Map<String, Object>> userOpsOverview() {
        return ApiResponse.ok(growthService.getUserOpsOverview());
    }

    public record ToggleActiveReq(boolean active) {}

    @PatchMapping("/users/{riderId}/status")
    public ApiResponse<Map<String, String>> toggleRider(@PathVariable String riderId, @RequestBody ToggleActiveReq body, HttpServletRequest req) {
        growthService.toggleRiderStatus(riderId, body.active(), JwtAuthInterceptor.requirePrincipal(req), req.getRemoteAddr());
        return ApiResponse.ok(Map.of("riderId", riderId, "status", body.active() ? "ACTIVE" : "FROZEN"));
    }

    public record CreateCampaignReq(@NotBlank String title, @NotBlank String channel, @NotBlank String period, @NotBlank String targetAudience) {}

    @PostMapping("/users/campaigns")
    public ApiResponse<Object> createCampaign(@Valid @RequestBody CreateCampaignReq body, HttpServletRequest req) {
        return ApiResponse.ok(growthService.createCampaign(
                body.title(), body.channel(), body.period(), body.targetAudience(),
                JwtAuthInterceptor.requirePrincipal(req), req.getRemoteAddr()));
    }

    @GetMapping("/analytics/overview")
    public ApiResponse<Map<String, Object>> analyticsOverview() {
        return ApiResponse.ok(growthService.getAnalyticsOverview());
    }

    @GetMapping("/sdv/overview")
    public ApiResponse<Map<String, Object>> sdvOverview() {
        return ApiResponse.ok(growthService.getSdvOverview(null));
    }

    @GetMapping("/paas/apps")
    public ApiResponse<List<Map<String, Object>>> listPaasApps() {
        return ApiResponse.ok(growthService.listOpenApiApps().stream().map(this::toAppDto).toList());
    }

    public record CreateOpenAppReq(@NotBlank String appName, @NotBlank String partnerType, String webhookUrl, int dailyQuota) {}

    @PostMapping("/paas/apps")
    public ApiResponse<Map<String, Object>> createPaasApp(@Valid @RequestBody CreateOpenAppReq body, HttpServletRequest req) {
        return ApiResponse.ok(toAppDto(growthService.createOpenApiApp(
                body.appName(), body.partnerType(), body.webhookUrl(), body.dailyQuota(),
                JwtAuthInterceptor.requirePrincipal(req), req.getRemoteAddr())));
    }

    public record AppActionReq(@NotBlank String action) {}

    @PostMapping("/paas/apps/{appId}/action")
    public ApiResponse<Map<String, Object>> controlPaasApp(@PathVariable String appId, @Valid @RequestBody AppActionReq body, HttpServletRequest req) {
        return ApiResponse.ok(toAppDto(growthService.controlOpenApiApp(
                appId, body.action(), JwtAuthInterceptor.requirePrincipal(req), req.getRemoteAddr())));
    }

    @GetMapping("/innovation/{moduleKey}")
    public ApiResponse<List<Map<String, Object>>> listInnovation(@PathVariable String moduleKey) {
        return ApiResponse.ok(growthService.listInnovationModule(moduleKey.toLowerCase()));
    }

    @PostMapping("/innovation/{moduleKey}")
    public ApiResponse<Map<String, Object>> upsertInnovation(@PathVariable String moduleKey, @RequestBody Map<String, Object> body, HttpServletRequest req) {
        String itemId = body.get("itemId") != null ? String.valueOf(body.get("itemId")) : null;
        return ApiResponse.ok(growthService.upsertInnovationModuleItem(
                moduleKey.toLowerCase(), itemId, body, JwtAuthInterceptor.requirePrincipal(req), req.getRemoteAddr()));
    }

    @PostMapping("/ai/predictions/{itemId}/dispatch-ticket")
    public ApiResponse<Map<String, Object>> dispatchAiTicket(@PathVariable String itemId, HttpServletRequest req) {
        return ApiResponse.ok(ResponseMapper.toTicketDto(growthService.dispatchAiPredictiveTicket(
                itemId, JwtAuthInterceptor.requirePrincipal(req), req.getRemoteAddr())));
    }

    private Map<String, Object> toAppDto(OpenApiApp a) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("appId", a.appId());
        m.put("appName", a.appName());
        m.put("partnerType", a.partnerType());
        m.put("appKey", a.appKey());
        m.put("appSecret", a.appSecret());
        m.put("webhookUrl", a.webhookUrl());
        m.put("dailyQuota", a.dailyQuota());
        m.put("todayCalls", a.todayCalls());
        m.put("active", a.active());
        m.put("createdAt", a.createdAt());
        return m;
    }
}
