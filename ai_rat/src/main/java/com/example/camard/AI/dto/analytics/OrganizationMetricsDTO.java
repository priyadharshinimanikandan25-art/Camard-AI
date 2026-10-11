package com.example.camard.AI.dto.analytics;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for organization-wide summary metrics
 * Aggregates all cameras, incidents, and performance metrics
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrganizationMetricsDTO {

    /**
     * Total number of cameras
     */
    private Long totalCameras;

    /**
     * Number of online cameras
     */
    private Long onlineCameras;

    /**
     * Number of offline cameras
     */
    private Long offlineCameras;

    /**
     * Total incident count in the period
     */
    private Long totalIncidents;

    /**
     * High severity incident count
     */
    private Long highSeverityIncidents;

    /**
     * Average incidents per day
     */
    private Double avgIncidentsPerDay;

    /**
     * Average crowd count across all cameras
     */
    private Double avgCrowdCount;

    /**
     * Average detection confidence
     */
    private Double avgDetectionConfidence;

    /**
     * Percentage of resolved incidents
     */
    private Double resolutionPercentage;

    /**
     * Average time to resolution in seconds
     */
    private Long avgResolutionTimeSeconds;
}
