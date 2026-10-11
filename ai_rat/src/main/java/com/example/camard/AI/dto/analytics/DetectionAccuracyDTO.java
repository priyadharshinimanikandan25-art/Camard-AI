package com.example.camard.AI.dto.analytics;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for detection accuracy metrics
 * Compares automated detection vs manual review, resolution times
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DetectionAccuracyDTO {

    /**
     * Count of automated detections
     */
    private Long automatedDetections;

    /**
     * Count of manual detections
     */
    private Long manualDetections;

    /**
     * Total detection count
     */
    private Long totalDetections;

    /**
     * Average time to resolution in seconds
     */
    private Long avgResolutionTimeSeconds;

    /**
     * Count of resolved incidents
     */
    private Long resolvedCount;

    /**
     * Average confidence level of all detections
     */
    private Double avgConfidence;

    /**
     * Detection accuracy percentage (resolved/total)
     */
    private Double accuracyPercentage;
}
