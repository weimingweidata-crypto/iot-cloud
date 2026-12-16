package com.clouddynamics.iot.interfaces.app;

import com.clouddynamics.iot.application.aftersales.AftersalesChannelApplicationService;
import com.clouddynamics.iot.application.alarm.SafetyAlarmApplicationService;
import com.clouddynamics.iot.application.battery.BatteryEnergyApplicationService;
import com.clouddynamics.iot.application.iam.AuthApplicationService;
import com.clouddynamics.iot.application.ota.OtaDiagnosticApplicationService;
import com.clouddynamics.iot.application.telemetry.TelemetryControlApplicationService;
import com.clouddynamics.iot.application.vehicle.VehicleApplicationService;
import com.clouddynamics.iot.domain.aftersales.ServiceTicket;
import com.clouddynamics.iot.domain.alarm.FenceTriggerMode;
import com.clouddynamics.iot.domain.alarm.FenceType;
import com.clouddynamics.iot.domain.alarm.VehicleSecuritySetting;
import com.clouddynamics.iot.domain.telemetry.CommandType;
import com.clouddynamics.iot.interfaces.common.ApiResponse;
import com.clouddynamics.iot.interfaces.common.ResponseMapper;
import com.clouddynamics.iot.interfaces.security.JwtAuthInterceptor;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/app")
public class AppRiderController {
    private final AuthApplicationService authService;
    private final VehicleApplicationService vehicleService;
    private final TelemetryControlApplicationService telemetryService;
    private final SafetyAlarmApplicationService alarmService;
    private final BatteryEnergyApplicationService batteryService;
    private final OtaDiagnosticApplicationService otaService;
    private final AftersalesChannelApplicationService aftersalesService;

    public AppRiderController(AuthApplicationService authService,
                              VehicleApplicationService vehicleService,
                              TelemetryControlApplicationService telemetryService,
                              SafetyAlarmApplicationService alarmService,
                              BatteryEnergyApplicationService batteryService,
                              OtaDiagnosticApplicationService otaService,
                              AftersalesChannelApplicationService aftersalesService) {
        this.authService = authService;
        this.vehicleService = vehicleService;
        this.telemetryService = telemetryService;
        this.alarmService = alarmService;
        this.batteryService = batteryService;
        this.otaService = otaService;
        this.aftersalesService = aftersalesService;
    }

    public record SmsReq(@NotBlank String phone) {}
    public record RiderLoginReq(@NotBlank String phone, @NotBlank String smsCode) {}

    @PostMapping("/auth/sms-code")
    public ApiResponse<Map<String, String>> sendSms(@Valid @RequestBody SmsReq req) {
        String code = authService.sendRiderSmsCode(req.phone());
        return ApiResponse.ok(Map.of("message", "验证码已发送（开发模式固定码 8866）", "devCode", code));
    }

    @PostMapping("/auth/login")
    public ApiResponse<AuthApplicationService.RiderLoginResult> login(@Valid @RequestBody RiderLoginReq req) {
        return ApiResponse.ok(authService.loginRider(req.phone(), req.smsCode()));
    }

    @GetMapping("/profile")
    public ApiResponse<AuthApplicationService.RiderProfileView> profile(HttpServletRequest req) {
        return ApiResponse.ok(authService.getRiderProfile(JwtAuthInterceptor.requirePrincipal(req).principalId()));
    }

    @GetMapping("/vehicles")
    public ApiResponse<List<VehicleApplicationService.VehicleListItem>> myVehicles(HttpServletRequest req) {
        return ApiResponse.ok(vehicleService.listForRider(JwtAuthInterceptor.requirePrincipal(req).principalId()));
    }

    public record BindVehicleReq(@NotBlank String sn, String deliveryProof) {}

    @PostMapping("/vehicles/bind")
    public ApiResponse<VehicleApplicationService.VehicleListItem> bindVehicle(@Valid @RequestBody BindVehicleReq body, HttpServletRequest req) {
        return ApiResponse.ok(vehicleService.bindVehicleForRider(body.sn(), body.deliveryProof(), JwtAuthInterceptor.requirePrincipal(req)));
    }

    @PostMapping("/vehicles/{vehicleId}/unbind")
    public ApiResponse<Map<String, String>> unbindVehicle(@PathVariable String vehicleId, HttpServletRequest req) {
        vehicleService.unbindVehicle(vehicleId, JwtAuthInterceptor.requirePrincipal(req), req.getRemoteAddr());
        return ApiResponse.ok(Map.of("status", "UNBOUND"));
    }

    public record RiderCmdReq(@NotNull CommandType commandType, String approvalCode) {}

    @PostMapping("/vehicles/{vehicleId}/commands")
    public ApiResponse<Map<String, Object>> sendCommand(
            @PathVariable String vehicleId,
            @Valid @RequestBody RiderCmdReq body,
            @RequestHeader(value = "Idempotency-Key", required = false) String idemKey,
            HttpServletRequest req) {
        var cmd = telemetryService.issueCommand(
                new TelemetryControlApplicationService.IssueCommandRequest(vehicleId, body.commandType(), body.approvalCode()),
                idemKey, JwtAuthInterceptor.requirePrincipal(req), req.getRemoteAddr());
        return ApiResponse.ok(ResponseMapper.toCommandDto(cmd));
    }

    @GetMapping("/vehicles/{vehicleId}/riding-report")
    public ApiResponse<TelemetryControlApplicationService.WeeklyRidingReport> ridingReport(@PathVariable String vehicleId) {
        return ApiResponse.ok(telemetryService.buildRidingReport(vehicleId));
    }

    @GetMapping("/vehicles/{vehicleId}/health")
    public ApiResponse<OtaDiagnosticApplicationService.VehicleHealthReport> healthCheck(@PathVariable String vehicleId) {
        return ApiResponse.ok(otaService.runHealthCheck(vehicleId));
    }

