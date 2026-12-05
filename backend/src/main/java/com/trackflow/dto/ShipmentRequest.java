package com.trackflow.dto;

import com.trackflow.enums.PriorityLevel;
import com.trackflow.enums.ShipmentStatus;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public class ShipmentRequest {

    @NotNull(message = "Customer ID is required")
    private Long customerId;

    private Long driverId;

    @NotNull(message = "Origin hub ID is required")
    private Long originHubId;

    @NotNull(message = "Destination hub ID is required")
    private Long destinationHubId;

    @NotBlank(message = "Recipient name is required")
    @Size(max = 120)
    private String recipientName;

    @NotBlank(message = "Recipient phone is required")
    @Size(max = 25)
    private String recipientPhone;

    @NotBlank(message = "Delivery address is required")
    @Size(max = 255)
    private String deliveryAddress;

    @NotNull(message = "Weight is required")
    @DecimalMin(value = "0.01", message = "Weight must be greater than 0")
    private BigDecimal weightKg;

    @NotNull(message = "Priority is required")
    private PriorityLevel priority;

    private ShipmentStatus status;

    @NotNull(message = "Estimated delivery date is required")
    private LocalDate estimatedDeliveryDate;

    @Size(max = 500)
    private String notes;

    public Long getCustomerId() { return customerId; }
    public void setCustomerId(Long customerId) { this.customerId = customerId; }

    public Long getDriverId() { return driverId; }
    public void setDriverId(Long driverId) { this.driverId = driverId; }

    public Long getOriginHubId() { return originHubId; }
    public void setOriginHubId(Long originHubId) { this.originHubId = originHubId; }

    public Long getDestinationHubId() { return destinationHubId; }
    public void setDestinationHubId(Long destinationHubId) { this.destinationHubId = destinationHubId; }

    public String getRecipientName() { return recipientName; }
    public void setRecipientName(String recipientName) { this.recipientName = recipientName; }

    public String getRecipientPhone() { return recipientPhone; }
    public void setRecipientPhone(String recipientPhone) { this.recipientPhone = recipientPhone; }

    public String getDeliveryAddress() { return deliveryAddress; }
    public void setDeliveryAddress(String deliveryAddress) { this.deliveryAddress = deliveryAddress; }

    public BigDecimal getWeightKg() { return weightKg; }
    public void setWeightKg(BigDecimal weightKg) { this.weightKg = weightKg; }

    public PriorityLevel getPriority() { return priority; }
    public void setPriority(PriorityLevel priority) { this.priority = priority; }

    public ShipmentStatus getStatus() { return status; }
    public void setStatus(ShipmentStatus status) { this.status = status; }

    public LocalDate getEstimatedDeliveryDate() { return estimatedDeliveryDate; }
    public void setEstimatedDeliveryDate(LocalDate estimatedDeliveryDate) { this.estimatedDeliveryDate = estimatedDeliveryDate; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
