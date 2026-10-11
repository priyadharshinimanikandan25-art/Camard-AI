package com.example.camard.AI.dto.analytics;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * DTO for incident trends over time
 * Supports grouping by DAY, WEEK, or MONTH
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class IncidentTrendDTO {

    /**
     * Time period label (e.g., "2024-01-01" for DAY, "2024-W01" for WEEK, "2024-01" for MONTH)
     */
    private String period;

    /**
     * Count of incidents in this period
     */
    private Long count;

    /**
     * Timestamp representing the start of this period
     */
    private LocalDateTime periodStart;

    /**
     * High severity incident count
     */
    private Long highCount;

    /**
     * Medium severity incident count
     */
    private Long mediumCount;

    /**
     * Low severity incident count
     */
    private Long lowCount;
}
