package com.example.camard.AI.service;

import com.example.camard.AI.dto.notification.NotificationResponse;

/**
 * Service for sending real-time WebSocket notifications
 * Broadcasts incidents and updates to connected clients
 */
public interface WebSocketNotificationService {
    
    /**
     * Send notification to specific user via WebSocket
     */
    void sendNotificationToUser(Long userId, NotificationResponse notification);
    
    /**
     * Broadcast notification to all users in organization
     */
    void broadcastToOrganization(Long organizationId, NotificationResponse notification);
    
    /**
     * Broadcast incident alert
     */
    void broadcastIncidentAlert(Long organizationId, String title, String message);
    
    /**
     * Send incident status update
     */
    void sendIncidentStatusUpdate(Long organizationId, Long incidentId, String status);
    
    /**
     * Send camera status update
     */
    void sendCameraStatusUpdate(Long organizationId, Long cameraId, String status);
    
    /**
     * Send global notification (to all connected clients)
     */
    void sendGlobalNotification(java.util.Map<String, Object> data);
    
    /**
     * Send incident alert
     */
    void sendIncidentAlert(java.util.Map<String, Object> data);
    
    /**
     * Send dashboard update
     */
    void sendDashboardUpdate(java.util.Map<String, Object> data);
}
