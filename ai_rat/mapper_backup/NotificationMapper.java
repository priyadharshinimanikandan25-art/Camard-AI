package com.example.camard.AI.mapper;

import com.example.camard.AI.dto.NotificationDTO;
import com.example.camard.AI.entity.Incident;
import com.example.camard.AI.entity.Notification;
import com.example.camard.AI.entity.User;
import com.example.camard.AI.enums.NotificationStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

/**
 * Mapper class for Notification entity and DTOs
 */
@Component
@RequiredArgsConstructor
public class NotificationMapper {

    private final UserMapper userMapper;
    private final IncidentMapper incidentMapper;

    /**
     * Convert Notification entity to DTO
     *
     * @param notification the notification entity
     * @return NotificationDTO
     */
    public NotificationDTO toDTO(Notification notification) {
        if (notification == null) {
            return null;
        }

        NotificationDTO dto = NotificationDTO.builder()
                .id(notification.getId())
                .notificationType(notification.getNotificationType())
                .message(notification.getMessage())
                .sentTime(notification.getSentTime())
                .readTime(notification.getReadTime())
                .status(notification.getStatus())
                .build();

        // Set user and incident details
        if (notification.getUser() != null) {
            dto.setUserId(notification.getUser().getId());
            dto.setUser(userMapper.toDTO(notification.getUser()));
        }

        if (notification.getIncident() != null) {
            dto.setIncidentId(notification.getIncident().getId());
            dto.setIncident(incidentMapper.toDTO(notification.getIncident()));
        }

        return dto;
    }

    /**
     * Convert NotificationDTO to entity
     *
     * @param dto the notification DTO
     * @param user the user entity
     * @param incident the incident entity
     * @return Notification entity
     */
    public Notification toEntity(NotificationDTO dto, User user, Incident incident) {
        if (dto == null) {
            return null;
        }

        return Notification.builder()
                .id(dto.getId())
                .user(user)
                .incident(incident)
                .notificationType(dto.getNotificationType())
                .message(dto.getMessage())
                .readTime(dto.getReadTime())
                .status(dto.getStatus() != null ? dto.getStatus() : NotificationStatus.PENDING)
                .build();
    }
}