package com.example.camard.AI.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * DTO for crowd detection requests from AI service
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DetectionRequest {

    /**
     * Camera ID where detection occurred
     */
    @NotNull(message = "Camera ID is required")
    @Positive(message = "Camera ID must be positive")
    private Long cameraId;

    /**
     * Number of people detected in crowd
     */
    @NotNull(message = "Crowd count is required")
    @Min(value = 0, message = "Crowd count must be 0 or greater")
    private Integer crowdCount;

    /**
     * Severity level: LOW, MEDIUM, or HIGH
     */
    @NotNull(message = "Severity is required")
    @Pattern(regexp = "^(LOW|MEDIUM|HIGH)$", message = "Severity must be LOW, MEDIUM, or HIGH")
    private String severity;

    /**
     * Confidence score (0-100)
     */
    @NotNull(message = "Confidence is required")
    @Min(value = 0, message = "Confidence must be 0 or greater")
    @Max(value = 100, message = "Confidence must not exceed 100")
    private Float confidence;

    /**
     * Optional timestamp when detection occurred
     */
    private LocalDateTime detectedAt;

    /**
     * Optional metadata about the detection (e.g., JSON string with additional info)
     */
    @Size(max = 10000, message = "Metadata must not exceed 10000 characters")
    private String metadata;
}
