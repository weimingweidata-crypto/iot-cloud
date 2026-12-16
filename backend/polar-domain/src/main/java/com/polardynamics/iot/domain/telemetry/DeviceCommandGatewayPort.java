package com.polardynamics.iot.domain.telemetry;

/**
 * ACL Port for dispatching remote commands to T-Box / MQTT / Simulator.
 */
public interface DeviceCommandGatewayPort {
    record DispatchAck(boolean accepted, String detail) {}
    DispatchAck dispatch(RemoteCommand command, VehicleShadow shadow);
}
