package com.example.camard.AI.dto.notification;

import com.example.camard.AI.enums.NotificationStatus;
import com.example.camard.AI.enums.NotificationType;
import com.example.camard.AI.enums.Severity;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * DTO for notification response
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NotificationResponse {

    private Long id;

    private String title;

    private String message;

    private NotificationType type;

    private Severity severity;

    private NotificationStatus status;

    private Long incidentId;

    private Long cameraId;

    private Long organizationId;

    private Long userId;

    private LocalDateTime createdAt;

    private LocalDateTime readAt;
}
