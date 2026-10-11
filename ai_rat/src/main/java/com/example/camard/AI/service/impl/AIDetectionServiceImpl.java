package com.example.camard.AI.service.impl;

import com.example.camard.AI.entity.Incident;
import com.example.camard.AI.enums.IncidentStatus;
import com.example.camard.AI.enums.IncidentType;
import com.example.camard.AI.enums.RiskLevel;
import com.example.camard.AI.repository.CameraRepository;
import com.example.camard.AI.repository.IncidentRepository;
import com.example.camard.AI.service.AIDetectionService;
import com.example.camard.AI.service.WebSocketNotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;

/**
 * Implementation of AI detection service
 * Communicates with Python AI service for incident detection
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AIDetectionServiceImpl implements AIDetectionService {
    
    @Value("${ai.service.url:http://localhost:5000}")
    private String aiServiceUrl;
    
    @Value("${ai.detection.threshold:0.7}")
    private double detectionThreshold;
    
    private final CameraRepository cameraRepository;
    private final IncidentRepository incidentRepository;
    private final WebSocketNotificationService webSocketNotificationService;
    private final RestTemplate restTemplate = new RestTemplate();
    
    @Override
    public Map<String, Object> detectIncidents(byte[] imageBytes, Long cameraId) {
        log.info("Detecting incidents for camera ID: {}", cameraId);
        
        Map<String, Object> result = new HashMap<>();
        
        try {
            // Check all detection types
            Map<String, Object> violenceResult = detectViolence(imageBytes);
            Map<String, Object> fireResult = detectFire(imageBytes);
            Map<String, Object> intrusionResult = detectIntrusion(imageBytes);
            
            boolean incidentDetected = false;
            IncidentType detectedType = null;
            RiskLevel riskLevel = RiskLevel.LOW;
            double maxConfidence = 0.0;
            
            // Check violence detection
            if ((boolean) violenceResult.getOrDefault("detected", false)) {
                double confidence = (double) violenceResult.getOrDefault("confidence", 0.0);
                if (confidence > maxConfidence) {
                    maxConfidence = confidence;
                    detectedType = IncidentType.VIOLENCE;
                    riskLevel = RiskLevel.HIGH;
                    incidentDetected = true;
                }
            }
            
            // Check fire detection
            if ((boolean) fireResult.getOrDefault("detected", false)) {
                double confidence = (double) fireResult.getOrDefault("confidence", 0.0);
                if (confidence > maxConfidence) {
                    maxConfidence = confidence;
                    detectedType = IncidentType.FIRE;
                    riskLevel = RiskLevel.HIGH;
                    incidentDetected = true;
                }
            }
            
            // Check intrusion detection
            if ((boolean) intrusionResult.getOrDefault("detected", false)) {
                double confidence = (double) intrusionResult.getOrDefault("confidence", 0.0);
                if (confidence > maxConfidence) {
                    maxConfidence = confidence;
                    detectedType = IncidentType.INTRUSION;
                    riskLevel = RiskLevel.MEDIUM;
                    incidentDetected = true;
                }
            }
            
            // If incident detected, create incident record
            if (incidentDetected && cameraId != null) {
                createIncidentRecord(cameraId, detectedType, riskLevel, maxConfidence);
            }
            
            result.put("success", true);
            result.put("incidentDetected", incidentDetected);
            result.put("incidentType", detectedType != null ? detectedType.name() : null);
            result.put("riskLevel", riskLevel.name());
            result.put("confidence", maxConfidence);
            result.put("violence", violenceResult);
            result.put("fire", fireResult);
            result.put("intrusion", intrusionResult);
            
        } catch (Exception e) {
            log.error("Error in incident detection: {}", e.getMessage());
            result.put("success", false);
            result.put("error", e.getMessage());
            result.put("incidentDetected", false);
        }
        
        return result;
    }
    
    @Override
    public Map<String, Object> detectViolence(byte[] frameBytes) {
        return callAIService("/detect/violence", frameBytes);
    }
    
    @Override
    public Map<String, Object> detectFire(byte[] frameBytes) {
        return callAIService("/detect/fire", frameBytes);
    }
    
    @Override
    public Map<String, Object> detectIntrusion(byte[] frameBytes) {
        return callAIService("/detect/intrusion", frameBytes);
    }
    
    @Override
    public boolean isAIServiceAvailable() {
        try {
            String url = aiServiceUrl + "/health";
            Map<String, Object> response = restTemplate.getForObject(url, Map.class);
            return response != null && (boolean) response.getOrDefault("healthy", false);
        } catch (Exception e) {
            log.warn("AI service not available: {}", e.getMessage());
            return false;
        }
    }
    
    /**
     * Call AI service endpoint with image data
     */
    private Map<String, Object> callAIService(String endpoint, byte[] imageBytes) {
        Map<String, Object> result = new HashMap<>();
        
        try {
            // Encode image to base64
            String base64Image = Base64.getEncoder().encodeToString(imageBytes);
            
            // Prepare request
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("image", base64Image);
            requestBody.put("threshold", detectionThreshold);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            
            HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);
            
            // Call AI service
            String url = aiServiceUrl + endpoint;
            Map<String, Object> response = restTemplate.postForObject(url, request, Map.class);
            
            if (response != null) {
                boolean detected = (boolean) response.getOrDefault("detected", false);
                double confidence = ((Number) response.getOrDefault("confidence", 0.0)).doubleValue();
                
                result.put("detected", detected);
                result.put("confidence", confidence);
                result.put("details", response.get("details"));
            } else {
                result.put("detected", false);
                result.put("confidence", 0.0);
                result.put("error", "No response from AI service");
            }
            
        } catch (Exception e) {
            log.error("Error calling AI service {}: {}", endpoint, e.getMessage());
            result.put("detected", false);
            result.put("confidence", 0.0);
            result.put("error", e.getMessage());
        }
        
        return result;
    }
    
    /**
     * Create incident record in database
     */
    private void createIncidentRecord(Long cameraId, IncidentType type, RiskLevel riskLevel, double confidence) {
        try {
            var camera = cameraRepository.findById(cameraId).orElse(null);
            if (camera == null) {
                log.warn("Camera not found for incident creation: {}", cameraId);
                return;
            }
            
            Incident incident = Incident.builder()
                    .camera(camera)
                    .organization(camera.getOrganization())
                    .incidentType(type)
                    .riskLevel(riskLevel)
                    .status(IncidentStatus.NEW)
                    .detectedAt(LocalDateTime.now())
                    .description(String.format("%s detected with %.2f%% confidence", 
                            type.name(), confidence * 100))
                    .confidence(confidence)
                    .build();
            
            Incident savedIncident = incidentRepository.save(incident);
            log.info("Created incident record: {} for camera {}", type, cameraId);
            
            // Send WebSocket notification
            Map<String, Object> incidentData = new HashMap<>();
            incidentData.put("incidentId", savedIncident.getId());
            incidentData.put("incidentType", type.name());
            incidentData.put("riskLevel", riskLevel.name());
            incidentData.put("cameraId", cameraId);
            incidentData.put("confidence", confidence);
            incidentData.put("detectedAt", savedIncident.getDetectedAt().toString());
            incidentData.put("description", savedIncident.getDescription());
            
            // Broadcast incident alert via WebSocket
            webSocketNotificationService.broadcastIncidentAlert(
                    savedIncident.getOrganization().getId(),
                    String.format("Incident Detected: %s", type),
                    savedIncident.getDescription()
            );
            
        } catch (Exception e) {
            log.error("Error creating incident record: {}", e.getMessage());
        }
    }
}
