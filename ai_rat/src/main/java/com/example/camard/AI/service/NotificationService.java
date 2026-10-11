package com.example.camard.AI.service;

import com.example.camard.AI.dto.notification.NotificationResponse;
import com.example.camard.AI.entity.Notification;
import com.example.camard.AI.enums.NotificationStatus;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Service for managing in-app notifications
 * Handles notification creation, marking as read, and filtering
 */
public interface NotificationService {
    
    /**
     * Create notification for incident
     */
    Notification createNotification(
            Long incidentId,
            Long cameraId,
            Long organizationId,
            Long userId,
            String title,
            String message);
    
    /**
     * Create notification for user
     */
    Notification createNotificationForUser(
            Long userId,
            String title,
            String message,
            Long incidentId);
    
    /**
     * Broadcast notification to organization users
     */
    void broadcastNotification(
            Long organizationId,
            String title,
            String message,
            Long incidentId);
    
    /**
     * Get all unread notifications for user
     */
    List<Notification> getUnreadNotificationsForUser(Long userId);
    
    /**
     * Get all notifications for user
     */
    List<Notification> getNotificationsForUser(Long userId);
    
    /**
     * Get notifications for organization
     */
    List<Notification> getNotificationsForOrganization(Long organizationId);
    
    /**
     * Get notifications by status
     */
    List<Notification> getNotificationsByStatus(NotificationStatus status);
    
    /**
     * Mark notification as read
     */
    Notification markAsRead(Long notificationId);
    
    /**
     * Mark notification as unread
     */
    Notification markAsUnread(Long notificationId);
    
    /**
     * Mark all user notifications as read
     */
    void markAllAsReadForUser(Long userId);
    
    /**
     * Delete notification
     */
    void deleteNotification(Long notificationId);
    
    /**
     * Delete all notifications for user
     */
    void deleteAllForUser(Long userId);
    
    /**
     * Count unread notifications for user
     */
    long countUnreadForUser(Long userId);
    
    /**
     * Get notification by ID
     */
    Notification getNotificationById(Long id);
}
