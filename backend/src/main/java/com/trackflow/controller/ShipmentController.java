package com.trackflow.controller;

import com.trackflow.dto.ShipmentRequest;
import com.trackflow.entity.Shipment;
import com.trackflow.enums.PriorityLevel;
import com.trackflow.enums.ShipmentStatus;
import com.trackflow.service.ShipmentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/shipments")
public class ShipmentController {

    private final ShipmentService shipmentService;

    public ShipmentController(ShipmentService shipmentService) {
        this.shipmentService = shipmentService;
    }

    @GetMapping
    public List<Shipment> getAll(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) ShipmentStatus status,
            @RequestParam(required = false) PriorityLevel priority) {
        return shipmentService.findAll(search, status, priority);
    }

    @GetMapping("/overdue")
    public List<Shipment> getOverdue() {
        return shipmentService.findOverdue();
    }

    @GetMapping("/{id}")
    public Shipment getById(@PathVariable Long id) {
        return shipmentService.findById(id);
    }

    @GetMapping("/track/{trackingNumber}")
    public Shipment getByTrackingNumber(@PathVariable String trackingNumber) {
        return shipmentService.findByTrackingNumber(trackingNumber);
    }

    @PostMapping
    public ResponseEntity<Shipment> create(@Valid @RequestBody ShipmentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(shipmentService.create(request));
    }

    @PutMapping("/{id}")
    public Shipment update(@PathVariable Long id, @Valid @RequestBody ShipmentRequest request) {
        return shipmentService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        shipmentService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/export/csv")
    public ResponseEntity<String> exportCsv() {
        String csv = shipmentService.exportToCsv();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=trackflow-shipments.csv")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(csv);
    }
}
