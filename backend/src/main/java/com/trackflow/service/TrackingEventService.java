package com.trackflow.service;

import com.trackflow.dto.TrackingEventRequest;
import com.trackflow.entity.Hub;
import com.trackflow.entity.Shipment;
import com.trackflow.entity.TrackingEvent;
import com.trackflow.enums.ShipmentStatus;
import com.trackflow.exception.ResourceNotFoundException;
import com.trackflow.repository.HubRepository;
import com.trackflow.repository.ShipmentRepository;
import com.trackflow.repository.TrackingEventRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class TrackingEventService {

    private final TrackingEventRepository trackingEventRepository;
    private final ShipmentRepository shipmentRepository;
    private final HubRepository hubRepository;

    public TrackingEventService(
            TrackingEventRepository trackingEventRepository,
            ShipmentRepository shipmentRepository,
            HubRepository hubRepository) {
        this.trackingEventRepository = trackingEventRepository;
        this.shipmentRepository = shipmentRepository;
        this.hubRepository = hubRepository;
    }

    public List<TrackingEvent> findByShipmentId(Long shipmentId) {
        return trackingEventRepository.findByShipmentIdOrderByEventTimeDesc(shipmentId);
    }

    @Transactional
    public TrackingEvent addEvent(TrackingEventRequest request) {
        Shipment shipment = shipmentRepository.findById(request.getShipmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Shipment not found with id: " + request.getShipmentId()));

        Hub hub = null;
        if (request.getHubId() != null) {
            hub = hubRepository.findById(request.getHubId())
                    .orElseThrow(() -> new ResourceNotFoundException("Hub not found with id: " + request.getHubId()));
        }

        TrackingEvent event = new TrackingEvent();
        event.setShipment(shipment);
        event.setHub(hub);
        event.setStatus(request.getStatus());
        event.setLocation(request.getLocation());
        event.setRemarks(request.getRemarks());
        event.setEventTime(LocalDateTime.now());

        TrackingEvent saved = trackingEventRepository.save(event);

        // Synchronize shipment's current status
        shipment.setStatus(request.getStatus());
        if (request.getStatus() == ShipmentStatus.DELIVERED && shipment.getActualDeliveryDate() == null) {
            shipment.setActualDeliveryDate(LocalDateTime.now());
        }
        shipmentRepository.save(shipment);

        return saved;
    }

    public void deleteEvent(Long id) {
        TrackingEvent event = trackingEventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tracking event not found with id: " + id));
        trackingEventRepository.delete(event);
    }
}
