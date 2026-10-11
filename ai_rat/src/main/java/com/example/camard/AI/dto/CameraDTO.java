package com.example.camard.AI.dto;

import com.example.camard.AI.enums.CameraStatus;
import com.example.camard.AI.enums.CameraType;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * DTO for Camera entity - used for all camera operations
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CameraDTO {

    /**
     * Camera ID (response only)
     */
    private Long id;

    /**
     * Camera name - unique per organization
     */
    @NotBlank(message = "Camera name is required")
    @Size(min = 2, max = 100, message = "Camera name must be between 2 and 100 characters")
    private String cameraName;

    /**
     * Camera type
     */
    @NotNull(message = "Camera type is required")
    private CameraType cameraType;

    /**
     * Camera URL/RTSP URL for IP cameras and CCTV
     * Example: rtsp://192.168.1.100:554/stream
     */
    @Size(max = 500, message = "Camera URL must not exceed 500 characters")
    @Pattern(regexp = "^(rtsp://|http://|https://)?.*$", 
            message = "Camera URL must be a valid URL")
    private String cameraUrl;

    /**
     * Device index for local webcams (0 = first camera, 1 = second, etc.)
     */
    @Min(value = 0, message = "Device index must be 0 or greater")
    @Max(value = 100, message = "Device index must not exceed 100")
    private Integer deviceIndex;

    /**
     * Organization ID - required and enforces multi-tenant isolation
     */
    @NotNull(message = "Organization ID is required")
    @Positive(message = "Organization ID must be positive")
    private Long organizationId;

    /**
     * Organization name (response only)
     */
    @Size(max = 255, message = "Organization name must not exceed 255 characters")
    private String organizationName;

    /**
     * Location ID - optional, links camera to specific location
     */
    @Positive(message = "Location ID must be positive")
    private Long locationId;

    /**
     * Location details (response only)
     */
    private CameraLocationDTO location;

    /**
     * Camera connection status
     */
    private CameraStatus status;

    /**
     * Connection status message (e.g., error details)
     */
    private String statusMessage;

    /**
     * Whether camera is actively streaming
     */
    private Boolean isStreaming;

    /**
     * Current FPS (frames per second) if available
     */
    @Min(value = 0, message = "FPS must be 0 or greater")
    @Max(value = 120, message = "FPS must not exceed 120")
    private Integer currentFps;

    /**
     * Last successful connection time
     */
    private LocalDateTime lastConnectionTime;

    /**
     * Timestamp when camera was created
     */
    private LocalDateTime createdAt;

    /**
     * Timestamp when camera was last updated
     */
    private LocalDateTime updatedAt;
}
