package com.trackflow.dto;

import com.trackflow.enums.ShipmentStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class TrackingEventRequest {

    @NotNull(message = "Shipment ID is required")
    private Long shipmentId;

    private Long hubId;

    @NotNull(message = "Status is required")
    private ShipmentStatus status;

    @NotBlank(message = "Location is required")
    @Size(max = 150)
    private String location;

    @Size(max = 500)
    private String remarks;

    public Long getShipmentId() { return shipmentId; }
    public void setShipmentId(Long shipmentId) { this.shipmentId = shipmentId; }

    public Long getHubId() { return hubId; }
    public void setHubId(Long hubId) { this.hubId = hubId; }

    public ShipmentStatus getStatus() { return status; }
    public void setStatus(ShipmentStatus status) { this.status = status; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
}
