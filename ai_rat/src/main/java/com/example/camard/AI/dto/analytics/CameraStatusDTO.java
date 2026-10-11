package com.example.camard.AI.dto.analytics;

import com.example.camard.AI.enums.CameraStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * DTO for individual camera status and incident statistics
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CameraStatusDTO {

    /**
     * Camera ID
     */
    private Long cameraId;

    /**
     * Camera name
     */
    private String cameraName;

    /**
     * Current status (ONLINE, OFFLINE, MAINTENANCE)
     */
    private CameraStatus status;

    /**
     * Incident count for this camera in the period
     */
    private Long incidentCount;

    /**
     * Last active timestamp
     */
    private LocalDateTime lastActive;

    /**
     * Average incident severity (0-100 scale)
     */
    private Double avgSeverity;
}
