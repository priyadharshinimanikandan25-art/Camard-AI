package com.example.camard.AI.dto.analytics;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for crowd metrics (max, min, average crowd counts)
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CrowdMetricsDTO {

    /**
     * Maximum crowd count detected in the period
     */
    private Integer maxCrowd;

    /**
     * Minimum crowd count detected in the period
     */
    private Integer minCrowd;

    /**
     * Average crowd count across all incidents
     */
    private Double avgCrowd;

    /**
     * Total number of crowd incidents
     */
    private Long totalIncidents;

    /**
     * Average confidence level of crowd detections
     */
    private Double avgConfidence;
}
