package com.example.camard.AI.listener;

import com.example.camard.AI.component.SseEmitterRegistry;
import com.example.camard.AI.dto.notification.NotificationResponse;
import com.example.camard.AI.entity.Camera;
import com.example.camard.AI.entity.Notification;
import com.example.camard.AI.entity.User;
import com.example.camard.AI.enums.NotificationStatus;
import com.example.camard.AI.enums.NotificationType;
import com.example.camard.AI.enums.Severity;
import com.example.camard.AI.event.CameraStatusChangedEvent;
import com.example.camard.AI.event.IncidentAcknowledgedEvent;
import com.example.camard.AI.event.IncidentCreatedEvent;
import com.example.camard.AI.event.IncidentResolvedEvent;
import com.example.camard.AI.repository.CameraRepository;
import com.example.camard.AI.repository.NotificationRepository;
import com.example.camard.AI.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Event listener for incident and camera events
 * Creates notifications and broadcasts them via SSE
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class NotificationEventListener {
    
    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final CameraRepository cameraRepository;
    private final SseEmitterRegistry sseEmitterRegistry;
    
    @EventListener
    @Transactional
    public void onIncidentCreated(IncidentCreatedEvent event) {
        log.info("Processing IncidentCreatedEvent for incident: {}", event.getIncidentId());
        
        try {
            // Get all users in organization
            List<User> users = userRepository.findByOrganizationId(event.getOrganizationId());
            
            // Get camera name for message
            String cameraName = "Camera";
            if (event.getCameraId() != null) {
                Camera camera = cameraRepository.findById(event.getCameraId()).orElse(null);
                if (camera != null) {
                    cameraName = camera.getCameraName();
                }
            }
            
            // Create notification for each user
            for (User user : users) {
                String message = String.format("%s risk — %s detected on %s",
                        event.getRiskLevel(),
                        event.getDetectedObject(),
                        cameraName);
                
                Notification notification = Notification.builder()
                        .title("New Incident Detected")
                        .message(message)
                        .notificationType(NotificationType.ALERT)
                        .severity(mapRiskToSeverity(event.getRiskLevel()))
                        .status(NotificationStatus.DELIVERED)
                        .user(user)
                        .organization(user.getOrganization())
                        .createdAt(LocalDateTime.now())
                        .build();
                
                notification = notificationRepository.save(notification);
                
                // Send via SSE
                NotificationResponse response = mapToResponse(notification);
                sseEmitterRegistry.sendToUser(user.getId(), response);
            }
        } catch (Exception e) {
            log.error("Error processing IncidentCreatedEvent: {}", e.getMessage(), e);
        }
    }
    
    @EventListener
    @Transactional
    public void onIncidentAcknowledged(IncidentAcknowledgedEvent event) {
        log.info("Processing IncidentAcknowledgedEvent for incident: {}", event.getIncidentId());
        
        try {
            // Get all users in organization
            List<User> users = userRepository.findByOrganizationId(event.getOrganizationId());
            
            String message = String.format("Incident acknowledged by %s", event.getAcknowledgedBy());
            
            for (User user : users) {
                Notification notification = Notification.builder()
                        .title("Incident Acknowledged")
                        .message(message)
                        .notificationType(NotificationType.INFO)
                        .severity(Severity.LOW)
                        .status(NotificationStatus.DELIVERED)
                        .user(user)
                        .organization(user.getOrganization())
                        .createdAt(LocalDateTime.now())
                        .build();
                
                notification = notificationRepository.save(notification);
                
                // Send via SSE
                NotificationResponse response = mapToResponse(notification);
                sseEmitterRegistry.sendToUser(user.getId(), response);
            }
        } catch (Exception e) {
            log.error("Error processing IncidentAcknowledgedEvent: {}", e.getMessage(), e);
        }
    }
    
    @EventListener
    @Transactional
    public void onIncidentResolved(IncidentResolvedEvent event) {
        log.info("Processing IncidentResolvedEvent for incident: {}", event.getIncidentId());
        
        try {
            // Get all users in organization
            List<User> users = userRepository.findByOrganizationId(event.getOrganizationId());
            
            String message = String.format("Incident resolved by %s", event.getResolvedBy());
            
            for (User user : users) {
                Notification notification = Notification.builder()
                        .title("Incident Resolved")
                        .message(message)
                        .notificationType(NotificationType.INFO)
                        .severity(Severity.LOW)
                        .status(NotificationStatus.DELIVERED)
                        .user(user)
                        .organization(user.getOrganization())
                        .createdAt(LocalDateTime.now())
                        .build();
                
                notification = notificationRepository.save(notification);
                
                // Send via SSE
                NotificationResponse response = mapToResponse(notification);
                sseEmitterRegistry.sendToUser(user.getId(), response);
            }
        } catch (Exception e) {
            log.error("Error processing IncidentResolvedEvent: {}", e.getMessage(), e);
        }
    }
    
    @EventListener
    @Transactional
    public void onCameraStatusChanged(CameraStatusChangedEvent event) {
        log.info("Processing CameraStatusChangedEvent for camera: {}", event.getCameraId());
        
        try {
            // Only create notification if status changed to OFFLINE or ONLINE
            if (!event.getNewStatus().equals(event.getPreviousStatus())) {
                // Get all users in organization
                List<User> users = userRepository.findByOrganizationId(event.getOrganizationId());
                
                // Get camera name
                String cameraName = "Camera";
                Camera camera = cameraRepository.findById(event.getCameraId()).orElse(null);
                if (camera != null) {
                    cameraName = camera.getCameraName();
                }
                
                String title;
                Severity severity;
                
                if (event.getNewStatus().toString().equals("OFFLINE")) {
                    title = "Camera Offline";
                    severity = Severity.HIGH;
                } else if (event.getNewStatus().toString().equals("ONLINE")) {
                    title = "Camera Online";
                    severity = Severity.LOW;
                } else {
                    title = "Camera Status Changed";
                    severity = Severity.MEDIUM;
                }
                
                String message = String.format("%s is now %s", cameraName, event.getNewStatus());
                
                for (User user : users) {
                    Notification notification = Notification.builder()
                            .title(title)
                            .message(message)
                            .notificationType(NotificationType.ALERT)
                            .severity(severity)
                            .status(NotificationStatus.DELIVERED)
                            .user(user)
                            .organization(user.getOrganization())
                            .camera(camera)
                            .createdAt(LocalDateTime.now())
                            .build();
                    
                    notification = notificationRepository.save(notification);
                    
                    // Send via SSE
                    NotificationResponse response = mapToResponse(notification);
                    sseEmitterRegistry.sendToUser(user.getId(), response);
                }
            }
        } catch (Exception e) {
            log.error("Error processing CameraStatusChangedEvent: {}", e.getMessage(), e);
        }
    }
    
    private Severity mapRiskToSeverity(Object riskLevel) {
        String risk = riskLevel.toString().toUpperCase();
        return switch (risk) {
            case "CRITICAL" -> Severity.CRITICAL;
            case "HIGH" -> Severity.HIGH;
            case "MEDIUM" -> Severity.MEDIUM;
            default -> Severity.LOW;
        };
    }
    
    private NotificationResponse mapToResponse(Notification notification) {
        return NotificationResponse.builder()
                .id(notification.getId())
                .title(notification.getTitle())
                .message(notification.getMessage())
                .type(notification.getNotificationType())
                .severity(notification.getSeverity())
                .status(notification.getStatus())
                .userId(notification.getUser().getId())
                .organizationId(notification.getOrganization().getId())
                .createdAt(notification.getCreatedAt())
                .readAt(notification.getReadAt())
                .build();
    }
}
