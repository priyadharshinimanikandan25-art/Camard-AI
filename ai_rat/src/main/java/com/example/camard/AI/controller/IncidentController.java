package com.example.camard.AI.controller;

import com.example.camard.AI.dto.ApiResponse;
import com.example.camard.AI.dto.incident.IncidentCreateRequest;
import com.example.camard.AI.dto.incident.IncidentResponse;
import com.example.camard.AI.dto.incident.IncidentStatusUpdateRequest;
import com.example.camard.AI.entity.Incident;
import com.example.camard.AI.entity.User;
import com.example.camard.AI.enums.IncidentStatus;
import com.example.camard.AI.service.IncidentService;
import com.example.camard.AI.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

/**
 * REST Controller for Incident Management
 * Enforces organization isolation and incident workflow
 */
@Slf4j
@RestController
@RequestMapping("/api/v1/incidents")
@RequiredArgsConstructor
@CrossOrigin(origins = "*", maxAge = 3600)
public class IncidentController {
    
    private final IncidentService incidentService;
    private final UserService userService;
    
    /**
     * Create a new incident from AI detection
     * Requires ADMIN or SECURITY_OFFICER role
     */
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'SECURITY_OFFICER')")
    public ResponseEntity<ApiResponse<IncidentResponse>> createIncident(
            @Valid @RequestBody IncidentCreateRequest request) {
        
        log.info("Creating incident from detection for camera: {}", request.getCameraId());
        
        try {
            // Extract user org from JWT
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            String username = auth.getName();
            User currentUser = userService.getUserByEmail(username);
            Long userOrgId = currentUser.getOrganization().getId();
            
            // Validate DTO organizationId matches user's org
            if (request.getOrganizationId() != null && !request.getOrganizationId().equals(userOrgId)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(new ApiResponse<>(
                                "Forbidden: incident organization does not match user organization",
                                null,
                                false,
                                403
                        ));
            }
            
            // Ensure organizationId is set correctly
            request.setOrganizationId(userOrgId);
            
            Incident incident = incidentService.createIncident(request);
            IncidentResponse response = mapIncidentToResponse(incident);
            
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(new ApiResponse<>(
                            "Incident created successfully",
                            response,
                            true,
                            201
                    ));
        } catch (RuntimeException e) {
            log.error("Error creating incident: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ApiResponse<>(
                            "Failed to create incident: " + e.getMessage(),
                            null,
                            false,
                            400
                    ));
        }
    }
    
    /**
     * Get incident by ID
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECURITY_OFFICER', 'MANAGER', 'OPERATOR', 'VIEWER')")
    public ResponseEntity<ApiResponse<IncidentResponse>> getIncidentById(@PathVariable Long id) {
        
        log.info("Fetching incident: {}", id);
        
        try {
            Incident incident = incidentService.getIncidentById(id);
            IncidentResponse response = mapIncidentToResponse(incident);
            
            return ResponseEntity.ok(new ApiResponse<>(
                    "Incident retrieved successfully",
                    response,
                    true,
                    200
            ));
        } catch (RuntimeException e) {
            log.error("Incident not found: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse<>(
                            "Incident not found",
                            null,
                            false,
                            404
                    ));
        }
    }
    
    /**
     * Get all incidents for an organization
     */
    @GetMapping("/organization/{organizationId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECURITY_OFFICER', 'MANAGER', 'OPERATOR', 'VIEWER')")
    public ResponseEntity<ApiResponse<List<IncidentResponse>>> getIncidentsByOrganization(
            @PathVariable Long organizationId,
            @RequestParam(required = false) IncidentStatus status) {
        
        log.info("Fetching incidents for organization: {}, status: {}", organizationId, status);
        
        try {
            // Extract user org from JWT
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            String username = auth.getName();
            User currentUser = userService.getUserByEmail(username);
            Long userOrgId = currentUser.getOrganization().getId();
            
            // Validate org access (must be own org or ADMIN)
            if (!organizationId.equals(userOrgId)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(new ApiResponse<>(
                                "Forbidden: access denied to organization",
                                null,
                                false,
                                403
                        ));
            }
            
            List<Incident> incidents;
            if (status != null) {
                incidents = incidentService.getIncidentsByOrganizationAndStatus(organizationId, status);
            } else {
                incidents = incidentService.getIncidentsByOrganization(organizationId);
            }
            
            List<IncidentResponse> response = incidents.stream()
                    .map(this::mapIncidentToResponse)
                    .collect(Collectors.toList());
            
            return ResponseEntity.ok(new ApiResponse<>(
                    "Incidents retrieved successfully",
                    response,
                    true,
                    200
            ));
        } catch (Exception e) {
            log.error("Error fetching incidents: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponse<>(
                            "Failed to fetch incidents",
                            null,
                            false,
                            500
                    ));
        }
    }
    
    /**
     * Get incidents by camera
     */
    @GetMapping("/camera/{cameraId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECURITY_OFFICER', 'MANAGER', 'OPERATOR', 'VIEWER')")
    public ResponseEntity<ApiResponse<List<IncidentResponse>>> getIncidentsByCamera(@PathVariable Long cameraId) {
        
        log.info("Fetching incidents for camera: {}", cameraId);
        
        try {
            List<Incident> incidents = incidentService.getIncidentsByCamera(cameraId);
            List<IncidentResponse> response = incidents.stream()
                    .map(this::mapIncidentToResponse)
                    .collect(Collectors.toList());
            
            return ResponseEntity.ok(new ApiResponse<>(
                    "Incidents retrieved successfully",
                    response,
                    true,
                    200
            ));
        } catch (Exception e) {
            log.error("Error fetching incidents: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponse<>(
                            "Failed to fetch incidents",
                            null,
                            false,
                            500
                    ));
        }
    }
    
    /**
     * Get unresolved incidents for organization
     */
    @GetMapping("/organization/{organizationId}/unresolved")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECURITY_OFFICER', 'MANAGER')")
    public ResponseEntity<ApiResponse<List<IncidentResponse>>> getUnresolvedIncidents(
            @PathVariable Long organizationId) {
        
        log.info("Fetching unresolved incidents for organization: {}", organizationId);
        
        try {
            List<Incident> incidents = incidentService.getUnresolvedIncidents(organizationId);
            List<IncidentResponse> response = incidents.stream()
                    .map(this::mapIncidentToResponse)
                    .collect(Collectors.toList());
            
            return ResponseEntity.ok(new ApiResponse<>(
                    "Unresolved incidents retrieved successfully",
                    response,
                    true,
                    200
            ));
        } catch (Exception e) {
            log.error("Error fetching unresolved incidents: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponse<>(
                            "Failed to fetch incidents",
                            null,
                            false,
                            500
                    ));
        }
    }
    
    /**
     * Update incident status
     * Supports: NEW -> ACKNOWLEDGED -> INVESTIGATING -> RESOLVED
     */
    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECURITY_OFFICER', 'MANAGER', 'OPERATOR')")
    public ResponseEntity<ApiResponse<IncidentResponse>> updateIncidentStatus(
            @PathVariable Long id,
            @Valid @RequestBody IncidentStatusUpdateRequest request) {
        
        log.info("Updating incident {} status to {}", id, request.getStatus());
        
        try {
            Incident incident = incidentService.updateIncidentStatus(id, request);
            IncidentResponse response = mapIncidentToResponse(incident);
            
            return ResponseEntity.ok(new ApiResponse<>(
                    "Incident status updated successfully",
                    response,
                    true,
                    200
            ));
        } catch (RuntimeException e) {
            log.error("Error updating incident status: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ApiResponse<>(
                            "Failed to update incident status: " + e.getMessage(),
                            null,
                            false,
                            400
                    ));
        }
    }
    
    /**
     * Acknowledge incident (NEW -> ACKNOWLEDGED)
     */
    @PostMapping("/{id}/acknowledge")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECURITY_OFFICER', 'MANAGER', 'OPERATOR')")
    public ResponseEntity<ApiResponse<IncidentResponse>> acknowledgeIncident(
            @PathVariable Long id,
            @RequestParam(required = false) String notes) {
        
        log.info("Acknowledging incident: {}", id);
        
        try {
            // Extract user from JWT
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            String username = auth.getName();
            User currentUser = userService.getUserByEmail(username);
            Long userOrgId = currentUser.getOrganization().getId();
            
            // Validate org boundary
            Incident incident = incidentService.getIncidentByIdAndOrganization(id, userOrgId);
            
            // Call updated service with userName
            incident = incidentService.acknowledgeIncident(id, username, notes);
            IncidentResponse response = mapIncidentToResponse(incident);
            
            return ResponseEntity.ok(new ApiResponse<>(
                    "Incident acknowledged",
                    response,
                    true,
                    200
            ));
        } catch (RuntimeException e) {
            log.error("Error acknowledging incident: {}", e.getMessage());
            if (e.getMessage().contains("access denied")) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(new ApiResponse<>(
                                "Forbidden: incident belongs to a different organization",
                                null,
                                false,
                                403
                        ));
            }
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ApiResponse<>(
                            "Failed to acknowledge incident: " + e.getMessage(),
                            null,
                            false,
                            400
                    ));
        }
    }
    
    /**
     * Start investigation (ACKNOWLEDGED -> INVESTIGATING, assign to user)
     */
    @PostMapping("/{id}/start-investigation")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECURITY_OFFICER', 'MANAGER')")
    public ResponseEntity<ApiResponse<IncidentResponse>> startInvestigation(
            @PathVariable Long id,
            @RequestParam Long userId,
            @RequestParam(required = false) String notes) {
        
        log.info("Starting investigation for incident: {}, assigned to user: {}", id, userId);
        
        try {
            Incident incident = incidentService.startInvestigation(id, userId, notes);
            IncidentResponse response = mapIncidentToResponse(incident);
            
            return ResponseEntity.ok(new ApiResponse<>(
                    "Investigation started",
                    response,
                    true,
                    200
            ));
        } catch (RuntimeException e) {
            log.error("Error starting investigation: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ApiResponse<>(
                            "Failed to start investigation: " + e.getMessage(),
                            null,
                            false,
                            400
                    ));
        }
    }
    
    /**
     * Resolve incident (INVESTIGATING -> RESOLVED)
     */
    @PostMapping("/{id}/resolve")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECURITY_OFFICER', 'MANAGER')")
    public ResponseEntity<ApiResponse<IncidentResponse>> resolveIncident(
            @PathVariable Long id,
            @RequestParam(required = false) String resolutionNotes) {
        
        log.info("Resolving incident: {}", id);
        
        try {
            // Extract user from JWT
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            String username = auth.getName();
            User currentUser = userService.getUserByEmail(username);
            Long userOrgId = currentUser.getOrganization().getId();
            
            // Validate org boundary
            Incident incident = incidentService.getIncidentByIdAndOrganization(id, userOrgId);
            
            // Call updated service with userName
            incident = incidentService.resolveIncident(id, username, resolutionNotes);
            IncidentResponse response = mapIncidentToResponse(incident);
            
            return ResponseEntity.ok(new ApiResponse<>(
                    "Incident resolved",
                    response,
                    true,
                    200
            ));
        } catch (RuntimeException e) {
            log.error("Error resolving incident: {}", e.getMessage());
            if (e.getMessage().contains("access denied")) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(new ApiResponse<>(
                                "Forbidden: incident belongs to a different organization",
                                null,
                                false,
                                403
                        ));
            }
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ApiResponse<>(
                            "Failed to resolve incident: " + e.getMessage(),
                            null,
                            false,
                            400
                    ));
        }
    }
    
    /**
     * Assign incident to user
     */
    @PostMapping("/{id}/assign")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECURITY_OFFICER', 'MANAGER')")
    public ResponseEntity<ApiResponse<IncidentResponse>> assignIncident(
            @PathVariable Long id,
            @RequestParam Long userId) {
        
        log.info("Assigning incident: {} to user: {}", id, userId);
        
        try {
            Incident incident = incidentService.assignIncident(id, userId);
            IncidentResponse response = mapIncidentToResponse(incident);
            
            return ResponseEntity.ok(new ApiResponse<>(
                    "Incident assigned successfully",
                    response,
                    true,
                    200
            ));
        } catch (RuntimeException e) {
            log.error("Error assigning incident: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ApiResponse<>(
                            "Failed to assign incident: " + e.getMessage(),
                            null,
                            false,
                            400
                    ));
        }
    }
    
    /**
     * Helper to convert Incident to Response DTO
     */
    private IncidentResponse mapIncidentToResponse(Incident incident) {
        return IncidentResponse.builder()
                .id(incident.getId())
                .cameraId(incident.getCamera().getId())
                .cameraName(incident.getCamera().getCameraName())
                .organizationId(incident.getOrganization().getId())
                .incidentType(incident.getIncidentType())
                .detectedObject(incident.getDetectedObject())
                .riskLevel(incident.getRiskLevel())
                .severity(incident.getSeverity())
                .riskScore(incident.getRiskScore())
                .confidence(incident.getConfidence())
                .description(incident.getDescription())
                .status(incident.getStatus())
                .imageUrl(incident.getImageUrl())
                .videoUrl(incident.getVideoUrl())
                .detectedAt(incident.getDetectedAt())
                .acknowledgedAt(incident.getAcknowledgedAt())
                .resolvedAt(incident.getResolvedAt())
                .assignedUserId(incident.getAssignedUser() != null ? incident.getAssignedUser().getId() : null)
                .assignedUserName(incident.getAssignedUser() != null ? incident.getAssignedUser().getUsername() : null)
                .notes(incident.getNotes())
                .llmSummary(incident.getLlmSummary())
                .createdAt(incident.getCreatedAt())
                .updatedAt(incident.getUpdatedAt())
                .build();
    }
}
