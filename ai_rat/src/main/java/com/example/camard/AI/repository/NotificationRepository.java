package com.example.camard.AI.repository;

import com.example.camard.AI.entity.Notification;
import com.example.camard.AI.enums.NotificationStatus;
import com.example.camard.AI.enums.RiskLevel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    
    List<Notification> findByStatus(NotificationStatus status);
    
    List<Notification> findByUserEmail(String userEmail);
    
    List<Notification> findByRiskLevel(RiskLevel riskLevel);
    
    @Query("SELECT n FROM Notification n WHERE n.userEmail = :email AND n.status = :status ORDER BY n.createdAt DESC")
    List<Notification> findByUserEmailAndStatus(@Param("email") String email,
                                                @Param("status") NotificationStatus status);
    
    @Query("SELECT COUNT(n) FROM Notification n WHERE n.userEmail = :email AND n.status = 'UNREAD'")
    long countUnreadByUser(@Param("email") String email);
    
    @Query("SELECT n FROM Notification n WHERE n.createdAt >= :since ORDER BY n.createdAt DESC")
    List<Notification> findRecentNotifications(@Param("since") LocalDateTime since);
    
    List<Notification> findTop20ByOrderByCreatedAtDesc();
}
