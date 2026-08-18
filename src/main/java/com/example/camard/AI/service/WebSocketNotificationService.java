package com.example.camard.AI.service;

import java.util.Map;

/**
 * Service interface for WebSocket real-time notifications
 */
public interface WebSocketNotificationService {
    
    /**
     * Send notification to all connected clients
     * @param message Notification message
     */
    void sendGlobalNotification(Map<String, Object> message);
    
    /**
     * Send incident alert to all clients
     * @param incidentData Incident data
     */
    void sendIncidentAlert(Map<String, Object> incidentData);
    
    /**
     * Send camera status update
     * @param cameraId Camera ID
     * @param status Status data
     */
    void sendCameraStatusUpdate(Long cameraId, Map<String, Object> status);
    
    /**
     * Send dashboard stats update
     * @param stats Dashboard statistics
     */
    void sendDashboardUpdate(Map<String, Object> stats);
    
    /**
     * Send notification to specific user
     * @param userId User ID
     * @param message Notification message
     */
    void sendUserNotification(Long userId, Map<String, Object> message);
}