    public record TriggerOtaReq(@NotBlank String campaignId) {}

    @PostMapping("/vehicles/{vehicleId}/ota/upgrade")
    public ApiResponse<Map<String, Object>> upgradeOta(@PathVariable String vehicleId, @Valid @RequestBody TriggerOtaReq body, HttpServletRequest req) {
        return ApiResponse.ok(otaService.executeVehicleOtaUpgrade(vehicleId, body.campaignId(), JwtAuthInterceptor.requirePrincipal(req)));
    }

    @GetMapping("/vehicles/{vehicleId}/security")
    public ApiResponse<Map<String, Object>> getSecurity(@PathVariable String vehicleId, HttpServletRequest req) {
        var setting = alarmService.getSecuritySetting(vehicleId);
        var fences = alarmService.listRiderFences(JwtAuthInterceptor.requirePrincipal(req).principalId());
        return ApiResponse.ok(Map.of("setting", setting, "fences", fences.stream().map(ResponseMapper::toFenceDto).toList()));
    }

    @PutMapping("/vehicles/{vehicleId}/security")
    public ApiResponse<VehicleSecuritySetting> updateSecurity(@PathVariable String vehicleId, @RequestBody VehicleSecuritySetting body) {
        VehicleSecuritySetting normalized = new VehicleSecuritySetting(
                vehicleId, body.sentryEnabled(), body.vibrationAlertEnabled(), body.nightBoostEnabled(),
                body.towModeEnabled(), body.chargeProtectEnabled(), body.sensitivityLevel(), body.emergencyContactPhone());
        return ApiResponse.ok(alarmService.updateSecuritySetting(normalized));
    }

    public record RiderCreateFenceReq(@NotBlank String name, @NotBlank String vehicleId, double centerLat, double centerLng, double radiusMeters) {}

    @PostMapping("/fences")
    public ApiResponse<Map<String, Object>> createRiderFence(@Valid @RequestBody RiderCreateFenceReq body, HttpServletRequest req) {
        var fence = alarmService.createFence(new SafetyAlarmApplicationService.CreateFenceRequest(
                body.name(), FenceType.CIRCLE, FenceTriggerMode.EXIT, body.centerLat(), body.centerLng(),
                body.radiusMeters(), null, "全天", "个人守护围栏", body.vehicleId()
        ), JwtAuthInterceptor.requirePrincipal(req));
        return ApiResponse.ok(ResponseMapper.toFenceDto(fence));
    }

    public record ToggleReq(boolean enabled) {}

    @PatchMapping("/fences/{fenceId}/toggle")
    public ApiResponse<Map<String, Object>> toggleFence(@PathVariable String fenceId, @RequestBody ToggleReq body) {
        return ApiResponse.ok(ResponseMapper.toFenceDto(alarmService.toggleFence(fenceId, body.enabled())));
    }

    @GetMapping("/messages")
    public ApiResponse<List<Map<String, Object>>> messages(HttpServletRequest req) {
        return ApiResponse.ok(alarmService.listRiderMessages(JwtAuthInterceptor.requirePrincipal(req).principalId())
                .stream().map(ResponseMapper::toAlarmDto).toList());
    }

    @PostMapping("/messages/read-all")
    public ApiResponse<Map<String, String>> markAllRead(HttpServletRequest req) {
        alarmService.markAllRiderMessagesRead(JwtAuthInterceptor.requirePrincipal(req).principalId());
        return ApiResponse.ok(Map.of("status", "ALL_READ"));
    }

    @GetMapping("/service/network")
    public ApiResponse<Map<String, Object>> serviceNetwork() {
        return ApiResponse.ok(Map.of(
                "stores", aftersalesService.listStores(),
                "cabinets", batteryService.listCabinets().stream().map(ResponseMapper::toCabinetDto).toList()
        ));
    }

    public record RiderSwapReq(@NotBlank String cabinetCode, @NotBlank String vehicleId) {}

    @PostMapping("/service/swap")
    public ApiResponse<Object> executeSwap(@Valid @RequestBody RiderSwapReq body, HttpServletRequest req) {
        return ApiResponse.ok(batteryService.executeSwap(body.cabinetCode(), body.vehicleId(), JwtAuthInterceptor.requirePrincipal(req)));
    }

    @GetMapping("/tickets")
    public ApiResponse<List<Map<String, Object>>> myTickets(HttpServletRequest req) {
        return ApiResponse.ok(aftersalesService.listTicketsForRider(JwtAuthInterceptor.requirePrincipal(req).principalId())
                .stream().map(ResponseMapper::toTicketDto).toList());
    }

    public record RiderTicketReq(@NotNull ServiceTicket.Type type, @NotBlank String vehicleId,
                                 @NotBlank String description, String storeId) {}

    @PostMapping("/tickets")
    public ApiResponse<Map<String, Object>> createTicket(@Valid @RequestBody RiderTicketReq body, HttpServletRequest req) {
        return ApiResponse.ok(ResponseMapper.toTicketDto(aftersalesService.createTicket(
                body.type(), body.vehicleId(), body.description(), body.storeId(), JwtAuthInterceptor.requirePrincipal(req))));
    }

    public record RateReq(int rating) {}

    @PostMapping("/tickets/{ticketId}/rate")
    public ApiResponse<Map<String, Object>> rateTicket(@PathVariable String ticketId, @RequestBody RateReq body, HttpServletRequest req) {
        return ApiResponse.ok(ResponseMapper.toTicketDto(aftersalesService.rateTicket(
                ticketId, body.rating(), JwtAuthInterceptor.requirePrincipal(req))));
    }
}
