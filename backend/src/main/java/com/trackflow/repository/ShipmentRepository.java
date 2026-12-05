package com.trackflow.repository;

import com.trackflow.entity.Shipment;
import com.trackflow.enums.PriorityLevel;
import com.trackflow.enums.ShipmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface ShipmentRepository extends JpaRepository<Shipment, Long> {

    Optional<Shipment> findByTrackingNumberIgnoreCase(String trackingNumber);

    long countByStatus(ShipmentStatus status);

    @Query("SELECT COUNT(s) FROM Shipment s WHERE s.status NOT IN ('DELIVERED', 'CANCELLED') AND s.estimatedDeliveryDate < :today")
    long countOverdueShipments(@Param("today") LocalDate today);

    @Query("SELECT s FROM Shipment s WHERE s.status NOT IN ('DELIVERED', 'CANCELLED') AND s.estimatedDeliveryDate < :today ORDER BY s.estimatedDeliveryDate ASC")
    List<Shipment> findOverdueShipments(@Param("today") LocalDate today);

    @Query("""
            SELECT s FROM Shipment s
            WHERE (:search IS NULL OR LOWER(s.trackingNumber) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(s.recipientName) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(s.customer.name) LIKE LOWER(CONCAT('%', :search, '%')))
              AND (:status IS NULL OR s.status = :status)
              AND (:priority IS NULL OR s.priority = :priority)
            ORDER BY s.createdAt DESC
            """)
    List<Shipment> searchShipments(
            @Param("search") String search,
            @Param("status") ShipmentStatus status,
            @Param("priority") PriorityLevel priority);
}
