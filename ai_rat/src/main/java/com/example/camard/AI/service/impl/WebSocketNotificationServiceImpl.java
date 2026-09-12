package com.example.camard.AI.service.impl;

import com.example.camard.AI.service.WebSocketNotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

/**
 * Implementation of WebSocket notification service
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class WebSocketNotificationServiceImpl implements WebSocketNotificationService {
    
    private final SimpMessagingTemplate messagingTemplate;
    
    @Override
    public void sendGlobalNotification(Map<String, Object> message) {
        log.info("Sending global notification: {}", message.get("type"));
        
        Map<String, Object> notification = enrichMessage(message);
        messagingTemplate.convertAndSend("/topic/notifications", notification);
    }
    
    @Override
    public void sendIncidentAlert(Map<String, Object> incidentData) {
        log.info("Sending incident alert: {}", incidentData.get("incidentType"));
        
        Map<String, Object> alert = new HashMap<>();
        alert.put("type", "INCIDENT_ALERT");
        alert.put("severity", incidentData.get("riskLevel"));
        alert.put("data", incidentData);
        alert.put("timestamp", LocalDateTime.now().toString());
        
        // Send to global incident topic
        messagingTemplate.convertAndSend("/topic/incidents", alert);
        
        // Also send as general notification
        sendGlobalNotification(alert);
    }
    
    @Override
    public void sendCameraStatusUpdate(Long cameraId, Map<String, Object> status) {
        log.info("Sending camera status update for camera: {}", cameraId);
        
        Map<String, Object> update = new HashMap<>();
        update.put("type", "CAMERA_STATUS");
        update.put("cameraId", cameraId);
        update.put("status", status);
        update.put("timestamp", LocalDateTime.now().toString());
        
        // Send to camera-specific topic
        messagingTemplate.convertAndSend("/topic/camera/" + cameraId, update);
        
        // Send to global cameras topic
        messagingTemplate.convertAndSend("/topic/cameras", update);
    }
    
    @Override
    public void sendDashboardUpdate(Map<String, Object> stats) {
        log.debug("Sending dashboard update");
        
        Map<String, Object> update = new HashMap<>();
        update.put("type", "DASHBOARD_UPDATE");
        update.put("stats", stats);
        update.put("timestamp", LocalDateTime.now().toString());
        
        messagingTemplate.convertAndSend("/topic/dashboard", update);
    }
    
    @Override
    public void sendUserNotification(Long userId, Map<String, Object> message) {
        log.info("Sending notification to user: {}", userId);
        
        Map<String, Object> notification = enrichMessage(message);
        messagingTemplate.convertAndSendToUser(
                userId.toString(), 
                "/queue/notifications", 
                notification
        );
    }
    
    /**
     * Enrich message with metadata
     */
    private Map<String, Object> enrichMessage(Map<String, Object> message) {
        Map<String, Object> enriched = new HashMap<>(message);
        
        if (!enriched.containsKey("timestamp")) {
            enriched.put("timestamp", LocalDateTime.now().toString());
        }
        
        if (!enriched.containsKey("id")) {
            enriched.put("id", System.currentTimeMillis());
        }
        
        return enriched;
    }
}
