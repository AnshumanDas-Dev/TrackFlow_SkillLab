package com.trackflow;

import com.trackflow.dto.ShipmentRequest;
import com.trackflow.dto.TrackingEventRequest;
import com.trackflow.entity.Customer;
import com.trackflow.entity.Hub;
import com.trackflow.entity.Shipment;
import com.trackflow.enums.PriorityLevel;
import com.trackflow.enums.ShipmentStatus;
import com.trackflow.exception.BusinessRuleException;
import com.trackflow.service.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
class TrackFlowIntegrationTest {

    @Autowired private CustomerService customerService;
    @Autowired private HubService hubService;
    @Autowired private ShipmentService shipmentService;
    @Autowired private TrackingEventService trackingEventService;

    @Test
    void testShipmentCreationAndTrackingEventSync() {
        Customer customer = new Customer();
        customer.setName("Test Customer");
        customer.setEmail("test@trackflow.io");
        customer.setPhone("9998887776");
        customer.setAddress("123 Main St");
        customer.setCity("Bengaluru");
        customer = customerService.create(customer);

        Hub origin = new Hub();
        origin.setHubCode("BLR-01");
        origin.setName("Bengaluru Hub");
        origin.setCity("Bengaluru");
        origin.setAddress("Peenya");
        origin.setCapacity(1000);
        origin.setManagerName("Rao");
        origin.setContactPhone("080-1111");
        origin = hubService.create(origin);

        Hub dest = new Hub();
        dest.setHubCode("MAA-01");
        dest.setName("Chennai Hub");
        dest.setCity("Chennai");
        dest.setAddress("Ambattur");
        dest.setCapacity(1000);
        dest.setManagerName("Lakshmi");
        dest.setContactPhone("044-2222");
        dest = hubService.create(dest);

        ShipmentRequest req = new ShipmentRequest();
        req.setCustomerId(customer.getId());
        req.setOriginHubId(origin.getId());
        req.setDestinationHubId(dest.getId());
        req.setRecipientName("Receiver");
        req.setRecipientPhone("9876543210");
        req.setDeliveryAddress("Chennai");
        req.setWeightKg(new BigDecimal("5.50"));
        req.setPriority(PriorityLevel.EXPRESS);
        req.setEstimatedDeliveryDate(LocalDate.now().plusDays(2));

        Shipment created = shipmentService.create(req);
        assertNotNull(created.getTrackingNumber());
        assertEquals(ShipmentStatus.CREATED, created.getStatus());

        TrackingEventRequest eventReq = new TrackingEventRequest();
        eventReq.setShipmentId(created.getId());
        eventReq.setHubId(dest.getId());
        eventReq.setStatus(ShipmentStatus.DELIVERED);
        eventReq.setLocation("Chennai Hub");
        eventReq.setRemarks("Delivered to recipient");
        trackingEventService.addEvent(eventReq);

        Shipment updated = shipmentService.findById(created.getId());
        assertEquals(ShipmentStatus.DELIVERED, updated.getStatus());
        assertNotNull(updated.getActualDeliveryDate());
    }

    @Test
    void testSameOriginAndDestinationHubThrowsBusinessRuleException() {
        ShipmentRequest req = new ShipmentRequest();
        req.setCustomerId(1L);
        req.setOriginHubId(1L);
        req.setDestinationHubId(1L);
        req.setRecipientName("Receiver");
        req.setRecipientPhone("9876543210");
        req.setDeliveryAddress("Address");
        req.setWeightKg(new BigDecimal("2.0"));
        req.setPriority(PriorityLevel.STANDARD);
        req.setEstimatedDeliveryDate(LocalDate.now().plusDays(1));

        assertThrows(BusinessRuleException.class, () -> shipmentService.create(req));
    }
}
