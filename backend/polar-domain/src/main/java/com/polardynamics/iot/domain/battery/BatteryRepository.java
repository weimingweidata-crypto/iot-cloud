package com.polardynamics.iot.domain.battery;

import java.util.List;
import java.util.Optional;

public interface BatteryRepository {
    BatteryAsset saveBattery(BatteryAsset asset);
    Optional<BatteryAsset> findBatteryBySn(String sn);
    List<BatteryAsset> findAllBatteries();

    SwapCabinet saveCabinet(SwapCabinet cabinet);
    Optional<SwapCabinet> findCabinetByCode(String code);
    List<SwapCabinet> findAllCabinets();

    SwapOrder saveSwapOrder(SwapOrder order);
    List<SwapOrder> findRecentSwapOrders(int limit);
}
