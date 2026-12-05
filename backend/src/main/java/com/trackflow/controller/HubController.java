package com.trackflow.controller;

import com.trackflow.entity.Hub;
import com.trackflow.service.HubService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/hubs")
public class HubController {

    private final HubService hubService;

    public HubController(HubService hubService) {
        this.hubService = hubService;
    }

    @GetMapping
    public List<Hub> getAll(@RequestParam(required = false) String search) {
        return hubService.findAll(search);
    }

    @GetMapping("/{id}")
    public Hub getById(@PathVariable Long id) {
        return hubService.findById(id);
    }

    @PostMapping
    public ResponseEntity<Hub> create(@Valid @RequestBody Hub hub) {
        return ResponseEntity.status(HttpStatus.CREATED).body(hubService.create(hub));
    }

    @PutMapping("/{id}")
    public Hub update(@PathVariable Long id, @Valid @RequestBody Hub hub) {
        return hubService.update(id, hub);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        hubService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
