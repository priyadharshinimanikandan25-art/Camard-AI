package com.example.camard.AI.dto.camera;

import com.example.camard.AI.enums.CameraType;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for creating a new camera
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CameraCreateRequest {

    @NotBlank(message = "Camera name is required")
    @Size(min = 2, max = 100, message = "Camera name must be between 2 and 100 characters")
    private String cameraName;

    @NotNull(message = "Camera type is required")
    private CameraType cameraType;

    @Size(max = 500, message = "Camera URL must not exceed 500 characters")
    private String cameraUrl;

    @Min(value = 0, message = "Device index must be 0 or greater")
    @Max(value = 100, message = "Device index must not exceed 100")
    private Integer deviceIndex;

    @NotNull(message = "Organization ID is required")
    @Positive(message = "Organization ID must be positive")
    private Long organizationId;

    @Positive(message = "Location ID must be positive")
    private Long locationId;

    /**
     * For RTSP cameras, attempt initial connection test
     */
    @Builder.Default
    private Boolean testConnection = false;
}
