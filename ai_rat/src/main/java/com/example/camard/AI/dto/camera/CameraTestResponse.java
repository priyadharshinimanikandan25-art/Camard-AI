package com.example.camard.AI.dto.camera;

import com.example.camard.AI.enums.CameraStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Response from camera connection test
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CameraTestResponse {

    private Long cameraId;

    private String cameraName;

    private CameraStatus status;

    private Boolean isConnected;

    private String message;

    private Integer responseTimeMs;

    private Double fps;

    private String errorDetails;
}
