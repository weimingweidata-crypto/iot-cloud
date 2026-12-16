package com.clouddynamics.iot.domain.vehicle;

import com.clouddynamics.iot.common.error.DomainException;
import com.clouddynamics.iot.common.error.ErrorCode;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;

class VehicleDomainTest {

    private Vehicle newSampleVehicle() {
        return Vehicle.register(
                "YD2026080099999", "LVE8A2C30K9099999",
                "V3PRO", "物联网 V3 Pro 冠航版", "星空灰",
                "2026-08-W3", LocalDate.of(2026, 8, 1), "BT2608A99999",
                "org_sh", "store_xz",
                new HardwareProfile("TB-5A", "864123056700099", "v5.0.7", "v2.3.9", "v2.4.0", "v1.8.2"),
                "admin_1"
        );
    }

    @Test
    void bindAndActivateStarts3YearWarrantyAndEmitsEvent() {
        Vehicle v = newSampleVehicle();
        assertEquals(LifecycleStatus.INACTIVE, v.lifecycleStatus());
        v.pullDomainEvents(); // clear registered event

        LocalDate today = LocalDate.of(2026, 8, 15);
        v.bindAndActivate("rider_1", 0, "INV-20260815", today);

        assertEquals(LifecycleStatus.ACTIVE, v.lifecycleStatus());
        assertEquals("rider_1", v.ownerRiderId());
        assertEquals(today, v.activatedDate());
        assertEquals(LocalDate.of(2029, 8, 14), v.warrantyExpireDate());
        assertEquals(1, v.pullDomainEvents().size());
    }

    @Test
    void rejectDuplicateBindingAndOver5VehicleLimit() {
        Vehicle v1 = newSampleVehicle();
        v1.bindAndActivate("rider_1", 0, "PROOF", LocalDate.of(2026, 8, 15));

        DomainException dupEx = assertThrows(DomainException.class,
                () -> v1.bindAndActivate("rider_2", 0, "PROOF", LocalDate.of(2026, 8, 16)));
        assertEquals(ErrorCode.VEH_ALREADY_BOUND, dupEx.errorCode());

        Vehicle v2 = newSampleVehicle();
        DomainException limitEx = assertThrows(DomainException.class,
                () -> v2.bindAndActivate("rider_1", 5, "PROOF", LocalDate.of(2026, 8, 16)));
        assertEquals(ErrorCode.VEH_BIND_LIMIT_EXCEEDED, limitEx.errorCode());
    }

    @Test
    void enforceRepairAndScrapLifecycleTransitions() {
        Vehicle v = newSampleVehicle();
        // Cannot enter repair while inactive
        DomainException ex = assertThrows(DomainException.class, () -> v.enterRepair("WO-1", "op"));
        assertEquals(ErrorCode.VEH_INVALID_STATE_TRANSITION, ex.errorCode());

        v.bindAndActivate("rider_1", 0, "P", LocalDate.of(2026, 8, 15));
        v.enterRepair("WO-1", "op");
        assertEquals(LifecycleStatus.IN_REPAIR, v.lifecycleStatus());

        v.completeRepair("op");
        assertEquals(LifecycleStatus.ACTIVE, v.lifecycleStatus());

        v.scrap("报废回收", "op");
        assertEquals(LifecycleStatus.SCRAPPED, v.lifecycleStatus());
        assertNull(v.ownerRiderId());

        DomainException postScrap = assertThrows(DomainException.class,
                () -> v.bindAndActivate("rider_2", 0, "P", LocalDate.of(2026, 9, 1)));
        assertEquals(ErrorCode.VEH_INVALID_STATE_TRANSITION, postScrap.errorCode());
    }
}
