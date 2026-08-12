package com.example.camard.AI.repository;

import com.example.camard.AI.entity.Incident;
import com.example.camard.AI.entity.Notification;
import com.example.camard.AI.entity.User;
import com.example.camard.AI.enums.NotificationStatus;
import com.example.camard.AI.enums.NotificationType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Repository interface for Notification entity
 * Provides database operations for notification management
 */
@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {

    /**
     * Find all notifications for a specific user
     *
     * @param user the user entity
     * @return list of notifications for the user
     */
    List<Notification> findByUser(User user);

    /**
     * Find notifications by user ID ordered by sent time descending
     *
     * @param userId the user ID
     * @return list of notifications for the user (newest first)
     */
    @Query("SELECT n FROM Notification n WHERE n.user.id = :userId ORDER BY n.sentTime DESC")
    List<Notification> findByUserId(@Param("userId") Long userId);

    /**
     * Find all notifications for a specific incident
     *
     * @param incident the incident entity
     * @return list of notifications for the incident
     */
    List<Notification> findByIncident(Incident incident);

    /**
     * Find notifications by incident ID
     *
     * @param incidentId the incident ID
     * @return list of notifications for the incident
     */
    @Query("SELECT n FROM Notification n WHERE n.incident.id = :incidentId ORDER BY n.sentTime DESC")
    List<Notification> findByIncidentId(@Param("incidentId") Long incidentId);

    /**
     * Find all notifications by type
     *
     * @param notificationType the type of notification
     * @return list of notifications of the specified type
     */
    List<Notification> findByNotificationType(NotificationType notificationType);

    /**
     * Find all notifications by status
     *
     * @param status the status of the notification
     * @return list of notifications with the specified status
     */
    List<Notification> findByStatus(NotificationStatus status);

    /**
     * Find notifications by user and status
     *
     * @param userId the user ID
     * @param status the notification status
     * @return list of notifications matching both criteria
     */
    @Query("SELECT n FROM Notification n WHERE n.user.id = :userId AND n.status = :status ORDER BY n.sentTime DESC")
    List<Notification> findByUserIdAndStatus(@Param("userId") Long userId, 
                                              @Param("status") NotificationStatus status);

    /**
     * Find unread notifications for a user
     *
     * @param userId the user ID
     * @return list of unread notifications
     */
    @Query("SELECT n FROM Notification n WHERE n.user.id = :userId AND n.status != 'READ' ORDER BY n.sentTime DESC")
    List<Notification> findUnreadByUserId(@Param("userId") Long userId);

    /**
     * Count unread notifications for a user
     *
     * @param userId the user ID
     * @return count of unread notifications
     */
    @Query("SELECT COUNT(n) FROM Notification n WHERE n.user.id = :userId AND n.status != 'READ'")
    long countUnreadByUserId(@Param("userId") Long userId);

    /**
     * Find notifications sent within a time range
     *
     * @param startTime the start time
     * @param endTime the end time
     * @return list of notifications within the time range
     */
    @Query("SELECT n FROM Notification n WHERE n.sentTime BETWEEN :startTime AND :endTime ORDER BY n.sentTime DESC")
    List<Notification> findBySentTimeBetween(@Param("startTime") LocalDateTime startTime, 
                                              @Param("endTime") LocalDateTime endTime);

    /**
     * Find pending notifications (to be sent)
     *
     * @return list of pending notifications
     */
    @Query("SELECT n FROM Notification n WHERE n.status = 'PENDING' ORDER BY n.sentTime ASC")
    List<Notification> findPendingNotifications();

    /**
     * Count notifications by status
     *
     * @param status the notification status
     * @return count of notifications with the specified status
     */
    long countByStatus(NotificationStatus status);

    /**
     * Count notifications by type
     *
     * @param notificationType the notification type
     * @return count of notifications of the specified type
     */
    long countByNotificationType(NotificationType notificationType);

    /**
     * Delete old notifications (for cleanup)
     *
     * @param beforeDate delete notifications sent before this date
     */
    @Query("DELETE FROM Notification n WHERE n.sentTime < :beforeDate AND n.status = 'READ'")
    void deleteOldReadNotifications(@Param("beforeDate") LocalDateTime beforeDate);
}
