package com.example.camard.AI.controller;

import com.example.camard.AI.dto.ApiResponse;
import com.example.camard.AI.dto.DetectionRequest;
import com.example.camard.AI.dto.DetectionResponse;
import com.example.camard.AI.entity.Camera;
import com.example.camard.AI.enums.CameraStatus;
import com.example.camard.AI.event.CameraStatusChangedEvent;
import com.example.camard.AI.repository.CameraRepository;
import com.example.camard.AI.service.DetectionService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * REST Controller for crowd detection operations
 */
@Slf4j
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
@CrossOrigin(origins = "*", maxAge = 3600)
public class DetectionController {

    private final DetectionService detectionService;
    private final CameraRepository cameraRepository;
    private final ApplicationEventPublisher eventPublisher;

    /**
     * Process crowd detection from AI service
     * Public endpoint - no authentication required (called by AI service)
     *
     * @param request the detection request with crowd count, severity, confidence
     * @return response with incident ID if created/updated
     */
    @PostMapping("/detections/crowd")
    public ResponseEntity<ApiResponse<DetectionResponse>> processCrowdDetection(
            @RequestBody @Valid @NotNull DetectionRequest request) {
        
        log.info("Received crowd detection request for camera: {}", request.getCameraId());
        
        try {
            DetectionResponse response = detectionService.processDetection(request);
            return ResponseEntity.ok(new ApiResponse<>(
                    response.getMessage(),
                    response,
                    true,
                    200
            ));
        } catch (RuntimeException e) {
            log.error("Error processing detection: {}", e.getMessage());
            if (e.getMessage().contains("Camera not found")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(new ApiResponse<>(
                                e.getMessage(),
                                null,
                                false,
                                404
                        ));
            }
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ApiResponse<>(
                            "Error processing detection: " + e.getMessage(),
                            null,
                            false,
                            400
                    ));
        }
    }

    /**
     * Mark camera as offline
     * Authenticated endpoint - requires ADMIN, MANAGER, or SECURITY_OFFICER role
     *
     * @param id the camera ID
     * @return response indicating success
     */
    @PutMapping("/cameras/{id}/offline")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'SECURITY_OFFICER')")
    public ResponseEntity<ApiResponse<Void>> markCameraOffline(@PathVariable Long id) {
        
        log.info("Marking camera {} offline", id);
        
        try {
            Camera camera = cameraRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Camera not found"));
            
            CameraStatus previousStatus = camera.getStatus();
            camera.setStatus(CameraStatus.OFFLINE);
            cameraRepository.save(camera);
            
            // Publish camera status changed event
            eventPublisher.publishEvent(new CameraStatusChangedEvent(
                    this,
                    camera.getId(),
                    camera.getOrganization().getId(),
                    CameraStatus.OFFLINE,
                    previousStatus
            ));
            
            return ResponseEntity.ok(new ApiResponse<>(
                    "Camera marked offline",
                    null,
                    true,
                    200
            ));
        } catch (RuntimeException e) {
            log.error("Error marking camera offline: {}", e.getMessage());
            if (e.getMessage().contains("not found")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(new ApiResponse<>(
                                e.getMessage(),
                                null,
                                false,
                                404
                        ));
            }
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ApiResponse<>(
                            "Error marking camera offline: " + e.getMessage(),
                            null,
                            false,
                            400
                    ));
        }
    }
}
