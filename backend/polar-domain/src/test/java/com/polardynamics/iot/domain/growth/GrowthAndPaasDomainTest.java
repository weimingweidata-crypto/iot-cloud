package com.polardynamics.iot.domain.growth;

import com.polardynamics.iot.common.error.DomainException;
import com.polardynamics.iot.domain.paas.OpenApiApp;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class GrowthAndPaasDomainTest {

    @Test
    void digitalKeyEnforcesMax5ActiveKeysPerVehicle() {
        DigitalKey k = DigitalKey.issue("veh_001", "YD2026080012345", "rider_001",
                "家人·小李", "13900139999", "RIDE_ONLY", 48, 4);
        assertEquals(DigitalKey.Status.ACTIVE, k.status());
        k.revoke();
        assertEquals(DigitalKey.Status.REVOKED, k.status());

        assertThrows(DomainException.class, () ->
                DigitalKey.issue("veh_001", "YD2026080012345", "rider_001",
                        "第6人", "13900138888", "RIDE_ONLY", 24, 5));
    }

    @Test
    void familyMemberEnforcesGb17761ChildAndElderSpeedLimits() {
        assertThrows(DomainException.class, () ->
                new FamilyMember("fm_1", "rider_001", "小明", "CHILD", 2, 22, true, true));

        assertThrows(DomainException.class, () ->
                new FamilyMember("fm_2", "rider_001", "王大爷", "ELDER", 3, 25, true, true));

        FamilyMember validChild = new FamilyMember("fm_3", "rider_001", "小明", "CHILD", 2, 15, true, true);
        assertEquals(15, validChild.maxSpeedLimitKmh());
    }

    @Test
    void openApiAppEnforcesQuotaActiveStateAndSecretRotation() {
        OpenApiApp app = OpenApiApp.create("顺丰同城车队调度", "FLEET_API", "https://example.com/hook", 100);
        String oldSecret = app.appSecret();
        app.rotateSecret();
        assertNotEquals(oldSecret, app.appSecret());

        app.consumeCall();
        assertEquals(1, app.todayCalls());

        app.toggle(false);
        assertThrows(DomainException.class, app::consumeCall);
    }
}
