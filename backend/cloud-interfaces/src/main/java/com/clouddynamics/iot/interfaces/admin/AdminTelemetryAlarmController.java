package com.clouddynamics.iot.interfaces.admin;

import com.clouddynamics.iot.application.alarm.SafetyAlarmApplicationService;
import com.clouddynamics.iot.application.telemetry.TelemetryControlApplicationService;
import com.clouddynamics.iot.domain.alarm.AlarmStatus;
import com.clouddynamics.iot.domain.alarm.FenceTriggerMode;
import com.clouddynamics.iot.domain.alarm.FenceType;
import com.clouddynamics.iot.domain.telemetry.CommandType;
import com.clouddynamics.iot.domain.telemetry.GeoPoint;
import com.clouddynamics.iot.domain.telemetry.RidingTrip;
import com.clouddynamics.iot.interfaces.common.ApiResponse;
import com.clouddynamics.iot.interfaces.common.ResponseMapper;
import com.clouddynamics.iot.interfaces.security.JwtAuthInterceptor;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminTelemetryAlarmController {
    private final TelemetryControlApplicationService telemetryService;
    private final SafetyAlarmApplicationService alarmService;

    public AdminTelemetryAlarmController(TelemetryControlApplicationService telemetryService,
                                         SafetyAlarmApplicationService alarmService) {
        this.telemetryService = telemetryService;
        this.alarmService = alarmService;
    }

    public record IssueCmdReq(@NotBlank String vehicleId, @NotNull CommandType commandType, String approvalCode) {}

    @PostMapping("/commands")
    public ApiResponse<Map<String, Object>> issueCommand(
            @Valid @RequestBody IssueCmdReq body,
            @RequestHeader(value = "Idempotency-Key", required = false) String idemKey,
            HttpServletRequest req) {
        var cmd = telemetryService.issueCommand(
                new TelemetryControlApplicationService.IssueCommandRequest(body.vehicleId(), body.commandType(), body.approvalCode()),
                idemKey, JwtAuthInterceptor.requirePrincipal(req), req.getRemoteAddr());
        return ApiResponse.ok(ResponseMapper.toCommandDto(cmd));
    }

    @GetMapping("/commands")
    public ApiResponse<List<Map<String, Object>>> recentCommands() {
        return ApiResponse.ok(telemetryService.recentCommands(30).stream().map(ResponseMapper::toCommandDto).toList());
    }

    @GetMapping("/trips")
    public ApiResponse<List<RidingTrip>> queryTrips(
            @RequestParam(required = false) String vehicleSn,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ApiResponse.ok(telemetryService.queryTrips(vehicleSn, date));
    }

    @GetMapping("/alarms")
    public ApiResponse<List<Map<String, Object>>> listAlarms(@RequestParam(required = false) String status) {
        AlarmStatus filter = (status == null || status.isBlank() || status.equalsIgnoreCase("ALL"))
                ? null : AlarmStatus.valueOf(status.toUpperCase());
        return ApiResponse.ok(alarmService.listAlarms(filter).stream().map(ResponseMapper::toAlarmDto).toList());
    }

    @PostMapping("/alarms/{alarmId}/accept")
    public ApiResponse<Map<String, Object>> acceptAlarm(@PathVariable String alarmId, HttpServletRequest req) {
        return ApiResponse.ok(ResponseMapper.toAlarmDto(alarmService.acceptAlarm(alarmId, JwtAuthInterceptor.requirePrincipal(req), req.getRemoteAddr())));
    }

    public record ResolveAlarmReq(String resolutionNote) {}

    @PostMapping("/alarms/{alarmId}/resolve")
    public ApiResponse<Map<String, Object>> resolveAlarm(@PathVariable String alarmId, @RequestBody(required = false) ResolveAlarmReq body, HttpServletRequest req) {
        return ApiResponse.ok(ResponseMapper.toAlarmDto(alarmService.resolveAlarm(
                alarmId, body != null ? body.resolutionNote() : "已核查闭环",
                JwtAuthInterceptor.requirePrincipal(req), req.getRemoteAddr())));
    }

    public record EscalateAlarmReq(String storeId) {}

    @PostMapping("/alarms/{alarmId}/escalate")
    public ApiResponse<Map<String, Object>> escalateAlarm(@PathVariable String alarmId, @RequestBody(required = false) EscalateAlarmReq body, HttpServletRequest req) {
        var ticket = alarmService.escalateAlarmToTicket(alarmId, body != null ? body.storeId() : null,
                JwtAuthInterceptor.requirePrincipal(req), req.getRemoteAddr());
        return ApiResponse.ok(ResponseMapper.toTicketDto(ticket));
    }

    @GetMapping("/fences")
    public ApiResponse<List<Map<String, Object>>> listFences() {
        return ApiResponse.ok(alarmService.listAllFences().stream().map(ResponseMapper::toFenceDto).toList());
    }

    public record CreateFenceReq(
            @NotBlank String name, @NotNull FenceType fenceType, FenceTriggerMode triggerMode,
            Double centerLat, Double centerLng, Double radiusMeters, List<GeoPoint> polygonPoints,
            String activeWindow, String ownerScopeLabel, String boundVehicleId
    ) {}

    @PostMapping("/fences")
    public ApiResponse<Map<String, Object>> createFence(@Valid @RequestBody CreateFenceReq body, HttpServletRequest req) {
        var fence = alarmService.createFence(new SafetyAlarmApplicationService.CreateFenceRequest(
                body.name(), body.fenceType(), body.triggerMode(), body.centerLat(), body.centerLng(),
                body.radiusMeters(), body.polygonPoints(), body.activeWindow(), body.ownerScopeLabel(), body.boundVehicleId()
        ), JwtAuthInterceptor.requirePrincipal(req));
        return ApiResponse.ok(ResponseMapper.toFenceDto(fence));
    }

    public record ToggleFenceReq(boolean enabled) {}

    @PatchMapping("/fences/{fenceId}/toggle")
    public ApiResponse<Map<String, Object>> toggleFence(@PathVariable String fenceId, @RequestBody ToggleFenceReq body) {
        return ApiResponse.ok(ResponseMapper.toFenceDto(alarmService.toggleFence(fenceId, body.enabled())));
    }

    @DeleteMapping("/fences/{fenceId}")
    public ApiResponse<Map<String, String>> deleteFence(@PathVariable String fenceId) {
        alarmService.deleteFence(fenceId);
        return ApiResponse.ok(Map.of("deleted", fenceId));
    }
}
