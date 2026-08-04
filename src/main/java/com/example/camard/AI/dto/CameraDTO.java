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
 * DTO for Camera entity
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CameraDTO {

    /**
     * Camera ID
     */
    private Long id;

    /**
     * Camera name
     */
    @NotBlank(message = "Camera name is required")
    @Size(max = 100, message = "Camera name must not exceed 100 characters")
    private String cameraName;

    /**
     * Camera type
     */
    @NotNull(message = "Camera type is required")
    private CameraType cameraType;

    /**
     * Camera URL for IP cameras
     */
    @Size(max = 500, message = "Camera URL must not exceed 500 characters")
    private String cameraUrl;

    /**
     * Device index for webcams
     */
    @Min(value = 0, message = "Device index must be 0 or greater")
    private Integer deviceIndex;

    /**
     * Organization name
     */
    @Size(max = 200, message = "Organization name must not exceed 200 characters")
    private String organizationName;

    /**
     * Location ID - foreign key reference
     */
    @NotNull(message = "Location ID is required")
    private Long locationId;

    /**
     * Location details (for response)
     */
    private CameraLocationDTO location;

    /**
     * Camera status
     */
    private CameraStatus status;

    /**
     * Created timestamp
     */
    private LocalDateTime createdAt;
}
