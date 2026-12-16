package com.polardynamics.iot.interfaces.admin;

import com.polardynamics.iot.application.aftersales.AftersalesChannelApplicationService;
import com.polardynamics.iot.application.battery.BatteryEnergyApplicationService;
import com.polardynamics.iot.application.ota.OtaDiagnosticApplicationService;
import com.polardynamics.iot.domain.aftersales.ServiceTicket;
import com.polardynamics.iot.interfaces.common.ApiResponse;
import com.polardynamics.iot.interfaces.common.ResponseMapper;
import com.polardynamics.iot.interfaces.security.JwtAuthInterceptor;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminBatteryOtaAftersalesController {
    private final BatteryEnergyApplicationService batteryService;
    private final OtaDiagnosticApplicationService otaService;
    private final AftersalesChannelApplicationService aftersalesService;

    public AdminBatteryOtaAftersalesController(BatteryEnergyApplicationService batteryService,
                                               OtaDiagnosticApplicationService otaService,
                                               AftersalesChannelApplicationService aftersalesService) {
        this.batteryService = batteryService;
        this.otaService = otaService;
        this.aftersalesService = aftersalesService;
    }

    @GetMapping("/battery/overview")
    public ApiResponse<Map<String, Object>> batteryOverview() {
        return ApiResponse.ok(Map.of(
                "batteries", batteryService.listBatteries().stream().map(ResponseMapper::toBatteryDto).toList(),
                "cabinets", batteryService.listCabinets().stream().map(ResponseMapper::toCabinetDto).toList(),
                "swapOrders", batteryService.listSwapOrders(30)
        ));
    }

    public record CreateBatteryReq(@NotBlank String batterySn, @NotBlank String spec, String boundTarget, double sohPercent) {}

    @PostMapping("/battery/assets")
    public ApiResponse<Map<String, Object>> createBattery(@Valid @RequestBody CreateBatteryReq body) {
        return ApiResponse.ok(ResponseMapper.toBatteryDto(
                batteryService.registerBattery(body.batterySn(), body.spec(), body.boundTarget(), body.sohPercent())));
    }

    @GetMapping("/ota/overview")
    public ApiResponse<Map<String, Object>> otaOverview() {
        return ApiResponse.ok(Map.of(
                "campaigns", otaService.listCampaigns().stream().map(ResponseMapper::toCampaignDto).toList(),
                "firmwares", otaService.listFirmwares().stream().map(ResponseMapper::toFirmwareDto).toList(),
                "failureAttribution", otaService.failureAttribution()
        ));
    }

    public record RegisterFwReq(@NotBlank String fileName, @NotBlank String targetComponent, @NotBlank String targetModel,
                                @NotBlank String version, String baselineVersion, String fileSizeDisplay,
                                boolean signatureVerified, String releaseNotes) {}

    @PostMapping("/ota/firmwares")
    public ApiResponse<Map<String, Object>> registerFirmware(@Valid @RequestBody RegisterFwReq body) {
        return ApiResponse.ok(ResponseMapper.toFirmwareDto(otaService.registerFirmware(
                body.fileName(), body.targetComponent(), body.targetModel(), body.version(),
                body.baselineVersion() == null ? "*" : body.baselineVersion(),
                body.fileSizeDisplay() == null ? "2.1 MB" : body.fileSizeDisplay(),
                body.signatureVerified(), body.releaseNotes() == null ? "常规版本优化" : body.releaseNotes()
        )));
    }

    @PostMapping("/ota/firmwares/{firmwareId}/verify-signature")
    public ApiResponse<Map<String, Object>> verifyFirmware(@PathVariable String firmwareId, HttpServletRequest req) {
        return ApiResponse.ok(ResponseMapper.toFirmwareDto(
                otaService.verifyFirmwareSignature(firmwareId, JwtAuthInterceptor.requirePrincipal(req), req.getRemoteAddr())));
    }

    public record LaunchCampaignReq(@NotBlank String firmwareId, @NotBlank String targetScope,
                                    @NotBlank String rolloutStrategy, int totalCount) {}

    @PostMapping("/ota/campaigns")
    public ApiResponse<Map<String, Object>> launchCampaign(@Valid @RequestBody LaunchCampaignReq body, HttpServletRequest req) {
        return ApiResponse.ok(ResponseMapper.toCampaignDto(otaService.launchCampaign(
                body.firmwareId(), body.targetScope(), body.rolloutStrategy(), body.totalCount(),
                JwtAuthInterceptor.requirePrincipal(req), req.getRemoteAddr())));
    }

    public record CampaignActionReq(@NotBlank String action) {}

    @PostMapping("/ota/campaigns/{campaignId}/action")
    public ApiResponse<Map<String, Object>> controlCampaign(@PathVariable String campaignId, @Valid @RequestBody CampaignActionReq body, HttpServletRequest req) {
        return ApiResponse.ok(ResponseMapper.toCampaignDto(otaService.controlCampaign(
                campaignId, body.action(), JwtAuthInterceptor.requirePrincipal(req), req.getRemoteAddr())));
    }

    @GetMapping("/tickets")
    public ApiResponse<List<Map<String, Object>>> listTickets(@RequestParam(required = false) String status, HttpServletRequest req) {
        return ApiResponse.ok(aftersalesService.listTicketsForAdmin(JwtAuthInterceptor.requirePrincipal(req), status)
                .stream().map(ResponseMapper::toTicketDto).toList());
    }

    public record CreateTicketReq(@NotNull ServiceTicket.Type type, @NotBlank String vehicleId,
                                  @NotBlank String description, String storeId) {}

    @PostMapping("/tickets")
    public ApiResponse<Map<String, Object>> createTicket(@Valid @RequestBody CreateTicketReq body, HttpServletRequest req) {
        return ApiResponse.ok(ResponseMapper.toTicketDto(aftersalesService.createTicket(
                body.type(), body.vehicleId(), body.description(), body.storeId(), JwtAuthInterceptor.requirePrincipal(req))));
    }

    public record DispatchReq(String storeId, @NotBlank String engineerName) {}

    @PostMapping("/tickets/{ticketId}/dispatch")
    public ApiResponse<Map<String, Object>> dispatchTicket(@PathVariable String ticketId, @Valid @RequestBody DispatchReq body, HttpServletRequest req) {
        return ApiResponse.ok(ResponseMapper.toTicketDto(aftersalesService.dispatchTicket(
                ticketId, body.storeId(), body.engineerName(), JwtAuthInterceptor.requirePrincipal(req), req.getRemoteAddr())));
    }

    public record QcReq(String diagnosisNote) {}

    @PostMapping("/tickets/{ticketId}/qc")
    public ApiResponse<Map<String, Object>> submitQc(@PathVariable String ticketId, @RequestBody(required = false) QcReq body, HttpServletRequest req) {
        return ApiResponse.ok(ResponseMapper.toTicketDto(aftersalesService.submitForQc(
                ticketId, body != null ? body.diagnosisNote() : "维修完成待质检",
                JwtAuthInterceptor.requirePrincipal(req), req.getRemoteAddr())));
    }

    @PostMapping("/tickets/{ticketId}/close")
    public ApiResponse<Map<String, Object>> closeTicket(@PathVariable String ticketId, @RequestBody(required = false) QcReq body, HttpServletRequest req) {
        return ApiResponse.ok(ResponseMapper.toTicketDto(aftersalesService.closeTicket(
                ticketId, body != null ? body.diagnosisNote() : "质检通过闭环",
                JwtAuthInterceptor.requirePrincipal(req), req.getRemoteAddr())));
    }

    @GetMapping("/dealers/overview")
    public ApiResponse<Map<String, Object>> dealersOverview() {
        return ApiResponse.ok(Map.of(
                "orgs", aftersalesService.listDealerOrgs(),
                "stores", aftersalesService.listStores()
        ));
    }
}
