package com.trackflow.repository;

import com.trackflow.entity.Driver;
import com.trackflow.enums.DriverStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DriverRepository extends JpaRepository<Driver, Long> {
    boolean existsByPhone(String phone);
    boolean existsByLicenseNumberIgnoreCase(String licenseNumber);
    boolean existsByVehiclePlateIgnoreCase(String vehiclePlate);
    List<Driver> findByStatus(DriverStatus status);
    List<Driver> findByFullNameContainingIgnoreCaseOrVehiclePlateContainingIgnoreCase(String name, String plate);
}
