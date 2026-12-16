package com.polardynamics.iot.domain.ota;

import com.polardynamics.iot.common.error.DomainException;
import com.polardynamics.iot.common.error.ErrorCode;
import com.polardynamics.iot.domain.aftersales.ServiceTicket;
import com.polardynamics.iot.domain.battery.BatteryAsset;
import com.polardynamics.iot.domain.battery.BatteryStatus;
import com.polardynamics.iot.domain.battery.SwapCabinet;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class BatteryOtaTicketDomainTest {

    @Test
    void otaEligibilitySpecEnforcesSignatureSocIdleAndBaseline() {
        OtaEligibilitySpec spec = OtaEligibilitySpec.standardPolicy();

        assertEquals(ErrorCode.OTA_FIRMWARE_UNSIGNED, assertThrows(DomainException.class, () ->
                spec.check(new OtaEligibilitySpec.OtaUpgradeContext(false, 80, true, "v2.4.0", "v2.4.0"))).errorCode());

        assertEquals(ErrorCode.OTA_SOC_BELOW_THRESHOLD, assertThrows(DomainException.class, () ->
                spec.check(new OtaEligibilitySpec.OtaUpgradeContext(true, 22, true, "v2.4.0", "v2.4.0"))).errorCode());

        assertEquals(ErrorCode.OTA_VEHICLE_NOT_IDLE, assertThrows(DomainException.class, () ->
                spec.check(new OtaEligibilitySpec.OtaUpgradeContext(true, 80, false, "v2.4.0", "v2.4.0"))).errorCode());

        assertEquals(ErrorCode.OTA_BASELINE_MISMATCH, assertThrows(DomainException.class, () ->
                spec.check(new OtaEligibilitySpec.OtaUpgradeContext(true, 80, true, "v2.3.8", "v2.4.0"))).errorCode());

        assertDoesNotThrow(() ->
                spec.check(new OtaEligibilitySpec.OtaUpgradeContext(true, 76, true, "v2.4.0", "v2.4.0")));
    }

    @Test
    void batteryTelemetryTriggersOverheatAndRetiringAndCabinetProtectsSlots() {
        BatteryAsset bat = BatteryAsset.create("BT2608TEST01", "48V 24Ah 磷酸铁锂", "YD2026080012345", 98.0);
        bat.recordTelemetry(97.5, 58.5, 1);
        assertEquals(BatteryStatus.OVERHEAT_WARN, bat.status());

        bat.recordTelemetry(68.0, 31.0, 1000);
        assertEquals(BatteryStatus.RETIRING, bat.status());

        assertEquals(ErrorCode.BATT_CABINET_SLOT_INVARIANT, assertThrows(DomainException.class, () ->
                SwapCabinet.reconstitute("c1", "SH-01", "测试点", "上海", 31.1, 121.3, 10, 6, 6, 0,
                        SwapCabinet.Status.ONLINE, "自营", 0L)).errorCode());

        SwapCabinet emptyCab = SwapCabinet.reconstitute("c2", "SH-02", "空柜", "上海", 31.1, 121.3, 10, 10, 0, 5,
                SwapCabinet.Status.ONLINE, "自营", 0L);
        assertEquals(ErrorCode.BATT_CABINET_NO_FULL_SLOT,
                assertThrows(DomainException.class, emptyCab::executeSwap).errorCode());
    }

    @Test
    void serviceTicketWorkflowAndRatingInvariants() {
        ServiceTicket ticket = ServiceTicket.create(ServiceTicket.Type.REPAIR, "veh_1", "YD2026080012345",
                "rider_1", "P19 控制器过流", "store_xz", "莘庄旗舰店", "AL-001", "rider_1");
        assertEquals(ServiceTicket.Status.WAIT_DISPATCH, ticket.status());

        assertEquals(ErrorCode.TICKET_INVALID_TRANSITION,
                assertThrows(DomainException.class, () -> ticket.rate(5)).errorCode());

        ticket.dispatch("store_xz", "莘庄旗舰店", "钱工", "admin_1");
        assertEquals(ServiceTicket.Status.REPAIRING, ticket.status());

        ticket.submitForQc("已更换控制器", "eng_1");
        assertEquals(ServiceTicket.Status.WAIT_QC, ticket.status());

        ticket.close("质检通过", "qc_1");
        assertEquals(ServiceTicket.Status.CLOSED, ticket.status());

        assertEquals(ErrorCode.TICKET_INVALID_RATING,
                assertThrows(DomainException.class, () -> ticket.rate(6)).errorCode());
        ticket.rate(5);
        assertEquals(5, ticket.rating());
    }
}
