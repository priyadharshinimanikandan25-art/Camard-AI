package com.example.camard.AI.service.impl;

import com.example.camard.AI.entity.*;
import com.example.camard.AI.enums.NotificationStatus;
import com.example.camard.AI.enums.NotificationType;
import com.example.camard.AI.enums.Severity;
import com.example.camard.AI.repository.*;
import com.example.camard.AI.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class NotificationServiceImpl implements NotificationService {
    
    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final OrganizationRepository organizationRepository;
    private final IncidentRepository incidentRepository;
    private final CameraRepository cameraRepository;
    
    @Override
    public Notification createNotification(
            Long incidentId,
            Long cameraId,
            Long organizationId,
            Long userId,
            String title,
            String message) {
        
        log.info("Creating notification for user: {}, incident: {}", userId, incidentId);
        
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        Organization org = organizationRepository.findById(organizationId)
                .orElseThrow(() -> new RuntimeException("Organization not found"));
        
        Incident incident = incidentRepository.findById(incidentId)
                .orElseThrow(() -> new RuntimeException("Incident not found"));
        
        Camera camera = cameraRepository.findById(cameraId)
                .orElseThrow(() -> new RuntimeException("Camera not found"));
        
        Notification notification = Notification.builder()
                .title(title)
                .message(message)
                .notificationType(NotificationType.PUSH)
                .severity(incident.getSeverity() != null ? incident.getSeverity() : Severity.MEDIUM)
                .status(NotificationStatus.UNREAD)
                .incident(incident)
                .camera(camera)
                .organization(org)
                .user(user)
                .build();
        
        return notificationRepository.save(notification);
    }
    
    @Override
    public Notification createNotificationForUser(
            Long userId,
            String title,
            String message,
            Long incidentId) {
        
        log.info("Creating notification for user: {}", userId);
        
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        Incident incident = null;
        if (incidentId != null) {
            incident = incidentRepository.findById(incidentId)
                    .orElseThrow(() -> new RuntimeException("Incident not found"));
        }
        
        Notification notification = Notification.builder()
                .title(title)
                .message(message)
                .notificationType(NotificationType.ALERT)
                .severity(Severity.MEDIUM)
                .status(NotificationStatus.UNREAD)
                .incident(incident)
                .organization(user.getOrganization())
                .user(user)
                .build();
        
        return notificationRepository.save(notification);
    }
    
    @Override
    public void broadcastNotification(
            Long organizationId,
            String title,
            String message,
            Long incidentId) {
        
        log.info("Broadcasting notification to organization: {}", organizationId);
        
        Organization org = organizationRepository.findById(organizationId)
                .orElseThrow(() -> new RuntimeException("Organization not found"));
        
        // Get all users in organization
        List<User> orgUsers = userRepository.findByOrganizationId(organizationId);
        
        Incident incident = null;
        if (incidentId != null) {
            incident = incidentRepository.findById(incidentId).orElse(null);
        }
        
        // Create notification for each user
        for (User user : orgUsers) {
            Notification notification = Notification.builder()
                    .title(title)
                    .message(message)
                    .notificationType(NotificationType.PUSH)
                    .severity(incident != null ? incident.getSeverity() : Severity.MEDIUM)
                    .status(NotificationStatus.UNREAD)
                    .incident(incident)
                    .organization(org)
                    .user(user)
                    .build();
            
            notificationRepository.save(notification);
        }
        
        log.info("Broadcasted notification to {} users", orgUsers.size());
    }
    
    @Override
    @Transactional(readOnly = true)
    public List<Notification> getUnreadNotificationsForUser(Long userId) {
        return notificationRepository.findByUserIdAndStatus(userId, NotificationStatus.UNREAD);
    }
    
    @Override
    @Transactional(readOnly = true)
    public List<Notification> getNotificationsForUser(Long userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }
    
    @Override
    @Transactional(readOnly = true)
    public List<Notification> getNotificationsForOrganization(Long organizationId) {
        return notificationRepository.findByOrganizationIdOrderByCreatedAtDesc(organizationId);
    }
    
    @Override
    @Transactional(readOnly = true)
    public List<Notification> getNotificationsByStatus(NotificationStatus status) {
        return notificationRepository.findByStatus(status);
    }
    
    @Override
    public Notification markAsRead(Long notificationId) {
        log.info("Marking notification {} as read", notificationId);
        
        Notification notification = getNotificationById(notificationId);
        notification.setStatus(NotificationStatus.READ);
        notification.setReadAt(LocalDateTime.now());
        
        return notificationRepository.save(notification);
    }
    
    @Override
    public Notification markAsUnread(Long notificationId) {
        log.info("Marking notification {} as unread", notificationId);
        
        Notification notification = getNotificationById(notificationId);
        notification.setStatus(NotificationStatus.UNREAD);
        notification.setReadAt(null);
        
        return notificationRepository.save(notification);
    }
    
    @Override
    public void markAllAsReadForUser(Long userId) {
        log.info("Marking all notifications as read for user: {}", userId);
        
        List<Notification> unreadNotifications = getUnreadNotificationsForUser(userId);
        LocalDateTime now = LocalDateTime.now();
        
        for (Notification notification : unreadNotifications) {
            notification.setStatus(NotificationStatus.READ);
            notification.setReadAt(now);
        }
        
        notificationRepository.saveAll(unreadNotifications);
    }
    
    @Override
    public void deleteNotification(Long notificationId) {
        log.info("Deleting notification: {}", notificationId);
        
        if (!notificationRepository.existsById(notificationId)) {
            throw new RuntimeException("Notification not found");
        }
        
        notificationRepository.deleteById(notificationId);
    }
    
    @Override
    public void deleteAllForUser(Long userId) {
        log.info("Deleting all notifications for user: {}", userId);
        
        List<Notification> userNotifications = getNotificationsForUser(userId);
        notificationRepository.deleteAll(userNotifications);
    }
    
    @Override
    @Transactional(readOnly = true)
    public long countUnreadForUser(Long userId) {
        return notificationRepository.countByUserIdAndStatus(userId, NotificationStatus.UNREAD);
    }
    
    @Override
    @Transactional(readOnly = true)
    public Notification getNotificationById(Long id) {
        return notificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Notification not found"));
    }
}
