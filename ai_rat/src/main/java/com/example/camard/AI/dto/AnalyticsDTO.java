package com.example.camard.AI.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * DTO for Analytics entity
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AnalyticsDTO {

    /**
     * Analytics ID
     */
    private Long id;

    /**
     * Total number of incidents
     */
    @NotNull(message = "Total incidents is required")
    @Min(value = 0, message = "Total incidents must be 0 or greater")
    private Integer totalIncidents;

    /**
     * Number of high-risk incidents
     */
    @NotNull(message = "High risk incidents is required")
    @Min(value = 0, message = "High risk incidents must be 0 or greater")
    private Integer highRiskIncidents;

    /**
     * Number of medium-risk incidents
     */
    @NotNull(message = "Medium risk incidents is required")
    @Min(value = 0, message = "Medium risk incidents must be 0 or greater")
    private Integer mediumRiskIncidents;

    /**
     * Number of low-risk incidents
     */
    @NotNull(message = "Low risk incidents is required")
    @Min(value = 0, message = "Low risk incidents must be 0 or greater")
    private Integer lowRiskIncidents;

    /**
     * Number of critical-risk incidents
     */
    @NotNull(message = "Critical risk incidents is required")
    @Min(value = 0, message = "Critical risk incidents must be 0 or greater")
    private Integer criticalRiskIncidents;

    /**
     * Camera utilization percentage (0-100)
     */
    @NotNull(message = "Camera utilization is required")
    @DecimalMin(value = "0.0", message = "Camera utilization must be between 0 and 100")
    @DecimalMax(value = "100.0", message = "Camera utilization must be between 0 and 100")
    private Double cameraUtilization;

    /**
     * Number of active cameras
     */
    @NotNull(message = "Active cameras count is required")
    @Min(value = 0, message = "Active cameras must be 0 or greater")
    private Integer activeCameras;

    /**
     * Number of inactive cameras
     */
    @NotNull(message = "Inactive cameras count is required")
    @Min(value = 0, message = "Inactive cameras must be 0 or greater")
    private Integer inactiveCameras;

    /**
     * Average response time in minutes
     */
    @Min(value = 0, message = "Average response time must be 0 or greater")
    private Double averageResponseTime;

    /**
     * Date for which analytics were generated
     */
    @NotNull(message = "Generated date is required")
    private LocalDate generatedDate;

    /**
     * Created timestamp
     */
    private LocalDateTime createdAt;
}
