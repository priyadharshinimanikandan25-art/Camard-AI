package com.example.camard.AI.dto.risk;

import com.example.camard.AI.enums.RiskLevel;
import com.example.camard.AI.enums.Severity;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Result of risk scoring calculation
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RiskScoringResult {
    
    /**
     * Final calculated risk score (0-100)
     */
    private Double riskScore;
    
    /**
     * Risk level classification
     */
    private RiskLevel riskLevel;
    
    /**
     * Severity level
     */
    private Severity severity;
    
    /**
     * Base score from confidence
     */
    private Double confidenceScore;
    
    /**
     * Multiplier from incident type
     */
    private Double incidentTypeMultiplier;
    
    /**
     * Multiplier from detection category
     */
    private Double detectionCategoryMultiplier;
    
    /**
     * Human-readable recommendation
     */
    private String recommendation;
}
