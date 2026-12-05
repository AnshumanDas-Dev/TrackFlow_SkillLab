package com.trackflow.controller;

import com.trackflow.dto.TrackingEventRequest;
import com.trackflow.entity.TrackingEvent;
import com.trackflow.service.TrackingEventService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tracking-events")
public class TrackingEventController {

    private final TrackingEventService trackingEventService;

    public TrackingEventController(TrackingEventService trackingEventService) {
        this.trackingEventService = trackingEventService;
    }

    @GetMapping("/shipment/{shipmentId}")
    public List<TrackingEvent> getByShipment(@PathVariable Long shipmentId) {
        return trackingEventService.findByShipmentId(shipmentId);
    }

    @PostMapping
    public ResponseEntity<TrackingEvent> create(@Valid @RequestBody TrackingEventRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(trackingEventService.addEvent(request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        trackingEventService.deleteEvent(id);
        return ResponseEntity.noContent().build();
    }
}
