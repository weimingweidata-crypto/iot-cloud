# Plugin & SPI Extension Guide（插件化与可扩展边界指南）

PolarDynamics IoT Cloud strictly adheres to the **Open-Closed Principle (OCP)** and **Hexagonal Architecture**. You can plug in custom risk-detection rules, T-Box transport protocols (e.g., EMQX MQTT 5.0 / JT808), or command policies without modifying core domain or application services.

---

## 1. Adding a Custom Telemetry Alarm Plugin (`AlarmDetectionRule`)

Every incoming telemetry heartbeat is evaluated by `AlarmRulePipeline` inside `polar-domain`. All Spring beans implementing `AlarmDetectionRule` are automatically collected and injected via `AlarmPluginConfiguration`.

### Step 1: Implement `AlarmDetectionRule` in `polar-infrastructure` (or your external plugin JAR)

```java
package com.polardynamics.iot.infrastructure.plugin;

import com.polardynamics.iot.domain.alarm.AlarmDetectionRule;
import com.polardynamics.iot.domain.alarm.AlarmEvent;
import com.polardynamics.iot.domain.telemetry.TelemetrySnapshot;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
public class HighSpeedOverspeedPlugin implements AlarmDetectionRule {

    @Override
    public String ruleCode() {
        return "GB17761_OVERSPEED_PLUGIN";
    }

    @Override
    public Optional<AlarmEvent> evaluate(TelemetrySnapshot snapshot) {
        if (snapshot.speedKmh() > 25.0) {
            return Optional.of(AlarmEvent.raise(
                    snapshot.vehicleId(),
                    "OVERSPEED",
                    "WARNING",
                    "车辆行驶速度 %.1f km/h 超过新国标 25km/h 阈值".formatted(snapshot.speedKmh())
            ));
        }
        return Optional.empty();
    }
}
```

### Step 2: Verify with Pure Domain Unit Test

See reference implementation and test:
- Built-in reference plugin: `backend/polar-infrastructure/src/main/java/com/polardynamics/iot/infrastructure/plugin/AlarmPluginConfiguration.java` (`LowTempBatteryProtectionPlugin`, triggers when BMS temperature ≤ `-10°C`)
- Pure domain unit test: `backend/polar-domain/src/test/java/com/polardynamics/iot/domain/alarm/AlarmRulePipelinePluginTest.java`

> **Architectural Rule**: Custom plugin implementations that rely on Spring (`@Component`) or external SDKs MUST live in `polar-infrastructure` (or a separate plugin module depending on `polar-domain`), never inside `polar-domain`.

---

## 2. Swapping the T-Box Device Command Gateway (`DeviceCommandGatewayPort`)

In local/demo mode, `SimulatedDeviceCommandGatewayAdapter` simulates T-Box acknowledgements. To connect to a real **EMQX MQTT 5.0** broker or **JT808** TCP gateway:

1. Create a new adapter implementing `com.polardynamics.iot.domain.control.DeviceCommandGatewayPort` in `polar-infrastructure`.
2. Annotate it with `@Primary` (or guard it via `@ConditionalOnProperty(name = "polar.gateway.mode", havingValue = "mqtt")`).
3. Publish commands to `polar/v1/vehicles/{sn}/commands/down` and consume ACKs from `polar/v1/vehicles/{sn}/commands/up`.

```java
@Component
@ConditionalOnProperty(name = "polar.gateway.mode", havingValue = "mqtt")
public class EmqxMqttDeviceCommandGatewayAdapter implements DeviceCommandGatewayPort {
    @Override
    public CommandExecutionResult dispatch(RemoteCommand command) {
        // Publish QoS 1 MQTT payload to EMQX and await correlation ACK
        ...
    }
}
```

---

## 3. Extending Domain Policies

| Extension Point | Package (`polar-domain`) | Purpose |
| :--- | :--- | :--- |
| `AlarmDetectionRule` | `com.polardynamics.iot.domain.alarm` | Plug-and-play telemetry risk & BMS anomaly detectors |
| `AlarmRulePipeline` | `com.polardynamics.iot.domain.alarm` | Ordered, deduplicated execution of all registered alarm rules |
| `CommandExecutionPolicy` | `com.polardynamics.iot.domain.control` | Safety guardrails before remote control (e.g., disallow power-off while moving) |
| `FenceGeometryMatcher` | `com.polardynamics.iot.domain.fence` | Circular / polygon / administrative district geofence containment checks |
| `OtaEligibilityPolicy` | `com.polardynamics.iot.domain.ota` | Dual-check vehicle battery SOC ≥ 30% & stationary check before firmware push |
