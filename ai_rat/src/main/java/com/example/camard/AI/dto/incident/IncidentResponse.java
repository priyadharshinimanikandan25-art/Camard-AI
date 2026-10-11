package com.example.camard.AI.dto.incident;

import com.example.camard.AI.enums.IncidentStatus;
import com.example.camard.AI.enums.IncidentType;
import com.example.camard.AI.enums.RiskLevel;
import com.example.camard.AI.enums.Severity;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * DTO for incident response
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class IncidentResponse {

    private Long id;

    private Long cameraId;

    private String cameraName;

    private Long organizationId;

    private IncidentType incidentType;

    private String detectedObject;

    private RiskLevel riskLevel;

    private Severity severity;

    private Double riskScore;

    private Double confidence;

    private String description;

    private IncidentStatus status;

    private String imageUrl;

    private String videoUrl;

    private LocalDateTime detectedAt;

    private LocalDateTime acknowledgedAt;

    private LocalDateTime resolvedAt;

    private Long assignedUserId;

    private String assignedUserName;

    private String notes;

    private String llmSummary;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
