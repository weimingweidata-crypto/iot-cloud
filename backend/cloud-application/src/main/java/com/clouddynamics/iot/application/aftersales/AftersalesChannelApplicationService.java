package com.clouddynamics.iot.application.aftersales;

import com.clouddynamics.iot.common.error.DomainException;
import com.clouddynamics.iot.common.error.ErrorCode;
import com.clouddynamics.iot.common.util.IdGenerator;
import com.clouddynamics.iot.domain.aftersales.AftersalesRepository;
import com.clouddynamics.iot.domain.aftersales.ServiceTicket;
import com.clouddynamics.iot.domain.iam.DomainEventPublisherPort;
import com.clouddynamics.iot.domain.iam.IamRepository;
import com.clouddynamics.iot.domain.iam.IamRepository.AuditLogEntry;
import com.clouddynamics.iot.domain.iam.IamRepository.AuthPrincipal;
import com.clouddynamics.iot.domain.iam.IamRepository.DataScopeType;
import com.clouddynamics.iot.domain.iam.IamRepository.PrincipalType;
import com.clouddynamics.iot.domain.vehicle.Vehicle;
import com.clouddynamics.iot.domain.vehicle.VehicleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class AftersalesChannelApplicationService {
    private final AftersalesRepository aftersalesRepository;
    private final VehicleRepository vehicleRepository;
    private final IamRepository iamRepository;
    private final DomainEventPublisherPort eventPublisher;

    public AftersalesChannelApplicationService(AftersalesRepository aftersalesRepository,
                                               VehicleRepository vehicleRepository,
                                               IamRepository iamRepository,
                                               DomainEventPublisherPort eventPublisher) {
        this.aftersalesRepository = aftersalesRepository;
        this.vehicleRepository = vehicleRepository;
        this.iamRepository = iamRepository;
        this.eventPublisher = eventPublisher;
    }

    public List<AftersalesRepository.DealerOrg> listDealerOrgs() { return aftersalesRepository.findAllDealerOrgs(); }
    public List<AftersalesRepository.ServiceStore> listStores() { return aftersalesRepository.findAllStores(); }

    public List<ServiceTicket> listTicketsForAdmin(AuthPrincipal admin, String statusFilter) {
        return aftersalesRepository.findAllTickets().stream()
                .filter(t -> admin.dataScope() != DataScopeType.STORE || admin.storeId() == null || admin.storeId().equals(t.storeId()))
                .filter(t -> statusFilter == null || statusFilter.isBlank() || statusFilter.equals("ALL") || t.status().name().equalsIgnoreCase(statusFilter))
                .toList();
    }

    public List<ServiceTicket> listTicketsForRider(String riderId) {
        return aftersalesRepository.findTicketsByRiderId(riderId);
    }

    @Transactional
    public ServiceTicket createTicket(ServiceTicket.Type type, String vehicleId, String description,
                                      String storeId, AuthPrincipal principal) {
        Vehicle vehicle = vehicleRepository.findById(vehicleId)
                .orElseThrow(() -> new DomainException(ErrorCode.COMMON_NOT_FOUND, "车辆不存在"));
        if (principal.type() == PrincipalType.RIDER && !principal.principalId().equals(vehicle.ownerRiderId())) {
            throw new DomainException(ErrorCode.VEH_NOT_BOUND_TO_RIDER);
        }
        String targetStoreId = (storeId != null && !storeId.isBlank()) ? storeId
                : (vehicle.storeId() != null ? vehicle.storeId() : "store_xz");
        String storeName = aftersalesRepository.findStoreById(targetStoreId)
                .map(AftersalesRepository.ServiceStore::name).orElse("物联网·莘庄旗舰店");

        ServiceTicket ticket = ServiceTicket.create(type, vehicle.vehicleId(), vehicle.sn(),
                vehicle.ownerRiderId(), description, targetStoreId, storeName, null, principal.principalId());
        aftersalesRepository.saveTicket(ticket);
        eventPublisher.publish(ticket.pullDomainEvents());
        iamRepository.saveAuditLog(new AuditLogEntry(IdGenerator.uuid("aud"), Instant.now(),
                principal.displayName(), "售后工单", "创建工单 (" + type.name() + ")", ticket.ticketNo(), true, false, "API"));
        return ticket;
    }

    @Transactional
    public ServiceTicket dispatchTicket(String ticketId, String storeId, String engineerName, AuthPrincipal admin, String sourceIp) {
        ServiceTicket ticket = aftersalesRepository.findTicketById(ticketId)
                .orElseThrow(() -> new DomainException(ErrorCode.COMMON_NOT_FOUND, "工单不存在"));
        String targetStoreId = (storeId != null && !storeId.isBlank()) ? storeId : ticket.storeId();
        String storeName = aftersalesRepository.findStoreById(targetStoreId)
                .map(AftersalesRepository.ServiceStore::name).orElse(ticket.storeName());
        ticket.dispatch(targetStoreId, storeName, engineerName, admin.principalId());
        aftersalesRepository.saveTicket(ticket);

        vehicleRepository.findById(ticket.vehicleId()).ifPresent(v -> {
            if (v.lifecycleStatus() == com.clouddynamics.iot.domain.vehicle.LifecycleStatus.ACTIVE) {
                v.enterRepair(ticket.ticketNo(), admin.principalId());
                vehicleRepository.save(v);
                eventPublisher.publish(v.pullDomainEvents());
            }
        });
        eventPublisher.publish(ticket.pullDomainEvents());
        iamRepository.saveAuditLog(new AuditLogEntry(IdGenerator.uuid("aud"), Instant.now(),
                admin.displayName(), "售后工单", "派单给工程师 " + engineerName, ticket.ticketNo(), true, false, sourceIp));
        return ticket;
    }

    @Transactional
    public ServiceTicket submitForQc(String ticketId, String diagnosisNote, AuthPrincipal admin, String sourceIp) {
        ServiceTicket ticket = aftersalesRepository.findTicketById(ticketId)
                .orElseThrow(() -> new DomainException(ErrorCode.COMMON_NOT_FOUND, "工单不存在"));
        ticket.submitForQc(diagnosisNote, admin.principalId());
        aftersalesRepository.saveTicket(ticket);
        eventPublisher.publish(ticket.pullDomainEvents());
        iamRepository.saveAuditLog(new AuditLogEntry(IdGenerator.uuid("aud"), Instant.now(),
                admin.displayName(), "售后工单", "提交维修质检", ticket.ticketNo(), true, false, sourceIp));
        return ticket;
    }

    @Transactional
    public ServiceTicket closeTicket(String ticketId, String note, AuthPrincipal admin, String sourceIp) {
        ServiceTicket ticket = aftersalesRepository.findTicketById(ticketId)
                .orElseThrow(() -> new DomainException(ErrorCode.COMMON_NOT_FOUND, "工单不存在"));
        ticket.close(note, admin.principalId());
        aftersalesRepository.saveTicket(ticket);

        vehicleRepository.findById(ticket.vehicleId()).ifPresent(v -> {
            v.completeRepair(admin.principalId());
            vehicleRepository.save(v);
            eventPublisher.publish(v.pullDomainEvents());
        });
        eventPublisher.publish(ticket.pullDomainEvents());
        iamRepository.saveAuditLog(new AuditLogEntry(IdGenerator.uuid("aud"), Instant.now(),
                admin.displayName(), "售后工单", "工单质检通过闭环", ticket.ticketNo(), true, false, sourceIp));
        return ticket;
    }

    @Transactional
    public ServiceTicket rateTicket(String ticketId, int rating, AuthPrincipal rider) {
        ServiceTicket ticket = aftersalesRepository.findTicketById(ticketId)
                .orElseThrow(() -> new DomainException(ErrorCode.COMMON_NOT_FOUND, "工单不存在"));
        ticket.rate(rating);
        return aftersalesRepository.saveTicket(ticket);
    }
}
