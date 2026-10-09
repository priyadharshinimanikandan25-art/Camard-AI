package com.example.camard.AI.controller;

import com.example.camard.AI.service.AIDetectionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Base64;
import java.util.HashMap;
import java.util.Map;

/**
 * REST Controller for AI Detection endpoints
 * Proxies requests to Python AI service (Flask on port 5000)
 */
@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
@Slf4j
public class AIDetectionController {
    
    private final AIDetectionService aiDetectionService;
    
    /**
     * Health check for AI service
     */
    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> checkHealth() {
        Map<String, Object> response = new HashMap<>();
        
        boolean available = aiDetectionService.isAIServiceAvailable();
        
        response.put("success", true);
        response.put("aiServiceAvailable", available);
        response.put("status", available ? "AI service is running" : "AI service is not available");
        
        return ResponseEntity.ok(response);
    }
    
    /**
     * Detect violence/crowd in image
     * @param request Contains base64 encoded image and optional threshold
     * @return Detection result
     */
    @PostMapping("/detect/violence")
    public ResponseEntity<Map<String, Object>> detectViolence(@RequestBody Map<String, Object> request) {
        log.info("Violence detection request received");
        
        try {
            String imageBase64 = (String) request.get("image");
            
            if (imageBase64 == null || imageBase64.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(createErrorResponse("Image data is required"));
            }
            
            // Decode base64 image
            byte[] imageBytes = Base64.getDecoder().decode(imageBase64);
            
            // Call AI service
            Map<String, Object> result = aiDetectionService.detectViolence(imageBytes);
            
            return ResponseEntity.ok(result);
            
        } catch (Exception e) {
            log.error("Error in violence detection: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(createErrorResponse(e.getMessage()));
        }
    }
    
    /**
     * Detect fire in image
     * @param request Contains base64 encoded image and optional threshold
     * @return Detection result
     */
    @PostMapping("/detect/fire")
    public ResponseEntity<Map<String, Object>> detectFire(@RequestBody Map<String, Object> request) {
        log.info("Fire detection request received");
        
        try {
            String imageBase64 = (String) request.get("image");
            
            if (imageBase64 == null || imageBase64.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(createErrorResponse("Image data is required"));
            }
            
            // Decode base64 image
            byte[] imageBytes = Base64.getDecoder().decode(imageBase64);
            
            // Call AI service
            Map<String, Object> result = aiDetectionService.detectFire(imageBytes);
            
            return ResponseEntity.ok(result);
            
        } catch (Exception e) {
            log.error("Error in fire detection: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(createErrorResponse(e.getMessage()));
        }
    }
    
    /**
     * Detect intrusion/unauthorized person in image
     * @param request Contains base64 encoded image and optional threshold
     * @return Detection result
     */
    @PostMapping("/detect/intrusion")
    public ResponseEntity<Map<String, Object>> detectIntrusion(@RequestBody Map<String, Object> request) {
        log.info("Intrusion detection request received");
        
        try {
            String imageBase64 = (String) request.get("image");
            
            if (imageBase64 == null || imageBase64.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(createErrorResponse("Image data is required"));
            }
            
            // Decode base64 image
            byte[] imageBytes = Base64.getDecoder().decode(imageBase64);
            
            // Call AI service
            Map<String, Object> result = aiDetectionService.detectIntrusion(imageBytes);
            
            return ResponseEntity.ok(result);
            
        } catch (Exception e) {
            log.error("Error in intrusion detection: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(createErrorResponse(e.getMessage()));
        }
    }
    
    /**
     * Detect all incident types in image
     * @param request Contains base64 encoded image and camera ID
     * @return Combined detection results
     */
    @PostMapping("/detect/all")
    public ResponseEntity<Map<String, Object>> detectAll(@RequestBody Map<String, Object> request) {
        log.info("All detections request received");
        
        try {
            String imageBase64 = (String) request.get("image");
            Long cameraId = request.get("cameraId") != null ? 
                    ((Number) request.get("cameraId")).longValue() : null;
            
            if (imageBase64 == null || imageBase64.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(createErrorResponse("Image data is required"));
            }
            
            // Decode base64 image
            byte[] imageBytes = Base64.getDecoder().decode(imageBase64);
            
            // Call AI service for all detections
            Map<String, Object> result = aiDetectionService.detectIncidents(imageBytes, cameraId);
            
            return ResponseEntity.ok(result);
            
        } catch (Exception e) {
            log.error("Error in all detections: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(createErrorResponse(e.getMessage()));
        }
    }
    
    /**
     * Create error response map
     */
    private Map<String, Object> createErrorResponse(String message) {
        Map<String, Object> response = new HashMap<>();
        response.put("success", false);
        response.put("detected", false);
        response.put("error", message);
        response.put("confidence", 0.0);
        return response;
    }
}
