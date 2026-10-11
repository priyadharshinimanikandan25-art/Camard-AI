package com.example.camard.AI.dto;

import com.example.camard.AI.enums.IncidentStatus;
import com.example.camard.AI.enums.IncidentType;
import com.example.camard.AI.enums.RiskLevel;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * DTO for Incident entity
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class IncidentDTO {

    /**
     * Incident ID
     */
    private Long id;

    /**
     * Camera ID - foreign key reference
     */
    @NotNull(message = "Camera ID is required")
    private Long cameraId;

    /**
     * Camera details (for response)
     */
    private CameraDTO camera;

    /**
     * Type of incident
     */
    @NotNull(message = "Incident type is required")
    private IncidentType incidentType;

    /**
     * Detected object or person
     */
    @Size(max = 200, message = "Detected object must not exceed 200 characters")
    private String detectedObject;

    /**
     * Risk score (0-100)
     */
    @NotNull(message = "Risk score is required")
    @DecimalMin(value = "0.0", message = "Risk score must be between 0 and 100")
    @DecimalMax(value = "100.0", message = "Risk score must be between 0 and 100")
    private Double riskScore;

    /**
     * Risk level
     */
    @NotNull(message = "Risk level is required")
    private RiskLevel riskLevel;

    /**
     * Model confidence (0-1)
     */
    @DecimalMin(value = "0.0", message = "Confidence must be between 0 and 1")
    @DecimalMax(value = "1.0", message = "Confidence must be between 0 and 1")
    private Double confidence;

    /**
     * Detailed description
     */
    @Size(max = 5000, message = "Description must not exceed 5000 characters")
    private String description;

    /**
     * Location where incident occurred
     */
    private String location;

    /**
     * Image URL
     */
    @Size(max = 500, message = "Image URL must not exceed 500 characters")
    private String imageUrl;

    /**
     * Video URL
     */
    @Size(max = 500, message = "Video URL must not exceed 500 characters")
    private String videoUrl;

    /**
     * Time when incident was detected
     */
    private LocalDateTime detectedAt;

    /**
     * Incident time (alias for detectedAt for backward compatibility)
     */
    private LocalDateTime incidentTime;

    /**
     * Image path (backward compatibility)
     */
    @Size(max = 500, message = "Image path must not exceed 500 characters")
    private String imagePath;

    /**
     * Video path (backward compatibility)
     */
    @Size(max = 500, message = "Video path must not exceed 500 characters")
    private String videoPath;

    /**
     * Additional notes
     */
    private String notes;

    /**
     * Incident status
     */
    private IncidentStatus status;

    /**
     * Created timestamp
     */
    private LocalDateTime createdAt;
}
