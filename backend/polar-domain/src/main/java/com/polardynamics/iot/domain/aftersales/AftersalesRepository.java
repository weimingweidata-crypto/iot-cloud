package com.polardynamics.iot.domain.aftersales;

import java.util.List;
import java.util.Optional;

public interface AftersalesRepository {
    record DealerOrg(String orgId, String parentOrgId, String name, String level, String region) {}
    record ServiceStore(String storeId, String storeCode, String orgId, String name, String level,
                        String authScope, String address, double lat, double lng, int stockCount,
                        int monthlyActivations, double serviceScore, String status) {}

    ServiceTicket saveTicket(ServiceTicket ticket);
    Optional<ServiceTicket> findTicketById(String ticketId);
    List<ServiceTicket> findAllTickets();
    List<ServiceTicket> findTicketsByRiderId(String riderId);

    List<DealerOrg> findAllDealerOrgs();
    List<ServiceStore> findAllStores();
    Optional<ServiceStore> findStoreById(String storeId);
}
