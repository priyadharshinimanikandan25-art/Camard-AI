package com.example.camard.AI.service.impl;

import com.example.camard.AI.dto.incident.IncidentCreateRequest;
import com.example.camard.AI.dto.incident.IncidentStatusUpdateRequest;
import com.example.camard.AI.dto.risk.RiskScoringResult;
import com.example.camard.AI.entity.*;
import com.example.camard.AI.enums.IncidentStatus;
import com.example.camard.AI.event.IncidentAcknowledgedEvent;
import com.example.camard.AI.event.IncidentCreatedEvent;
import com.example.camard.AI.event.IncidentResolvedEvent;
import com.example.camard.AI.repository.*;
import com.example.camard.AI.service.IncidentService;
import com.example.camard.AI.service.LLMSummaryService;
import com.example.camard.AI.service.RiskScoringService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class IncidentServiceImpl implements IncidentService {
    
    private final IncidentRepository incidentRepository;
    private final CameraRepository cameraRepository;
    private final OrganizationRepository organizationRepository;
    private final UserRepository userRepository;
    private final ApplicationEventPublisher eventPublisher;
    private final RiskScoringService riskScoringService;
    private final LLMSummaryService llmSummaryService;
    
    @Override
    public Incident createIncident(IncidentCreateRequest request) {
        log.info("Creating incident for camera: {}, organization: {}", 
                request.getCameraId(), request.getOrganizationId());
        
        // Fetch related entities
        Camera camera = cameraRepository.findById(request.getCameraId())
                .orElseThrow(() -> new RuntimeException("Camera not found"));
        
        Organization organization = organizationRepository.findById(request.getOrganizationId())
                .orElseThrow(() -> new RuntimeException("Organization not found"));
        
        // Create incident
        Incident incident = Incident.builder()
                .camera(camera)
                .organization(organization)
                .incidentType(request.getIncidentType())
                .detectedObject(request.getDetectedObject())
                .riskLevel(request.getRiskLevel())
                .severity(request.getRiskLevel() != null ? 
                        riskScoringService.mapRiskToSeverity(request.getRiskScore()) : null)
                .riskScore(request.getRiskScore())
                .confidence(request.getConfidence())
                .description(request.getDescription())
                .imageUrl(request.getImageUrl())
                .videoUrl(request.getVideoUrl())
                .detectedAt(request.getDetectedAt() != null ? 
                        request.getDetectedAt() : LocalDateTime.now())
                .status(IncidentStatus.NEW)
                .build();
        
        incident = incidentRepository.save(incident);
        
        // Publish incident created event for real-time notifications
        eventPublisher.publishEvent(new IncidentCreatedEvent(
                this,
                incident.getId(),
                incident.getCamera().getId(),
                incident.getOrganization().getId(),
                incident.getRiskLevel(),
                incident.getDetectedObject(),
                incident.getDetectedAt()
        ));
        
        return incident;
    }
    
    @Override
    @Transactional(readOnly = true)
    public Incident getIncidentById(Long id) {
        return incidentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Incident not found with id: " + id));
    }
    
    @Override
    @Transactional(readOnly = true)
    public List<Incident> getIncidentsByOrganization(Long organizationId) {
        return incidentRepository.findByOrganizationId(organizationId);
    }
    
    @Override
    @Transactional(readOnly = true)
    public List<Incident> getIncidentsByCamera(Long cameraId) {
        return incidentRepository.findByCameraId(cameraId);
    }
    
    @Override
    @Transactional(readOnly = true)
    public List<Incident> getIncidentsByStatus(IncidentStatus status) {
        return incidentRepository.findByStatus(status);
    }
    
    @Override
    @Transactional(readOnly = true)
    public List<Incident> getIncidentsByOrganizationAndStatus(Long organizationId, IncidentStatus status) {
        return incidentRepository.findByOrganizationIdAndStatus(organizationId, status);
    }
    
    @Override
    @Transactional(readOnly = true)
    public List<Incident> getUnresolvedIncidents(Long organizationId) {
        List<IncidentStatus> unresolvedStatuses = List.of(
                IncidentStatus.NEW,
                IncidentStatus.ACKNOWLEDGED,
                IncidentStatus.INVESTIGATING
        );
        
        return incidentRepository.findByOrganizationIdAndStatusIn(organizationId, unresolvedStatuses);
    }
    
    @Override
    public Incident updateIncidentStatus(Long incidentId, IncidentStatusUpdateRequest request) {
        log.info("Updating incident {} status to {}", incidentId, request.getStatus());
        
        Incident incident = getIncidentById(incidentId);
        IncidentStatus newStatus = request.getStatus();
        
        // Validate status transition
        validateStatusTransition(incident.getStatus(), newStatus);
        
        // Update status
        incident.setStatus(newStatus);
        
        // Update timestamps based on status
        switch (newStatus) {
            case ACKNOWLEDGED:
                incident.setAcknowledgedAt(LocalDateTime.now());
                break;
            case INVESTIGATING:
                if (request.getAssignedUserId() != null) {
                    User user = userRepository.findById(request.getAssignedUserId())
                            .orElseThrow(() -> new RuntimeException("User not found"));
                    incident.setAssignedUser(user);
                }
                break;
            case RESOLVED:
                incident.setResolvedAt(LocalDateTime.now());
                break;
        }
        
        // Add notes if provided
        if (request.getNotes() != null && !request.getNotes().isEmpty()) {
            incident.setNotes(request.getNotes());
        }
        
        return incidentRepository.save(incident);
    }
    
    @Override
    public Incident assignIncident(Long incidentId, Long userId) {
        log.info("Assigning incident {} to user {}", incidentId, userId);
        
        Incident incident = getIncidentById(incidentId);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        incident.setAssignedUser(user);
        return incidentRepository.save(incident);
    }
    
    @Override
    public Incident addNotes(Long incidentId, String notes) {
        Incident incident = getIncidentById(incidentId);
        incident.setNotes(notes);
        return incidentRepository.save(incident);
    }
    
    @Override
    @Transactional(readOnly = true)
    public String generateIncidentSummary(Long incidentId) {
        log.info("Generating incident summary for incident: {}", incidentId);
        
        Incident incident = getIncidentById(incidentId);
        
        // Use LLM service to generate summary
        String summary = llmSummaryService.generateIncidentSummary(incident);
        
        incident.setLlmSummary(summary);
        incidentRepository.save(incident);
        
        return summary;
    }
    
    @Override
    @Transactional(readOnly = true)
    public List<Incident> getIncidentsByDateRange(Long organizationId, LocalDateTime startDate, LocalDateTime endDate) {
        return incidentRepository.findByOrganizationIdAndDetectedAtBetween(organizationId, startDate, endDate);
    }
    
    @Override
    @Transactional(readOnly = true)
    public long countIncidentsByOrganization(Long organizationId) {
        return incidentRepository.countByOrganizationId(organizationId);
    }
    
    @Override
    @Transactional(readOnly = true)
    public long countUnresolvedIncidents(Long organizationId) {
        List<IncidentStatus> unresolvedStatuses = List.of(
                IncidentStatus.NEW,
                IncidentStatus.ACKNOWLEDGED,
                IncidentStatus.INVESTIGATING
        );
        
        return incidentRepository.countByOrganizationIdAndStatusIn(organizationId, unresolvedStatuses);
    }
    
    @Override
    @Transactional(readOnly = true)
    public Incident getIncidentByIdAndOrganization(Long incidentId, Long organizationId) {
        Incident incident = incidentRepository.findByIdAndOrganizationId(incidentId, organizationId);
        if (incident == null) {
            throw new RuntimeException("Incident not found or access denied");
        }
        return incident;
    }
    
    @Override
    public void deleteIncident(Long incidentId) {
        log.info("Deleting incident: {}", incidentId);
        if (!incidentRepository.existsById(incidentId)) {
            throw new RuntimeException("Incident not found with id: " + incidentId);
        }
        incidentRepository.deleteById(incidentId);
    }
    
    @Override
    public Incident acknowledgeIncident(Long incidentId, String userName, String notes) {
        log.info("Acknowledging incident: {}", incidentId);
        
        Incident incident = getIncidentById(incidentId);
        
        if (incident.getStatus() != IncidentStatus.NEW) {
            throw new RuntimeException("Can only acknowledge incidents with NEW status");
        }
        
        incident.setStatus(IncidentStatus.ACKNOWLEDGED);
        incident.setAcknowledgedAt(LocalDateTime.now());
        incident.setAcknowledgedBy(userName);
        
        if (notes != null && !notes.isEmpty()) {
            incident.setNotes(notes);
        }
        
        incident = incidentRepository.save(incident);
        
        // Publish incident acknowledged event
        eventPublisher.publishEvent(new IncidentAcknowledgedEvent(
                this,
                incident.getId(),
                incident.getOrganization().getId(),
                userName
        ));
        
        return incident;
    }
    
    @Override
    public Incident startInvestigation(Long incidentId, Long userId, String notes) {
        log.info("Starting investigation for incident: {}", incidentId);
        
        Incident incident = getIncidentById(incidentId);
        
        if (incident.getStatus() != IncidentStatus.ACKNOWLEDGED) {
            throw new RuntimeException("Can only start investigation for ACKNOWLEDGED incidents");
        }
        
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        incident.setStatus(IncidentStatus.INVESTIGATING);
        incident.setAssignedUser(user);
        
        if (notes != null && !notes.isEmpty()) {
            incident.setNotes(notes);
        }
        
        return incidentRepository.save(incident);
    }
    
    @Override
    public Incident resolveIncident(Long incidentId, String userName, String resolutionNotes) {
        log.info("Resolving incident: {}", incidentId);
        
        Incident incident = getIncidentById(incidentId);
        
        if (incident.getStatus() != IncidentStatus.INVESTIGATING) {
            throw new RuntimeException("Can only resolve incidents with INVESTIGATING status");
        }
        
        incident.setStatus(IncidentStatus.RESOLVED);
        incident.setResolvedAt(LocalDateTime.now());
        incident.setResolvedBy(userName);
        
        if (resolutionNotes != null && !resolutionNotes.isEmpty()) {
            incident.setNotes(resolutionNotes);
        }
        
        incident = incidentRepository.save(incident);
        
        // Publish incident resolved event
        eventPublisher.publishEvent(new IncidentResolvedEvent(
                this,
                incident.getId(),
                incident.getOrganization().getId(),
                userName
        ));
        
        return incident;
    }
    
    @Override
    @Transactional(readOnly = true)
    public java.util.Map<String, Long> getIncidentStats() {
        java.util.Map<String, Long> stats = new java.util.HashMap<>();
        stats.put("total", incidentRepository.count());
        stats.put("new", incidentRepository.countByStatus(IncidentStatus.NEW));
        stats.put("acknowledged", incidentRepository.countByStatus(IncidentStatus.ACKNOWLEDGED));
        stats.put("investigating", incidentRepository.countByStatus(IncidentStatus.INVESTIGATING));
        stats.put("resolved", incidentRepository.countByStatus(IncidentStatus.RESOLVED));
        return stats;
    }
    
    @Override
    @Transactional(readOnly = true)
    public long getTodayIncidents() {
        return incidentRepository.countTodayIncidents(LocalDateTime.now().minusDays(1));
    }
    
    @Override
    @Transactional(readOnly = true)
    public long getHighRiskIncidents() {
        return incidentRepository.countByRiskLevel(com.example.camard.AI.enums.RiskLevel.HIGH) +
               incidentRepository.countByRiskLevel(com.example.camard.AI.enums.RiskLevel.CRITICAL);
    }
    
    /**
     * Validate status transition
     */
    private void validateStatusTransition(IncidentStatus currentStatus, IncidentStatus newStatus) {
        if (currentStatus == newStatus) {
            return;
        }
        
        // Define valid transitions
        boolean validTransition = switch (currentStatus) {
            case NEW -> newStatus == IncidentStatus.ACKNOWLEDGED;
            case ACKNOWLEDGED -> newStatus == IncidentStatus.INVESTIGATING || newStatus == IncidentStatus.NEW;
            case INVESTIGATING -> newStatus == IncidentStatus.RESOLVED || newStatus == IncidentStatus.ACKNOWLEDGED;
            case RESOLVED -> false; // Cannot change from RESOLVED
            default -> false;
        };
        
        if (!validTransition) {
            throw new RuntimeException(
                    String.format("Invalid status transition from %s to %s", currentStatus, newStatus)
            );
        }
    }


}
