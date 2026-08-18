package com.example.camard.AI.controller;

import com.example.camard.AI.service.WebSocketNotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

/**
 * Controller for WebSocket real-time notifications
 */
@Controller
@RequiredArgsConstructor
public class WebSocketController {
    
    private final WebSocketNotificationService webSocketNotificationService;
    
    /**
     * Handle incoming messages from clients
     */
    @MessageMapping("/message")
    @SendTo("/topic/notifications")
    public Map<String, Object> handleMessage(Map<String, Object> message) {
        return message;
    }
    
    /**
     * REST endpoint to test WebSocket notifications
     */
    @RestController
    @RequestMapping("/api/notifications")
    @CrossOrigin(origins = "*")
    @RequiredArgsConstructor
    public static class NotificationTestController {
        
        private final WebSocketNotificationService webSocketNotificationService;
        
        /**
         * Send test notification
         */
        @PostMapping("/test")
        public ResponseEntity<Map<String, Object>> sendTestNotification(@RequestBody Map<String, Object> request) {
            Map<String, Object> response = new HashMap<>();
            
            try {
                String type = (String) request.getOrDefault("type", "TEST");
                String message = (String) request.getOrDefault("message", "Test notification");
                
                Map<String, Object> notification = new HashMap<>();
                notification.put("type", type);
                notification.put("message", message);
                notification.put("title", "Test Notification");
                
                webSocketNotificationService.sendGlobalNotification(notification);
                
                response.put("success", true);
                response.put("message", "Notification sent successfully");
                
                return ResponseEntity.ok(response);
                
            } catch (Exception e) {
                response.put("success", false);
                response.put("message", e.getMessage());
                return ResponseEntity.badRequest().body(response);
            }
        }
        
        /**
         * Send test incident alert
         */
        @PostMapping("/test/incident")
        public ResponseEntity<Map<String, Object>> sendTestIncidentAlert() {
            Map<String, Object> response = new HashMap<>();
            
            try {
                Map<String, Object> incidentData = new HashMap<>();
                incidentData.put("incidentId", 999L);
                incidentData.put("incidentType", "VIOLENCE");
                incidentData.put("riskLevel", "HIGH");
                incidentData.put("cameraId", 1L);
                incidentData.put("confidence", 0.95);
                incidentData.put("description", "Test incident alert");
                
                webSocketNotificationService.sendIncidentAlert(incidentData);
                
                response.put("success", true);
                response.put("message", "Incident alert sent successfully");
                
                return ResponseEntity.ok(response);
                
            } catch (Exception e) {
                response.put("success", false);
                response.put("message", e.getMessage());
                return ResponseEntity.badRequest().body(response);
            }
        }
        
        /**
         * Send dashboard update
         */
        @PostMapping("/test/dashboard")
        public ResponseEntity<Map<String, Object>> sendTestDashboardUpdate() {
            Map<String, Object> response = new HashMap<>();
            
            try {
                Map<String, Object> stats = new HashMap<>();
                stats.put("totalCameras", 10);
                stats.put("activeCameras", 8);
                stats.put("todayIncidents", 5);
                stats.put("highRiskIncidents", 2);
                
                webSocketNotificationService.sendDashboardUpdate(stats);
                
                response.put("success", true);
                response.put("message", "Dashboard update sent successfully");
                
                return ResponseEntity.ok(response);
                
            } catch (Exception e) {
                response.put("success", false);
                response.put("message", e.getMessage());
                return ResponseEntity.badRequest().body(response);
            }
        }
    }
}
