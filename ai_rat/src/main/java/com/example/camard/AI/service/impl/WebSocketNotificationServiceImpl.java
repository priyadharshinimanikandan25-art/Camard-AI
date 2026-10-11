package com.example.camard.AI.service.impl;

import com.example.camard.AI.dto.notification.NotificationResponse;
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
 * Uses Spring WebSocket (STOMP) to push real-time updates
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class WebSocketNotificationServiceImpl implements WebSocketNotificationService {
    
    private final SimpMessagingTemplate messagingTemplate;
    
    @Override
    public void sendNotificationToUser(Long userId, NotificationResponse notification) {
        log.info("Sending WebSocket notification to user: {}", userId);
        
        try {
            // Send to user's personal queue
            messagingTemplate.convertAndSendToUser(
                    userId.toString(),
                    "/queue/notifications",
                    notification
            );
        } catch (Exception e) {
            log.error("Error sending notification to user {}: {}", userId, e.getMessage());
        }
    }
    
    @Override
    public void broadcastToOrganization(Long organizationId, NotificationResponse notification) {
        log.info("Broadcasting notification to organization: {}", organizationId);
        
        try {
            // Broadcast to organization topic
            messagingTemplate.convertAndSend(
                    "/topic/organization/" + organizationId + "/notifications",
                    notification
            );
        } catch (Exception e) {
            log.error("Error broadcasting to organization {}: {}", organizationId, e.getMessage());
        }
    }
    
    @Override
    public void broadcastIncidentAlert(Long organizationId, String title, String message) {
        log.info("Broadcasting incident alert to organization: {}", organizationId);
        
        try {
            Map<String, Object> payload = new HashMap<>();
            payload.put("type", "INCIDENT_ALERT");
            payload.put("title", title);
            payload.put("message", message);
            payload.put("timestamp", LocalDateTime.now());
            
            messagingTemplate.convertAndSend(
                    "/topic/organization/" + organizationId + "/incidents",
                    payload
            );
        } catch (Exception e) {
            log.error("Error broadcasting incident alert: {}", e.getMessage());
        }
    }
    
    @Override
    public void sendIncidentStatusUpdate(Long organizationId, Long incidentId, String status) {
        log.info("Sending incident status update - incident: {}, status: {}", incidentId, status);
        
        try {
            Map<String, Object> update = new HashMap<>();
            update.put("type", "INCIDENT_STATUS_UPDATE");
            update.put("incidentId", incidentId);
            update.put("status", status);
            update.put("timestamp", LocalDateTime.now());
            
            messagingTemplate.convertAndSend(
                    "/topic/organization/" + organizationId + "/incidents/" + incidentId,
                    update
            );
        } catch (Exception e) {
            log.error("Error sending incident status update: {}", e.getMessage());
        }
    }
    
    @Override
    public void sendCameraStatusUpdate(Long organizationId, Long cameraId, String status) {
        log.info("Sending camera status update - camera: {}, status: {}", cameraId, status);
        
        try {
            Map<String, Object> update = new HashMap<>();
            update.put("type", "CAMERA_STATUS_UPDATE");
            update.put("cameraId", cameraId);
            update.put("status", status);
            update.put("timestamp", LocalDateTime.now());
            
            messagingTemplate.convertAndSend(
                    "/topic/organization/" + organizationId + "/cameras/" + cameraId,
                    update
            );
        } catch (Exception e) {
            log.error("Error sending camera status update: {}", e.getMessage());
        }
    }
    
    @Override
    public void sendGlobalNotification(Map<String, Object> data) {
        log.info("Sending global notification");
        
        try {
            messagingTemplate.convertAndSend("/topic/notifications/global", data);
        } catch (Exception e) {
            log.error("Error sending global notification: {}", e.getMessage());
        }
    }
    
    @Override
    public void sendIncidentAlert(Map<String, Object> data) {
        log.info("Sending incident alert: {}", data.get("incidentType"));
        
        try {
            messagingTemplate.convertAndSend("/topic/incidents/alerts", data);
        } catch (Exception e) {
            log.error("Error sending incident alert: {}", e.getMessage());
        }
    }
    
    @Override
    public void sendDashboardUpdate(Map<String, Object> data) {
        log.info("Sending dashboard update");
        
        try {
            messagingTemplate.convertAndSend("/topic/dashboard/updates", data);
        } catch (Exception e) {
            log.error("Error sending dashboard update: {}", e.getMessage());
        }
    }

}
