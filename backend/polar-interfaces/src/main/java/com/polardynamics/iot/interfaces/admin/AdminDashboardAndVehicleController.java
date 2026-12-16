package com.polardynamics.iot.interfaces.admin;

import com.polardynamics.iot.application.dashboard.DashboardQueryService;
import com.polardynamics.iot.application.vehicle.VehicleApplicationService;
import com.polardynamics.iot.domain.alarm.VehicleAlarm;
import com.polardynamics.iot.domain.aftersales.ServiceTicket;
import com.polardynamics.iot.domain.ota.OtaCampaign;
import com.polardynamics.iot.interfaces.common.ApiResponse;
import com.polardynamics.iot.interfaces.common.ResponseMapper;
import com.polardynamics.iot.interfaces.security.JwtAuthInterceptor;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminDashboardAndVehicleController {
    private final DashboardQueryService dashboardService;
    private final VehicleApplicationService vehicleService;

    public AdminDashboardAndVehicleController(DashboardQueryService dashboardService,
                                              VehicleApplicationService vehicleService) {
        this.dashboardService = dashboardService;
        this.vehicleService = vehicleService;
    }

    @GetMapping("/dashboard")
    @SuppressWarnings("unchecked")
    public ApiResponse<Map<String, Object>> dashboard(HttpServletRequest req) {
        Map<String, Object> raw = new LinkedHashMap<>(dashboardService.getDashboardSnapshot(JwtAuthInterceptor.requirePrincipal(req)));
        List<VehicleAlarm> alarms = (List<VehicleAlarm>) raw.get("recentAlarms");
        raw.put("recentAlarms", alarms.stream().map(ResponseMapper::toAlarmDto).toList());
        List<OtaCampaign> otas = (List<OtaCampaign>) raw.get("activeOtaCampaigns");
        raw.put("activeOtaCampaigns", otas.stream().map(ResponseMapper::toCampaignDto).toList());
        return ApiResponse.ok(raw);
    }

    @GetMapping("/vehicles")
    public ApiResponse<List<VehicleApplicationService.VehicleListItem>> listVehicles(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String modelName,
            @RequestParam(required = false) String status,
            HttpServletRequest req) {
        return ApiResponse.ok(vehicleService.listForAdmin(JwtAuthInterceptor.requirePrincipal(req), keyword, modelName, status));
    }

    public record RegisterVehicleReq(
            @NotBlank String sn, @NotBlank String vin, @NotBlank String modelCode,
            @NotBlank String modelName, @NotBlank String color, String factoryBatch,
            LocalDate manufacturedDate, String batterySn, String orgId, String storeId, @NotBlank String tboxImei
    ) {}

    @PostMapping("/vehicles")
    public ApiResponse<VehicleApplicationService.VehicleListItem> registerVehicle(
            @Valid @RequestBody RegisterVehicleReq body, HttpServletRequest req) {
        var cmd = new VehicleApplicationService.RegisterVehicleCommand(
                body.sn(), body.vin(), body.modelCode(), body.modelName(), body.color(),
                body.factoryBatch() == null ? "2026-08-W3" : body.factoryBatch(),
                body.manufacturedDate(), body.batterySn(), body.orgId(), body.storeId(), body.tboxImei()
        );
        return ApiResponse.ok(vehicleService.registerVehicle(cmd, JwtAuthInterceptor.requirePrincipal(req), req.getRemoteAddr()));
    }

    @GetMapping("/vehicles/{vehicleId}")
    public ApiResponse<Map<String, Object>> vehicleDetail(@PathVariable String vehicleId, HttpServletRequest req) {
        var d = vehicleService.getDetail(vehicleId, JwtAuthInterceptor.requirePrincipal(req));
        Map<String, Object> dto = new LinkedHashMap<>();
        dto.put("summary", d.summary());
        dto.put("plateNo", d.plateNo());
        dto.put("manufacturedDate", d.manufacturedDate());
        dto.put("hardware", d.hardware());
        dto.put("batterySoh", d.batterySoh());
        dto.put("batterySpec", d.batterySpec());
        dto.put("recentTickets", d.recentTickets().stream().map(ResponseMapper::toTicketDto).toList());
        dto.put("recentAlarms", d.recentAlarms().stream().map(ResponseMapper::toAlarmDto).toList());
        return ApiResponse.ok(dto);
    }

    @PostMapping("/vehicles/{vehicleId}/unbind")
    public ApiResponse<Map<String, String>> unbindVehicle(@PathVariable String vehicleId, HttpServletRequest req) {
        vehicleService.unbindVehicle(vehicleId, JwtAuthInterceptor.requirePrincipal(req), req.getRemoteAddr());
        return ApiResponse.ok(Map.of("status", "UNBOUND"));
    }
}
