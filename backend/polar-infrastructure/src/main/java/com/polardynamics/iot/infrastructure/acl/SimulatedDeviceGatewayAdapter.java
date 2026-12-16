package com.polardynamics.iot.infrastructure.acl;

import com.polardynamics.iot.domain.telemetry.DeviceCommandGatewayPort;
import com.polardynamics.iot.domain.telemetry.RemoteCommand;
import com.polardynamics.iot.domain.telemetry.VehicleShadow;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/**
 * ACL Adapter for Stage 1 Simulated T-Box / Device Gateway.
 * In Stage 2, an EmqxMqttGatewayAdapter can be swapped in via Spring Profile with zero domain changes.
 */
@Component
public class SimulatedDeviceGatewayAdapter implements DeviceCommandGatewayPort {
    private static final Logger log = LoggerFactory.getLogger(SimulatedDeviceGatewayAdapter.class);

    @Override
    public DispatchAck dispatch(RemoteCommand command, VehicleShadow shadow) {
        log.info("[IOT-GATEWAY-SIM] Dispatching {} (risk={}) to vehicle={} (SN={})",
                command.commandType(), command.riskLevel(), shadow.vehicleId(), shadow.vehicleSn());
        String detail = switch (command.commandType()) {
            case UNLOCK -> "设备 ACK 成功：车辆已解锁，请安全骑行";
            case LOCK -> "设备 ACK 成功：车辆已上锁，哨兵模式自动开启";
            case HONK_FIND -> "设备 ACK 成功：已鸣笛闪光 30 秒";
            case OPEN_SEAT -> "设备 ACK 成功：座桶锁已开启（10 秒后自动上锁）";
            case HEADLIGHT -> "设备 ACK 成功：大灯状态已切换";
            case READ_FAULT -> shadow.activeFaultCode() != null
                    ? "设备 ACK 成功：读取到活动故障码 " + shadow.activeFaultCode()
                    : "设备 ACK 成功：全车电控无故障码";
            case POWER_OFF -> "设备 ACK 成功：整车已安全断电锁死（审批码 " + command.approvalCode() + "）";
        };
        return new DispatchAck(true, detail);
    }
}
