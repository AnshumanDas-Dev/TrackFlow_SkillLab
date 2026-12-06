package com.trackflow.config;

import com.trackflow.entity.*;
import com.trackflow.enums.DriverStatus;
import com.trackflow.enums.PriorityLevel;
import com.trackflow.enums.ShipmentStatus;
import com.trackflow.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final CustomerRepository customerRepository;
    private final DriverRepository driverRepository;
    private final HubRepository hubRepository;
    private final ShipmentRepository shipmentRepository;
    private final TrackingEventRepository trackingEventRepository;

    public DataSeeder(
            CustomerRepository customerRepository,
            DriverRepository driverRepository,
            HubRepository hubRepository,
            ShipmentRepository shipmentRepository,
            TrackingEventRepository trackingEventRepository) {
        this.customerRepository = customerRepository;
        this.driverRepository = driverRepository;
        this.hubRepository = hubRepository;
        this.shipmentRepository = shipmentRepository;
        this.trackingEventRepository = trackingEventRepository;
    }

    @Override
    public void run(String... args) {
        if (customerRepository.count() > 0) {
            return;
        }

        Customer c1 = customer("Aarav Mehta", "aarav.mehta@apexretail.in", "+91-9820112233", "Apex Retail Pvt Ltd", "42 MG Road, Indiranagar", "Bengaluru");
        Customer c2 = customer("Priya Nair", "priya.nair@medicareplus.in", "+91-9845098765", "Medicare Plus", "18 Anna Salai, Teynampet", "Chennai");
        Customer c3 = customer("Rohan Kulkarni", "rohan@kulkarnitraders.com", "+91-9765432109", "Kulkarni Traders", "105 FC Road, Shivajinagar", "Pune");
        Customer c4 = customer("Sneha Verma", "sneha.verma@techparts.in", "+91-9811223344", "TechParts India", "77 Connaught Place", "New Delhi");
        customerRepository.saveAll(List.of(c1, c2, c3, c4));

        Driver d1 = driver("Vikram Singh", "+91-9900112233", "KA01-2019004512", "Box Truck (3.5T)", "KA-01-AB-4521", DriverStatus.ON_ROUTE);
        Driver d2 = driver("Suresh Babu", "+91-9900223344", "TN09-2018007821", "Cargo Van", "TN-09-CD-8832", DriverStatus.AVAILABLE);
        Driver d3 = driver("Manoj Patil", "+91-9900334455", "MH12-2020001190", "Heavy Trailer", "MH-12-EF-1904", DriverStatus.ON_ROUTE);
        Driver d4 = driver("Deepak Sharma", "+91-9900445566", "DL04-2017009934", "Delivery Van", "DL-04-GH-7710", DriverStatus.OFF_DUTY);
        driverRepository.saveAll(List.of(d1, d2, d3, d4));

        Hub h1 = hub("BLR-HUB-01", "Bengaluru Central Sortation Hub", "Bengaluru", "Peenya Industrial Area, Bengaluru", 5000, "Karthik Rao", "+91-80-28391100");
        Hub h2 = hub("MAA-HUB-02", "Chennai Port Logistics Hub", "Chennai", "Ambattur Industrial Estate, Chennai", 4200, "Lakshmi Sundaram", "+91-44-26253300");
        Hub h3 = hub("PNQ-HUB-03", "Pune West Distribution Hub", "Pune", "Chakan MIDC, Pune", 3500, "Amitabh Joshi", "+91-20-27894400");
        Hub h4 = hub("DEL-HUB-04", "Delhi NCR Express Hub", "New Delhi", "Okhla Phase III, New Delhi", 6000, "Rajesh Khanna", "+91-11-26385500");
        Hub h5 = hub("BOM-HUB-05", "Mumbai West Sea-Air Hub", "Mumbai", "Andheri East, Mumbai", 7500, "Sanjay Sawant", "+91-22-28201100");
        Hub h6 = hub("HYD-HUB-06", "Hyderabad Deccan Hub", "Hyderabad", "Shamshabad, Hyderabad", 4800, "Venkat Reddy", "+91-40-24002200");
        hubRepository.saveAll(List.of(h1, h2, h3, h4, h5, h6));

        Shipment s1 = shipment("TF-2026-1001", c1, d1, h1, h2, "Ananya Krishnan", "+91-9840111222", "Besant Nagar, Chennai", "14.50", PriorityLevel.EXPRESS, ShipmentStatus.IN_TRANSIT, LocalDate.now().plusDays(1), null, "Fragile electronics");
        Shipment s2 = shipment("TF-2026-1002", c2, d2, h2, h1, "Dr. Vivek Menon", "+91-9880222333", "Koramangala, Bengaluru", "6.20", PriorityLevel.CRITICAL, ShipmentStatus.OUT_FOR_DELIVERY, LocalDate.now(), null, "Medical supplies");
        Shipment s3 = shipment("TF-2026-1003", c3, d3, h3, h4, "Neha Gupta", "+91-9810333444", "Sector 18, Noida", "42.00", PriorityLevel.STANDARD, ShipmentStatus.DELAYED, LocalDate.now().minusDays(2), null, "Highway maintenance delay");
        Shipment s4 = shipment("TF-2026-1004", c4, null, h4, h3, "Siddharth Jain", "+91-9766444555", "Kothrud, Pune", "9.80", PriorityLevel.STANDARD, ShipmentStatus.DELIVERED, LocalDate.now().minusDays(1), LocalDateTime.now(), "Delivered at reception");
        Shipment s5 = shipment("TF-2026-1005", c1, d1, h5, h6, "Tarun Verma", "+91-9849555444", "Banjara Hills, Hyderabad", "18.00", PriorityLevel.EXPRESS, ShipmentStatus.IN_TRANSIT, LocalDate.now().plusDays(2), null, "Apparel consignment");
        shipmentRepository.saveAll(List.of(s1, s2, s3, s4, s5));

        trackingEventRepository.saveAll(List.of(
                event(s1, h1, ShipmentStatus.CREATED, "Bengaluru Central Sortation Hub", "Shipment registered"),
                event(s1, h1, ShipmentStatus.IN_TRANSIT, "Hosur Highway", "Departed Bengaluru toward Chennai"),
                event(s2, h2, ShipmentStatus.CREATED, "Chennai Port Logistics Hub", "Priority medical dispatch"),
                event(s2, h1, ShipmentStatus.OUT_FOR_DELIVERY, "Koramangala, Bengaluru", "Out for delivery"),
                event(s3, h3, ShipmentStatus.CREATED, "Pune West Distribution Hub", "Heavy freight booked"),
                event(s3, h3, ShipmentStatus.DELAYED, "NH-48 Corridor", "Transit delayed"),
                event(s4, h4, ShipmentStatus.CREATED, "Delhi NCR Express Hub", "Picked up"),
                event(s4, h3, ShipmentStatus.DELIVERED, "Kothrud, Pune", "Delivered to recipient"),
                event(s5, h5, ShipmentStatus.IN_TRANSIT, "Pune-Hyderabad Highway", "In transit to Hyderabad")
        ));
    }

    private Customer customer(String name, String email, String phone, String company, String address, String city) {
        Customer c = new Customer();
        c.setName(name); c.setEmail(email); c.setPhone(phone);
        c.setCompanyName(company); c.setAddress(address); c.setCity(city);
        return c;
    }

    private Driver driver(String name, String phone, String license, String vehicleType, String plate, DriverStatus status) {
        Driver d = new Driver();
        d.setFullName(name); d.setPhone(phone); d.setLicenseNumber(license);
        d.setVehicleType(vehicleType); d.setVehiclePlate(plate); d.setStatus(status);
        return d;
    }

    private Hub hub(String code, String name, String city, String address, int capacity, String manager, String phone) {
        Hub h = new Hub();
        h.setHubCode(code); h.setName(name); h.setCity(city); h.setAddress(address);
        h.setCapacity(capacity); h.setManagerName(manager); h.setContactPhone(phone);
        return h;
    }

    private Shipment shipment(String tn, Customer c, Driver d, Hub o, Hub dest, String rName, String rPhone, String addr, String w, PriorityLevel p, ShipmentStatus s, LocalDate est, LocalDateTime act, String notes) {
        Shipment sh = new Shipment();
        sh.setTrackingNumber(tn); sh.setCustomer(c); sh.setDriver(d);
        sh.setOriginHub(o); sh.setDestinationHub(dest);
        sh.setRecipientName(rName); sh.setRecipientPhone(rPhone); sh.setDeliveryAddress(addr);
        sh.setWeightKg(new BigDecimal(w)); sh.setPriority(p); sh.setStatus(s);
        sh.setEstimatedDeliveryDate(est); sh.setActualDeliveryDate(act); sh.setNotes(notes);
        return sh;
    }

    private TrackingEvent event(Shipment s, Hub h, ShipmentStatus status, String location, String remarks) {
        TrackingEvent e = new TrackingEvent();
        e.setShipment(s); e.setHub(h); e.setStatus(status);
        e.setLocation(location); e.setRemarks(remarks);
        return e;
    }
}
