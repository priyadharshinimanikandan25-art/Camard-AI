package com.example.camard.AI.dto.analytics;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for severity breakdown (count of HIGH, MEDIUM, LOW incidents)
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SeverityBreakdownDTO {

    /**
     * Count of HIGH severity incidents
     */
    private Long highCount;

    /**
     * Count of MEDIUM severity incidents
     */
    private Long mediumCount;

    /**
     * Count of LOW severity incidents
     */
    private Long lowCount;

    /**
     * Total incident count
     */
    private Long totalCount;

    /**
     * Percentage of high severity incidents
     */
    private Double highPercentage;

    /**
     * Percentage of medium severity incidents
     */
    private Double mediumPercentage;

    /**
     * Percentage of low severity incidents
     */
    private Double lowPercentage;
}
