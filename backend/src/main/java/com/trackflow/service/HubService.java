package com.trackflow.service;

import com.trackflow.entity.Hub;
import com.trackflow.exception.BusinessRuleException;
import com.trackflow.exception.ResourceNotFoundException;
import com.trackflow.repository.HubRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class HubService {

    private final HubRepository hubRepository;

    public HubService(HubRepository hubRepository) {
        this.hubRepository = hubRepository;
    }

    public List<Hub> findAll(String search) {
        if (search != null && !search.isBlank()) {
            return hubRepository.findByNameContainingIgnoreCaseOrCityContainingIgnoreCaseOrHubCodeContainingIgnoreCase(
                    search, search, search);
        }
        return hubRepository.findAll();
    }

    public Hub findById(Long id) {
        return hubRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Hub not found with id: " + id));
    }

    public Hub create(Hub hub) {
        if (hubRepository.existsByHubCodeIgnoreCase(hub.getHubCode())) {
            throw new BusinessRuleException("A hub with this hub code already exists.");
        }
        return hubRepository.save(hub);
    }

    public Hub update(Long id, Hub updated) {
        Hub existing = findById(id);
        if (!existing.getHubCode().equalsIgnoreCase(updated.getHubCode())
                && hubRepository.existsByHubCodeIgnoreCase(updated.getHubCode())) {
            throw new BusinessRuleException("A hub with this hub code already exists.");
        }
        existing.setHubCode(updated.getHubCode());
        existing.setName(updated.getName());
        existing.setCity(updated.getCity());
        existing.setAddress(updated.getAddress());
        existing.setCapacity(updated.getCapacity());
        existing.setManagerName(updated.getManagerName());
        existing.setContactPhone(updated.getContactPhone());
        return hubRepository.save(existing);
    }

    public void delete(Long id) {
        Hub existing = findById(id);
        hubRepository.delete(existing);
    }
}
