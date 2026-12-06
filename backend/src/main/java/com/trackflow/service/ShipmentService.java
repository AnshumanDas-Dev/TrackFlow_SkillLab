package com.trackflow.service;

import com.trackflow.dto.ShipmentRequest;
import com.trackflow.entity.*;
import com.trackflow.enums.PriorityLevel;
import com.trackflow.enums.ShipmentStatus;
import com.trackflow.exception.BusinessRuleException;
import com.trackflow.exception.ResourceNotFoundException;
import com.trackflow.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Year;
import java.util.List;
import java.util.UUID;

@Service
public class ShipmentService {

    private final ShipmentRepository shipmentRepository;
    private final CustomerRepository customerRepository;
    private final DriverRepository driverRepository;
    private final HubRepository hubRepository;
    private final TrackingEventRepository trackingEventRepository;

    public ShipmentService(
            ShipmentRepository shipmentRepository,
            CustomerRepository customerRepository,
            DriverRepository driverRepository,
            HubRepository hubRepository,
            TrackingEventRepository trackingEventRepository) {
        this.shipmentRepository = shipmentRepository;
        this.customerRepository = customerRepository;
        this.driverRepository = driverRepository;
        this.hubRepository = hubRepository;
        this.trackingEventRepository = trackingEventRepository;
    }

    public List<Shipment> findAll(String search, ShipmentStatus status, PriorityLevel priority) {
        String normalizedSearch = (search != null && !search.isBlank()) ? search.trim() : null;
        return shipmentRepository.searchShipments(normalizedSearch, status, priority);
    }

    public List<Shipment> findOverdue() {
        return shipmentRepository.findOverdueShipments(LocalDate.now());
    }

    public Shipment findById(Long id) {
        return shipmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Shipment not found with id: " + id));
    }

    public Shipment findByTrackingNumber(String trackingNumber) {
        return shipmentRepository.findByTrackingNumberIgnoreCase(trackingNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Shipment not found with tracking number: " + trackingNumber));
    }

    @Transactional
    public Shipment create(ShipmentRequest request) {
        if (request.getOriginHubId().equals(request.getDestinationHubId())) {
            throw new BusinessRuleException("Origin hub and destination hub must be different.");
        }

        Customer customer = customerRepository.findById(request.getCustomerId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));
        Hub originHub = hubRepository.findById(request.getOriginHubId())
                .orElseThrow(() -> new ResourceNotFoundException("Origin hub not found"));
        Hub destHub = hubRepository.findById(request.getDestinationHubId())
                .orElseThrow(() -> new ResourceNotFoundException("Destination hub not found"));

        Driver driver = null;
        if (request.getDriverId() != null) {
            driver = driverRepository.findById(request.getDriverId())
                    .orElseThrow(() -> new ResourceNotFoundException("Driver not found"));
        }

        Shipment shipment = new Shipment();
        shipment.setTrackingNumber(generateTrackingNumber());
        shipment.setCustomer(customer);
        shipment.setDriver(driver);
        shipment.setOriginHub(originHub);
        shipment.setDestinationHub(destHub);
        shipment.setRecipientName(request.getRecipientName());
        shipment.setRecipientPhone(request.getRecipientPhone());
        shipment.setDeliveryAddress(request.getDeliveryAddress());
        shipment.setWeightKg(request.getWeightKg());
        shipment.setPriority(request.getPriority());
        shipment.setStatus(request.getStatus() != null ? request.getStatus() : ShipmentStatus.CREATED);
        shipment.setEstimatedDeliveryDate(request.getEstimatedDeliveryDate());
        shipment.setNotes(request.getNotes());

        Shipment saved = shipmentRepository.save(shipment);

        TrackingEvent initialEvent = new TrackingEvent();
        initialEvent.setShipment(saved);
        initialEvent.setHub(originHub);
        initialEvent.setStatus(saved.getStatus());
        initialEvent.setLocation(originHub.getName());
        initialEvent.setRemarks("Shipment registered at origin hub");
        trackingEventRepository.save(initialEvent);

        return saved;
    }

    @Transactional
    public Shipment update(Long id, ShipmentRequest request) {
        if (request.getOriginHubId().equals(request.getDestinationHubId())) {
            throw new BusinessRuleException("Origin hub and destination hub must be different.");
        }

        Shipment existing = findById(id);
        Customer customer = customerRepository.findById(request.getCustomerId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));
        Hub originHub = hubRepository.findById(request.getOriginHubId())
                .orElseThrow(() -> new ResourceNotFoundException("Origin hub not found"));
        Hub destHub = hubRepository.findById(request.getDestinationHubId())
                .orElseThrow(() -> new ResourceNotFoundException("Destination hub not found"));

        Driver driver = null;
        if (request.getDriverId() != null) {
            driver = driverRepository.findById(request.getDriverId())
                    .orElseThrow(() -> new ResourceNotFoundException("Driver not found"));
        }

        existing.setCustomer(customer);
        existing.setDriver(driver);
        existing.setOriginHub(originHub);
        existing.setDestinationHub(destHub);
        existing.setRecipientName(request.getRecipientName());
        existing.setRecipientPhone(request.getRecipientPhone());
        existing.setDeliveryAddress(request.getDeliveryAddress());
        existing.setWeightKg(request.getWeightKg());
        existing.setPriority(request.getPriority());
        if (request.getStatus() != null) {
            existing.setStatus(request.getStatus());
            if (request.getStatus() == ShipmentStatus.DELIVERED && existing.getActualDeliveryDate() == null) {
                existing.setActualDeliveryDate(LocalDateTime.now());
            }
        }
        existing.setEstimatedDeliveryDate(request.getEstimatedDeliveryDate());
        existing.setNotes(request.getNotes());

        return shipmentRepository.save(existing);
    }

    public void delete(Long id) {
        Shipment existing = findById(id);
        if (!trackingEventRepository.findByShipmentIdOrderByEventTimeDesc(id).isEmpty()) {
            throw new BusinessRuleException("Cannot delete shipment with existing tracking history.");
        }
        shipmentRepository.delete(existing);
    }

    public String exportToCsv() {
        List<Shipment> shipments = shipmentRepository.findAll();
        StringBuilder sb = new StringBuilder();
        sb.append("Tracking Number,Customer,Recipient,Origin Hub,Destination Hub,Driver,Weight (kg),Priority,Status,Estimated Delivery,Overdue\n");
        for (Shipment s : shipments) {
            sb.append(escapeCsv(s.getTrackingNumber())).append(',')
              .append(escapeCsv(s.getCustomer().getName())).append(',')
              .append(escapeCsv(s.getRecipientName())).append(',')
              .append(escapeCsv(s.getOriginHub().getHubCode())).append(',')
              .append(escapeCsv(s.getDestinationHub().getHubCode())).append(',')
              .append(escapeCsv(s.getDriver() != null ? s.getDriver().getFullName() : "Unassigned")).append(',')
              .append(s.getWeightKg()).append(',')
              .append(s.getPriority()).append(',')
              .append(s.getStatus()).append(',')
              .append(s.getEstimatedDeliveryDate()).append(',')
              .append(s.isOverdue() ? "YES" : "NO")
              .append('\n');
        }
        return sb.toString();
    }

    private String escapeCsv(String value) {
        if (value == null) return "";
        String escaped = value.replace("\"", "\"\"");
        return "\"" + escaped + "\"";
    }

    private String generateTrackingNumber() {
        String suffix = UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        return "TF-" + Year.now().getValue() + "-" + suffix;
    }
}
