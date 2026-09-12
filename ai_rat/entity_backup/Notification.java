package com.example.camard.AI.entity;

import com.example.camard.AI.enums.NotificationStatus;
import com.example.camard.AI.enums.NotificationType;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/**
 * Entity representing a notification sent to users about incidents
 */
@Entity
@Table(name = "notifications")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Notification {

    /**
     * Unique identifier for the notification
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Type of notification (EMAIL, SMS, PUSH, ALERT, INFO)
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private NotificationType notificationType;

    /**
     * Notification message content
     */
    @Column(nullable = false, columnDefinition = "TEXT")
    private String message;

    /**
     * Time when the notification was sent
     */
    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime sentTime;

    /**
     * Delivery status of the notification
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private NotificationStatus status = NotificationStatus.PENDING;

    /**
     * Time when the notification was read
     */
    private LocalDateTime readTime;

    /**
     * Many notifications belong to one incident
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "incident_id", nullable = false)
    private Incident incident;

    /**
     * Many notifications belong to one user (recipient)
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
}
