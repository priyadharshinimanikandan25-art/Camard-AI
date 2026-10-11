package com.example.camard.AI.dto.incident;

import com.example.camard.AI.enums.IncidentStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for updating incident status
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class IncidentStatusUpdateRequest {

    @NotNull(message = "Status is required")
    private IncidentStatus status;

    @Size(max = 1000, message = "Notes must not exceed 1000 characters")
    private String notes;

    /**
     * User ID for assignment (optional, only for INVESTIGATING status)
     */
    private Long assignedUserId;
}
