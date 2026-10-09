package com.example.camard.AI.controller;

import com.example.camard.AI.dto.IncidentDTO;
import com.example.camard.AI.entity.Incident;
import com.example.camard.AI.enums.IncidentStatus;
import com.example.camard.AI.enums.RiskLevel;
import com.example.camard.AI.service.IncidentService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/incidents")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class IncidentController {
    
    private final IncidentService incidentService;
    
    @PostMapping
    public ResponseEntity<Map<String, Object>> createIncident(@RequestBody IncidentDTO incidentDTO) {
        Map<String, Object> response = new HashMap<>();
        try {
            Incident incident = incidentService.createIncident(incidentDTO);
            response.put("success", true);
            response.put("message", "Incident created successfully");
            response.put("data", incident);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @GetMapping
    public ResponseEntity<Map<String, Object>> getAllIncidents() {
        Map<String, Object> response = new HashMap<>();
        try {
            List<Incident> incidents = incidentService.getAllIncidents();
            response.put("success", true);
            response.put("data", incidents);
            response.put("total", incidents.size());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getIncidentById(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();
        try {
            Incident incident = incidentService.getIncidentById(id);
            response.put("success", true);
            response.put("data", incident);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @GetMapping("/status/{status}")
    public ResponseEntity<Map<String, Object>> getIncidentsByStatus(@PathVariable IncidentStatus status) {
        Map<String, Object> response = new HashMap<>();
        try {
            List<Incident> incidents = incidentService.getIncidentsByStatus(status);
            response.put("success", true);
            response.put("data", incidents);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @GetMapping("/risk/{riskLevel}")
    public ResponseEntity<Map<String, Object>> getIncidentsByRiskLevel(@PathVariable RiskLevel riskLevel) {
        Map<String, Object> response = new HashMap<>();
        try {
            List<Incident> incidents = incidentService.getIncidentsByRiskLevel(riskLevel);
            response.put("success", true);
            response.put("data", incidents);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @GetMapping("/camera/{cameraId}")
    public ResponseEntity<Map<String, Object>> getIncidentsByCameraId(@PathVariable Long cameraId) {
        Map<String, Object> response = new HashMap<>();
        try {
            List<Incident> incidents = incidentService.getIncidentsByCameraId(cameraId);
            response.put("success", true);
            response.put("data", incidents);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @GetMapping("/date-range")
    public ResponseEntity<Map<String, Object>> getIncidentsByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        Map<String, Object> response = new HashMap<>();
        try {
            List<Incident> incidents = incidentService.getIncidentsByDateRange(startDate, endDate);
            response.put("success", true);
            response.put("data", incidents);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> updateIncident(@PathVariable Long id,
                                                              @RequestBody IncidentDTO incidentDTO) {
        Map<String, Object> response = new HashMap<>();
        try {
            Incident incident = incidentService.updateIncident(id, incidentDTO);
            response.put("success", true);
            response.put("message", "Incident updated successfully");
            response.put("data", incident);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @PutMapping("/{id}/acknowledge")
    public ResponseEntity<Map<String, Object>> acknowledgeIncident(@PathVariable Long id,
                                                                   @RequestParam String userName) {
        Map<String, Object> response = new HashMap<>();
        try {
            Incident incident = incidentService.acknowledgeIncident(id, userName);
            response.put("success", true);
            response.put("message", "Incident acknowledged successfully");
            response.put("data", incident);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @PutMapping("/{id}/resolve")
    public ResponseEntity<Map<String, Object>> resolveIncident(@PathVariable Long id,
                                                               @RequestParam String userName,
                                                               @RequestParam(required = false) String notes) {
        Map<String, Object> response = new HashMap<>();
        try {
            Incident incident = incidentService.resolveIncident(id, userName, notes);
            response.put("success", true);
            response.put("message", "Incident resolved successfully");
            response.put("data", incident);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteIncident(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();
        try {
            incidentService.deleteIncident(id);
            response.put("success", true);
            response.put("message", "Incident deleted successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getIncidentStats() {
        Map<String, Object> response = new HashMap<>();
        try {
            Map<String, Long> stats = incidentService.getIncidentStats();
            response.put("success", true);
            response.put("data", stats);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
}
