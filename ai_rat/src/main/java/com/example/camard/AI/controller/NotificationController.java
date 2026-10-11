package com.example.camard.AI.controller;

import com.example.camard.AI.component.SseEmitterRegistry;
import com.example.camard.AI.dto.ApiResponse;
import com.example.camard.AI.dto.notification.NotificationResponse;
import com.example.camard.AI.dto.notification.NotificationMarkReadRequest;
import com.example.camard.AI.entity.Notification;
import com.example.camard.AI.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * REST Controller for In-App Notifications
 * Handles notification retrieval, marking as read, and deletion
 */
@Slf4j
@RestController
@RequestMapping("/api/v1/notifications")
@RequiredArgsConstructor
@CrossOrigin(origins = "*", maxAge = 3600)
public class NotificationController {
    
    private final NotificationService notificationService;
    private final SseEmitterRegistry sseEmitterRegistry;
    
    /**
     * Get all notifications for current user
     */
    @GetMapping("/user/{userId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECURITY_OFFICER', 'MANAGER', 'OPERATOR', 'VIEWER')")
    public ResponseEntity<ApiResponse<List<NotificationResponse>>> getUserNotifications(
            @PathVariable Long userId) {
        
        log.info("Fetching notifications for user: {}", userId);
        
        try {
            List<Notification> notifications = notificationService.getNotificationsForUser(userId);
            List<NotificationResponse> response = notifications.stream()
                    .map(this::mapNotificationToResponse)
                    .collect(Collectors.toList());
            
            return ResponseEntity.ok(new ApiResponse<>(
                    "Notifications retrieved successfully",
                    response,
                    true,
                    200
            ));
        } catch (Exception e) {
            log.error("Error fetching notifications: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponse<>(
                            "Failed to fetch notifications",
                            null,
                            false,
                            500
                    ));
        }
    }
    
    /**
     * Get unread notifications for user
     */
    @GetMapping("/user/{userId}/unread")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECURITY_OFFICER', 'MANAGER', 'OPERATOR', 'VIEWER')")
    public ResponseEntity<ApiResponse<List<NotificationResponse>>> getUnreadNotifications(
            @PathVariable Long userId) {
        
        log.info("Fetching unread notifications for user: {}", userId);
        
        try {
            List<Notification> notifications = notificationService.getUnreadNotificationsForUser(userId);
            List<NotificationResponse> response = notifications.stream()
                    .map(this::mapNotificationToResponse)
                    .collect(Collectors.toList());
            
            return ResponseEntity.ok(new ApiResponse<>(
                    "Unread notifications retrieved successfully",
                    response,
                    true,
                    200
            ));
        } catch (Exception e) {
            log.error("Error fetching unread notifications: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponse<>(
                            "Failed to fetch notifications",
                            null,
                            false,
                            500
                    ));
        }
    }
    
    /**
     * Get notifications for organization
     */
    @GetMapping("/organization/{organizationId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECURITY_OFFICER', 'MANAGER')")
    public ResponseEntity<ApiResponse<List<NotificationResponse>>> getOrganizationNotifications(
            @PathVariable Long organizationId) {
        
        log.info("Fetching notifications for organization: {}", organizationId);
        
        try {
            List<Notification> notifications = notificationService.getNotificationsForOrganization(organizationId);
            List<NotificationResponse> response = notifications.stream()
                    .map(this::mapNotificationToResponse)
                    .collect(Collectors.toList());
            
            return ResponseEntity.ok(new ApiResponse<>(
                    "Notifications retrieved successfully",
                    response,
                    true,
                    200
            ));
        } catch (Exception e) {
            log.error("Error fetching organization notifications: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponse<>(
                            "Failed to fetch notifications",
                            null,
                            false,
                            500
                    ));
        }
    }
    
    /**
     * Get notification by ID
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECURITY_OFFICER', 'MANAGER', 'OPERATOR', 'VIEWER')")
    public ResponseEntity<ApiResponse<NotificationResponse>> getNotificationById(@PathVariable Long id) {
        
        log.info("Fetching notification: {}", id);
        
        try {
            Notification notification = notificationService.getNotificationById(id);
            NotificationResponse response = mapNotificationToResponse(notification);
            
            return ResponseEntity.ok(new ApiResponse<>(
                    "Notification retrieved successfully",
                    response,
                    true,
                    200
            ));
        } catch (RuntimeException e) {
            log.error("Notification not found: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse<>(
                            "Notification not found",
                            null,
                            false,
                            404
                    ));
        }
    }
    
    /**
     * Mark notification as read
     */
    @PutMapping("/{id}/mark-read")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECURITY_OFFICER', 'MANAGER', 'OPERATOR', 'VIEWER')")
    public ResponseEntity<ApiResponse<NotificationResponse>> markAsRead(@PathVariable Long id) {
        
        log.info("Marking notification {} as read", id);
        
        try {
            Notification notification = notificationService.markAsRead(id);
            NotificationResponse response = mapNotificationToResponse(notification);
            
            return ResponseEntity.ok(new ApiResponse<>(
                    "Notification marked as read",
                    response,
                    true,
                    200
            ));
        } catch (RuntimeException e) {
            log.error("Error marking notification as read: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse<>(
                            "Failed to mark notification as read",
                            null,
                            false,
                            404
                    ));
        }
    }
    
    /**
     * Mark notification as unread
     */
    @PutMapping("/{id}/mark-unread")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECURITY_OFFICER', 'MANAGER', 'OPERATOR', 'VIEWER')")
    public ResponseEntity<ApiResponse<NotificationResponse>> markAsUnread(@PathVariable Long id) {
        
        log.info("Marking notification {} as unread", id);
        
        try {
            Notification notification = notificationService.markAsUnread(id);
            NotificationResponse response = mapNotificationToResponse(notification);
            
            return ResponseEntity.ok(new ApiResponse<>(
                    "Notification marked as unread",
                    response,
                    true,
                    200
            ));
        } catch (RuntimeException e) {
            log.error("Error marking notification as unread: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse<>(
                            "Failed to mark notification as unread",
                            null,
                            false,
                            404
                    ));
        }
    }
    
    /**
     * Mark all notifications as read for user
     */
    @PutMapping("/user/{userId}/mark-all-read")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECURITY_OFFICER', 'MANAGER', 'OPERATOR', 'VIEWER')")
    public ResponseEntity<ApiResponse<Void>> markAllAsRead(@PathVariable Long userId) {
        
        log.info("Marking all notifications as read for user: {}", userId);
        
        try {
            notificationService.markAllAsReadForUser(userId);
            
            return ResponseEntity.ok(new ApiResponse<>(
                    "All notifications marked as read",
                    null,
                    true,
                    200
            ));
        } catch (Exception e) {
            log.error("Error marking all notifications as read: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponse<>(
                            "Failed to mark notifications as read",
                            null,
                            false,
                            500
                    ));
        }
    }
    
    /**
     * Delete notification
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECURITY_OFFICER', 'MANAGER', 'OPERATOR', 'VIEWER')")
    public ResponseEntity<ApiResponse<Void>> deleteNotification(@PathVariable Long id) {
        
        log.info("Deleting notification: {}", id);
        
        try {
            notificationService.deleteNotification(id);
            
            return ResponseEntity.ok(new ApiResponse<>(
                    "Notification deleted successfully",
                    null,
                    true,
                    200
            ));
        } catch (RuntimeException e) {
            log.error("Error deleting notification: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse<>(
                            "Failed to delete notification",
                            null,
                            false,
                            404
                    ));
        }
    }
    
    /**
     * Get notification statistics for user
     */
    @GetMapping("/user/{userId}/stats")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECURITY_OFFICER', 'MANAGER', 'OPERATOR', 'VIEWER')")
    public ResponseEntity<ApiResponse<Map<String, Long>>> getNotificationStats(@PathVariable Long userId) {
        
        log.info("Fetching notification statistics for user: {}", userId);
        
        try {
            long totalNotifications = notificationService.getNotificationsForUser(userId).size();
            long unreadCount = notificationService.countUnreadForUser(userId);
            
            Map<String, Long> stats = new HashMap<>();
            stats.put("total", totalNotifications);
            stats.put("unread", unreadCount);
            stats.put("read", totalNotifications - unreadCount);
            
            return ResponseEntity.ok(new ApiResponse<>(
                    "Notification statistics retrieved successfully",
                    stats,
                    true,
                    200
            ));
        } catch (Exception e) {
            log.error("Error fetching notification statistics: {}", e.getMessage());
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
     * SSE endpoint for real-time notifications
     */
    @GetMapping("/stream")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECURITY_OFFICER', 'MANAGER', 'OPERATOR', 'VIEWER')")
    public SseEmitter subscribeToNotifications() {
        log.info("Client subscribing to SSE notifications");
        
        Long userId = getCurrentUserId();
        SseEmitter emitter = new SseEmitter(300000L); // 5 minute timeout
        
        sseEmitterRegistry.register(userId, emitter);
        
        // Send a connect acknowledgement
        try {
            emitter.send(SseEmitter.event()
                    .id(String.valueOf(System.currentTimeMillis()))
                    .name("connect")
                    .data("Connected to notification stream")
                    .comment("SSE connection established"));
            log.info("SSE connection established for user: {}", userId);
        } catch (IOException e) {
            log.error("Error sending initial SSE event: {}", e.getMessage());
            sseEmitterRegistry.remove(userId);
            throw new RuntimeException("Failed to establish SSE connection", e);
        }
        
        return emitter;
    }
    
    /**
     * Get current authenticated user ID from security context
     */
    private Long getCurrentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            throw new RuntimeException("User not authenticated");
        }
        
        Object principal = auth.getPrincipal();
        if (principal instanceof com.example.camard.AI.entity.User) {
            return ((com.example.camard.AI.entity.User) principal).getId();
        }
        
        throw new RuntimeException("Unable to extract user ID from authentication");
    }
    
    /**
     * Helper method to convert Notification to Response DTO
     */
    private NotificationResponse mapNotificationToResponse(Notification notification) {
        return NotificationResponse.builder()
                .id(notification.getId())
                .title(notification.getTitle())
                .message(notification.getMessage())
                .type(notification.getNotificationType())
                .severity(notification.getSeverity())
                .status(notification.getStatus())
                .incidentId(notification.getIncident() != null ? notification.getIncident().getId() : null)
                .cameraId(notification.getCamera() != null ? notification.getCamera().getId() : null)
                .organizationId(notification.getOrganization().getId())
                .userId(notification.getUser().getId())
                .createdAt(notification.getCreatedAt())
                .readAt(notification.getReadAt())
                .build();
    }
}
