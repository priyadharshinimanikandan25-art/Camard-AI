package com.example.camard.AI.dto;

import com.example.camard.AI.enums.NotificationStatus;
import com.example.camard.AI.enums.NotificationType;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * DTO for Notification entity
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NotificationDTO {

    /**
     * Notification ID
     */
    private Long id;

    /**
     * Incident ID - foreign key reference
     */
    @NotNull(message = "Incident ID is required")
    private Long incidentId;

    /**
     * User ID - recipient
     */
    @NotNull(message = "User ID is required")
    private Long userId;

    /**
     * Notification type
     */
    @NotNull(message = "Notification type is required")
    private NotificationType notificationType;

    /**
     * Notification message
     */
    @NotBlank(message = "Message is required")
    @Size(max = 5000, message = "Message must not exceed 5000 characters")
    private String message;

    /**
     * Sent time
     */
    private LocalDateTime sentTime;

    /**
     * Read time
     */
    private LocalDateTime readTime;

    /**
     * Notification status
     */
    private NotificationStatus status;

    /**
     * User details (for response)
     */
    private UserDTO user;

    /**
     * Incident details (for response)
     */
    private IncidentDTO incident;
}
