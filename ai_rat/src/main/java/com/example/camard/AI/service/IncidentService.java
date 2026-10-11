package com.example.camard.AI.service;

import com.example.camard.AI.dto.incident.IncidentCreateRequest;
import com.example.camard.AI.dto.incident.IncidentResponse;
import com.example.camard.AI.dto.incident.IncidentStatusUpdateRequest;
import com.example.camard.AI.entity.Incident;
import com.example.camard.AI.enums.IncidentStatus;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * Service for managing incidents
 * Handles incident creation, status transitions, assignments, and filtering
 */
public interface IncidentService {
    
    /**
     * Create a new incident from AI detection
     */
    Incident createIncident(IncidentCreateRequest request);
    
    /**
     * Get incident by ID
     */
    Incident getIncidentById(Long id);
    
    /**
     * Get all incidents for an organization
     */
    List<Incident> getIncidentsByOrganization(Long organizationId);
    
    /**
     * Get incidents by camera
     */
    List<Incident> getIncidentsByCamera(Long cameraId);
    
    /**
     * Get incidents by status
     */
    List<Incident> getIncidentsByStatus(IncidentStatus status);
    
    /**
     * Get incidents by organization and status
     */
    List<Incident> getIncidentsByOrganizationAndStatus(Long organizationId, IncidentStatus status);
    
    /**
     * Get unresolved incidents for an organization
     */
    List<Incident> getUnresolvedIncidents(Long organizationId);
    
    /**
     * Update incident status and transition workflow
     * NEW -> ACKNOWLEDGED -> INVESTIGATING -> RESOLVED
     */
    Incident updateIncidentStatus(Long incidentId, IncidentStatusUpdateRequest request);
    
    /**
     * Assign incident to a user
     */
    Incident assignIncident(Long incidentId, Long userId);
    
    /**
     * Add notes to an incident
     */
    Incident addNotes(Long incidentId, String notes);
    
    /**
     * Generate LLM summary (placeholder)
     */
    String generateIncidentSummary(Long incidentId);
    
    /**
     * Get incidents by date range
     */
    List<Incident> getIncidentsByDateRange(Long organizationId, LocalDateTime startDate, LocalDateTime endDate);
    
    /**
     * Count incidents by organization
     */
    long countIncidentsByOrganization(Long organizationId);
    
    /**
     * Count unresolved incidents by organization
     */
    long countUnresolvedIncidents(Long organizationId);
    
    /**
     * Get incident by ID and organization (org boundary validation)
     */
    Incident getIncidentByIdAndOrganization(Long incidentId, Long organizationId);
    
    /**
     * Delete incident
     */
    void deleteIncident(Long incidentId);
    
    /**
     * Acknowledge incident (status change: NEW -> ACKNOWLEDGED)
     */
    Incident acknowledgeIncident(Long incidentId, String userName, String notes);
    
    /**
     * Start investigation (status change: ACKNOWLEDGED -> INVESTIGATING, assign to user)
     */
    Incident startInvestigation(Long incidentId, Long userId, String notes);
    
    /**
     * Resolve incident (status change: INVESTIGATING -> RESOLVED)
     */
    Incident resolveIncident(Long incidentId, String userName, String resolutionNotes);
    
    /**
     * Get incident statistics
     */
    Map<String, Long> getIncidentStats();
    
    /**
     * Get today's incidents
     */
    long getTodayIncidents();
    
    /**
     * Get high-risk incidents
     */
    long getHighRiskIncidents();
}
