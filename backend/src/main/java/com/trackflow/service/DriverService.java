package com.trackflow.service;

import com.trackflow.entity.Driver;
import com.trackflow.enums.DriverStatus;
import com.trackflow.exception.BusinessRuleException;
import com.trackflow.exception.ResourceNotFoundException;
import com.trackflow.repository.DriverRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DriverService {

    private final DriverRepository driverRepository;

    public DriverService(DriverRepository driverRepository) {
        this.driverRepository = driverRepository;
    }

    public List<Driver> findAll(String search, DriverStatus status) {
        if (status != null) {
            return driverRepository.findByStatus(status);
        }
        if (search != null && !search.isBlank()) {
            return driverRepository.findByFullNameContainingIgnoreCaseOrVehiclePlateContainingIgnoreCase(search, search);
        }
        return driverRepository.findAll();
    }

    public Driver findById(Long id) {
        return driverRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found with id: " + id));
    }

    public Driver create(Driver driver) {
        if (driverRepository.existsByPhone(driver.getPhone())) {
            throw new BusinessRuleException("A driver with this phone number already exists.");
        }
        if (driverRepository.existsByLicenseNumberIgnoreCase(driver.getLicenseNumber())) {
            throw new BusinessRuleException("A driver with this license number already exists.");
        }
        if (driverRepository.existsByVehiclePlateIgnoreCase(driver.getVehiclePlate())) {
            throw new BusinessRuleException("A driver with this vehicle plate already exists.");
        }
        return driverRepository.save(driver);
    }

    public Driver update(Long id, Driver updated) {
        Driver existing = findById(id);
        existing.setFullName(updated.getFullName());
        existing.setPhone(updated.getPhone());
        existing.setLicenseNumber(updated.getLicenseNumber());
        existing.setVehicleType(updated.getVehicleType());
        existing.setVehiclePlate(updated.getVehiclePlate());
        existing.setStatus(updated.getStatus());
        return driverRepository.save(existing);
    }

    public void delete(Long id) {
        Driver existing = findById(id);
        driverRepository.delete(existing);
    }
}
