package com.polardynamics.iot.interfaces.iot;

import com.polardynamics.iot.application.telemetry.TelemetryControlApplicationService;
import com.polardynamics.iot.interfaces.common.ApiResponse;
import com.polardynamics.iot.interfaces.common.ResponseMapper;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/iot")
public class IotGatewayController {
    private final TelemetryControlApplicationService telemetryService;

    public IotGatewayController(TelemetryControlApplicationService telemetryService) {
        this.telemetryService = telemetryService;
    }

    @PostMapping("/telemetry")
    public ApiResponse<Map<String, Object>> ingestTelemetry(@Valid @RequestBody TelemetryControlApplicationService.TelemetryIngestRequest req) {
        var result = telemetryService.ingestTelemetry(req);
        Map<String, Object> dto = new LinkedHashMap<>();
        dto.put("shadow", ResponseMapper.toShadowDto(result.shadow()));
        dto.put("triggeredAlarms", result.triggeredAlarms().stream().map(ResponseMapper::toAlarmDto).toList());
        dto.put("createdTrip", result.createdTrip());
        return ApiResponse.ok(dto);
    }
}
