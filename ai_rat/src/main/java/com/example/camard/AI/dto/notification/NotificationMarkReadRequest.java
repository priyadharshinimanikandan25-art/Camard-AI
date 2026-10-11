package com.example.camard.AI.dto.notification;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for marking notification as read
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NotificationMarkReadRequest {

    /**
     * If true, mark as read. If false, mark as unread.
     */
    @Builder.Default
    private Boolean isRead = true;
}
