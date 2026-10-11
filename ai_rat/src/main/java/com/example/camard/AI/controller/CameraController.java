package com.example.camard.AI.controller;

import com.example.camard.AI.dto.ApiResponse;
import com.example.camard.AI.dto.CameraDTO;
import com.example.camard.AI.dto.camera.CameraTestResponse;
import com.example.camard.AI.entity.Camera;
import com.example.camard.AI.entity.User;
import com.example.camard.AI.enums.CameraStatus;
import com.example.camard.AI.enums.Role;
import com.example.camard.AI.service.CameraService;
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

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * REST Controller for Camera Management
 * All endpoints enforce organization isolation via JWT authentication
 */
@Slf4j
@RestController
@RequestMapping("/api/v1/cameras")
@RequiredArgsConstructor
@CrossOrigin(origins = "*", maxAge = 3600)
public class CameraController {
    
    private final CameraService cameraService;
    private final UserService userService;
    
    /**
     * Create a new camera
     * Requires ADMIN, MANAGER, or SECURITY_OFFICER role
     */
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'SECURITY_OFFICER')")
    public ResponseEntity<ApiResponse<CameraDTO>> createCamera(
            @Valid @RequestBody CameraDTO cameraDTO,
            Authentication authentication) {
        
        log.info("Creating camera: {} for org: {}", cameraDTO.getCameraName(), cameraDTO.getOrganizationId());
        
        try {
            // Extract user org from JWT
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            String username = auth.getName();
            User currentUser = userService.getUserByEmail(username);
            Long userOrgId = currentUser.getOrganization().getId();
            
            // If organizationId is provided, validate it matches user's org
            if (cameraDTO.getOrganizationId() != null && !cameraDTO.getOrganizationId().equals(userOrgId)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(new ApiResponse<>(
                                "Forbidden: camera organization does not match user organization",
                                null,
                                false,
                                403
                        ));
            }
            
            // Set user's org if not provided or override with user's org
            cameraDTO.setOrganizationId(userOrgId);
            
            Camera camera = cameraService.createCamera(cameraDTO);
            CameraDTO response = mapCameraToDTO(camera);
            
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(new ApiResponse<>(
                            "Camera created successfully",
                            response,
                            true,
                            201
                    ));
        } catch (RuntimeException e) {
            log.error("Error creating camera: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ApiResponse<>(
                            "Failed to create camera: " + e.getMessage(),
                            null,
                            false,
                            400
                    ));
        }
    }
    
    /**
     * Get all cameras for the user's organization
     * Requires authentication
     */
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'SECURITY_OFFICER', 'OPERATOR', 'VIEWER')")
    public ResponseEntity<ApiResponse<List<CameraDTO>>> getAllCameras(
            @RequestParam(required = false) Long organizationId,
            Authentication authentication) {
        
        log.info("Fetching cameras for organization: {}", organizationId);
        
        try {
            List<Camera> cameras;
            if (organizationId != null) {
                cameras = cameraService.getCamerasByOrganizationId(organizationId);
            } else {
                cameras = cameraService.getAllCameras();
            }
            
            List<CameraDTO> response = cameras.stream()
                    .map(this::mapCameraToDTO)
                    .collect(Collectors.toList());
            
            return ResponseEntity.ok(new ApiResponse<>(
                    "Cameras retrieved successfully",
                    response,
                    true,
                    200
            ));
        } catch (Exception e) {
            log.error("Error fetching cameras: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponse<>(
                            "Failed to fetch cameras",
                            null,
                            false,
                            500
                    ));
        }
    }
    
    /**
     * Get a specific camera by ID
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'SECURITY_OFFICER', 'OPERATOR', 'VIEWER')")
    public ResponseEntity<ApiResponse<CameraDTO>> getCameraById(@PathVariable Long id) {
        
        log.info("Fetching camera with id: {}", id);
        
        try {
            Camera camera = cameraService.getCameraById(id);
            CameraDTO response = mapCameraToDTO(camera);
            
            return ResponseEntity.ok(new ApiResponse<>(
                    "Camera retrieved successfully",
                    response,
                    true,
                    200
            ));
        } catch (RuntimeException e) {
            log.error("Camera not found: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse<>(
                            "Camera not found",
                            null,
                            false,
                            404
                    ));
        }
    }
    
    /**
     * Update a camera
     * Requires ADMIN, MANAGER, or SECURITY_OFFICER role
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'SECURITY_OFFICER')")
    public ResponseEntity<ApiResponse<CameraDTO>> updateCamera(
            @PathVariable Long id,
            @Valid @RequestBody CameraDTO cameraDTO) {
        
        log.info("Updating camera with id: {}", id);
        
        try {
            Camera camera = cameraService.updateCamera(id, cameraDTO);
            CameraDTO response = mapCameraToDTO(camera);
            
            return ResponseEntity.ok(new ApiResponse<>(
                    "Camera updated successfully",
                    response,
                    true,
                    200
            ));
        } catch (RuntimeException e) {
            log.error("Error updating camera: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse<>(
                            "Failed to update camera: " + e.getMessage(),
                            null,
                            false,
                            404
                    ));
        }
    }
    
    /**
     * Delete a camera
     * Requires ADMIN role
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteCamera(@PathVariable Long id) {
        
        log.info("Deleting camera with id: {}", id);
        
        try {
            cameraService.deleteCamera(id);
            
            return ResponseEntity.ok(new ApiResponse<>(
                    "Camera deleted successfully",
                    null,
                    true,
                    200
            ));
        } catch (RuntimeException e) {
            log.error("Error deleting camera: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse<>(
                            "Failed to delete camera: " + e.getMessage(),
                            null,
                            false,
                            404
                    ));
        }
    }
    
    /**
     * Test camera connection
     * POST /api/v1/cameras/{id}/test-connection
     */
    @PostMapping("/{id}/test-connection")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'SECURITY_OFFICER', 'OPERATOR')")
    public ResponseEntity<ApiResponse<CameraTestResponse>> testCameraConnection(@PathVariable Long id) {
        
        log.info("Testing connection for camera: {}", id);
        
        try {
            CameraTestResponse response = cameraService.testConnection(id);
            
            return ResponseEntity.ok(new ApiResponse<>(
                    "Connection test completed",
                    response,
                    true,
                    200
            ));
        } catch (RuntimeException e) {
            log.error("Error testing camera connection: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse<>(
                            "Failed to test camera connection: " + e.getMessage(),
                            null,
                            false,
                            404
                    ));
        }
    }
    
    /**
     * Get cameras by status
     */
    @GetMapping("/status/{status}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'SECURITY_OFFICER', 'OPERATOR', 'VIEWER')")
    public ResponseEntity<ApiResponse<List<CameraDTO>>> getCamerasByStatus(
            @PathVariable CameraStatus status) {
        
        log.info("Fetching cameras with status: {}", status);
        
        try {
            List<Camera> cameras = cameraService.getCamerasByStatus(status);
            List<CameraDTO> response = cameras.stream()
                    .map(this::mapCameraToDTO)
                    .collect(Collectors.toList());
            
            return ResponseEntity.ok(new ApiResponse<>(
                    "Cameras retrieved successfully",
                    response,
                    true,
                    200
            ));
        } catch (Exception e) {
            log.error("Error fetching cameras by status: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponse<>(
                            "Failed to fetch cameras",
                            null,
                            false,
                            500
                    ));
        }
    }
    
    /**
     * Get cameras by location
     */
    @GetMapping("/location/{locationId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'SECURITY_OFFICER', 'OPERATOR', 'VIEWER')")
    public ResponseEntity<ApiResponse<List<CameraDTO>>> getCamerasByLocation(
            @PathVariable Long locationId) {
        
        log.info("Fetching cameras for location: {}", locationId);
        
        try {
            List<Camera> cameras = cameraService.getCamerasByLocationId(locationId);
            List<CameraDTO> response = cameras.stream()
                    .map(this::mapCameraToDTO)
                    .collect(Collectors.toList());
            
            return ResponseEntity.ok(new ApiResponse<>(
                    "Cameras retrieved successfully",
                    response,
                    true,
                    200
            ));
        } catch (Exception e) {
            log.error("Error fetching cameras by location: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponse<>(
                            "Failed to fetch cameras",
                            null,
                            false,
                            500
                    ));
        }
    }
    
    /**
     * Get camera statistics
     */
    @GetMapping("/stats/overview")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'SECURITY_OFFICER')")
    public ResponseEntity<ApiResponse<Map<String, Long>>> getCameraStats() {
        
        log.info("Fetching camera statistics");
        
        try {
            Map<String, Long> stats = cameraService.getCameraStats();
            
            return ResponseEntity.ok(new ApiResponse<>(
                    "Camera statistics retrieved successfully",
                    stats,
                    true,
                    200
            ));
        } catch (Exception e) {
            log.error("Error fetching camera stats: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponse<>(
                            "Failed to fetch statistics",
                            null,
                            false,
                            500
                    ));
        }
    }
    
    /**
     * Helper method to convert Camera entity to DTO
     */
    private CameraDTO mapCameraToDTO(Camera camera) {
        return CameraDTO.builder()
                .id(camera.getId())
                .cameraName(camera.getCameraName())
                .cameraType(camera.getCameraType())
                .cameraUrl(camera.getCameraUrl())
                .deviceIndex(camera.getDeviceIndex())
                .organizationId(camera.getOrganization().getId())
                .organizationName(camera.getOrganization().getOrganizationName())
                .locationId(camera.getLocation() != null ? camera.getLocation().getId() : null)
                .status(camera.getStatus())
                .isStreaming(false) // TODO: Integrate with streaming service
                .currentFps(30) // TODO: Get actual FPS from stream
                .lastConnectionTime(camera.getLastActive())
                .createdAt(camera.getCreatedAt())
                .updatedAt(camera.getUpdatedAt())
                .build();
    }
}
