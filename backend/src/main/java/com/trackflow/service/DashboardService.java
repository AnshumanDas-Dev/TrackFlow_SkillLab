package com.trackflow.service;

import com.trackflow.dto.DashboardStatsDTO;
import com.trackflow.enums.DriverStatus;
import com.trackflow.enums.ShipmentStatus;
import com.trackflow.repository.CustomerRepository;
import com.trackflow.repository.DriverRepository;
import com.trackflow.repository.HubRepository;
import com.trackflow.repository.ShipmentRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

@Service
public class DashboardService {

    private final ShipmentRepository shipmentRepository;
    private final CustomerRepository customerRepository;
    private final DriverRepository driverRepository;
    private final HubRepository hubRepository;

    public DashboardService(
            ShipmentRepository shipmentRepository,
            CustomerRepository customerRepository,
            DriverRepository driverRepository,
            HubRepository hubRepository) {
        this.shipmentRepository = shipmentRepository;
        this.customerRepository = customerRepository;
        this.driverRepository = driverRepository;
        this.hubRepository = hubRepository;
    }

    public DashboardStatsDTO getStats() {
        DashboardStatsDTO stats = new DashboardStatsDTO();
        stats.setTotalShipments(shipmentRepository.count());
        stats.setInTransitShipments(shipmentRepository.countByStatus(ShipmentStatus.IN_TRANSIT));
        stats.setDeliveredShipments(shipmentRepository.countByStatus(ShipmentStatus.DELIVERED));
        stats.setDelayedShipments(shipmentRepository.countByStatus(ShipmentStatus.DELAYED));
        stats.setOverdueShipments(shipmentRepository.countOverdueShipments(LocalDate.now()));
        stats.setTotalCustomers(customerRepository.count());
        stats.setTotalDrivers(driverRepository.count());
        stats.setAvailableDrivers(driverRepository.findByStatus(DriverStatus.AVAILABLE).size());
        stats.setTotalHubs(hubRepository.count());
        return stats;
    }
}
