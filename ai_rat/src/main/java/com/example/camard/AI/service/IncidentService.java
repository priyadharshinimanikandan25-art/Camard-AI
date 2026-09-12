package com.example.camard.AI.service;

import com.example.camard.AI.dto.IncidentDTO;
import com.example.camard.AI.entity.Incident;
import com.example.camard.AI.enums.IncidentStatus;
import com.example.camard.AI.enums.RiskLevel;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public interface IncidentService {
    
    Incident createIncident(IncidentDTO incidentDTO);
    
    Incident updateIncident(Long id, IncidentDTO incidentDTO);
    
    void deleteIncident(Long id);
    
    Incident getIncidentById(Long id);
    
    List<Incident> getAllIncidents();
    
    List<Incident> getIncidentsByStatus(IncidentStatus status);
    
    List<Incident> getIncidentsByRiskLevel(RiskLevel riskLevel);
    
    List<Incident> getIncidentsByCameraId(Long cameraId);
    
    List<Incident> getIncidentsByDateRange(LocalDateTime startDate, LocalDateTime endDate);
    
    Incident updateIncidentStatus(Long id, IncidentStatus status, String userName);
    
    Incident acknowledgeIncident(Long id, String userName);
    
    Incident resolveIncident(Long id, String userName, String notes);
    
    Map<String, Long> getIncidentStats();
    
    long getTodayIncidents();
    
    long getHighRiskIncidents();
}
