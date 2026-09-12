package com.example.camard.AI.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for CameraLocation entity
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CameraLocationDTO {

    /**
     * Location ID
     */
    private Long id;

    /**
     * Building name or identifier
     */
    @NotBlank(message = "Building name is required")
    @Size(max = 100, message = "Building name must not exceed 100 characters")
    private String building;

    /**
     * Floor number or name
     */
    @Size(max = 50, message = "Floor must not exceed 50 characters")
    private String floor;

    /**
     * Room number or name
     */
    @Size(max = 50, message = "Room must not exceed 50 characters")
    private String room;

    /**
     * Department name
     */
    @Size(max = 100, message = "Department must not exceed 100 characters")
    private String department;

    /**
     * Geographic latitude coordinate
     */
    @DecimalMin(value = "-90.0", message = "Latitude must be between -90 and 90")
    @DecimalMax(value = "90.0", message = "Latitude must be between -90 and 90")
    private Double latitude;

    /**
     * Geographic longitude coordinate
     */
    @DecimalMin(value = "-180.0", message = "Longitude must be between -180 and 180")
    @DecimalMax(value = "180.0", message = "Longitude must be between -180 and 180")
    private Double longitude;
}
