package com.trackflow.dto;

public class DashboardStatsDTO {
    private long totalShipments;
    private long inTransitShipments;
    private long deliveredShipments;
    private long delayedShipments;
    private long overdueShipments;
    private long totalCustomers;
    private long totalDrivers;
    private long availableDrivers;
    private long totalHubs;

    public long getTotalShipments() { return totalShipments; }
    public void setTotalShipments(long totalShipments) { this.totalShipments = totalShipments; }

    public long getInTransitShipments() { return inTransitShipments; }
    public void setInTransitShipments(long inTransitShipments) { this.inTransitShipments = inTransitShipments; }

    public long getDeliveredShipments() { return deliveredShipments; }
    public void setDeliveredShipments(long deliveredShipments) { this.deliveredShipments = deliveredShipments; }

    public long getDelayedShipments() { return delayedShipments; }
    public void setDelayedShipments(long delayedShipments) { this.delayedShipments = delayedShipments; }

    public long getOverdueShipments() { return overdueShipments; }
    public void setOverdueShipments(long overdueShipments) { this.overdueShipments = overdueShipments; }

    public long getTotalCustomers() { return totalCustomers; }
    public void setTotalCustomers(long totalCustomers) { this.totalCustomers = totalCustomers; }

    public long getTotalDrivers() { return totalDrivers; }
    public void setTotalDrivers(long totalDrivers) { this.totalDrivers = totalDrivers; }

    public long getAvailableDrivers() { return availableDrivers; }
    public void setAvailableDrivers(long availableDrivers) { this.availableDrivers = availableDrivers; }

    public long getTotalHubs() { return totalHubs; }
    public void setTotalHubs(long totalHubs) { this.totalHubs = totalHubs; }
}
