package com.trackflow.repository;

import com.trackflow.entity.Hub;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface HubRepository extends JpaRepository<Hub, Long> {
    boolean existsByHubCodeIgnoreCase(String hubCode);
    List<Hub> findByNameContainingIgnoreCaseOrCityContainingIgnoreCaseOrHubCodeContainingIgnoreCase(
            String name, String city, String hubCode);
}
