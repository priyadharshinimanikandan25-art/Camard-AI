package com.example.camard.AI.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for crowd detection responses
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DetectionResponse {

    /**
     * Whether detection was successfully processed
     */
    private boolean success;

    /**
     * Incident ID created or updated (null if failed)
     */
    private Long incidentId;

    /**
     * Response message
     */
    private String message;
}
