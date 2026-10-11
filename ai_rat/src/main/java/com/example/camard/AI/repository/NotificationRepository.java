package com.example.camard.AI.repository;

import com.example.camard.AI.entity.Notification;
import com.example.camard.AI.enums.NotificationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    
    List<Notification> findByStatus(NotificationStatus status);
    
    List<Notification> findTop20ByOrderByCreatedAtDesc();
    
    /**
     * Find notifications by user ID and status
     */
    List<Notification> findByUserIdAndStatus(Long userId, NotificationStatus status);
    
    /**
     * Find all notifications for a user ordered by creation date
     */
    List<Notification> findByUserIdOrderByCreatedAtDesc(Long userId);
    
    /**
     * Find all notifications for an organization ordered by creation date
     */
    List<Notification> findByOrganizationIdOrderByCreatedAtDesc(Long organizationId);
    
    /**
     * Count unread notifications for a user
     */
    long countByUserIdAndStatus(Long userId, NotificationStatus status);
}
