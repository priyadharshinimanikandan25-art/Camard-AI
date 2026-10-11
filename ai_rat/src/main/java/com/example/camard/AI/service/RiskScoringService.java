package com.example.camard.AI.service;

import com.example.camard.AI.dto.risk.RiskScoringResult;
import com.example.camard.AI.enums.RiskLevel;
import com.example.camard.AI.enums.Severity;

/**
 * Service for calculating risk scores and severity levels
 * Uses AI model confidence, incident type, and detection category
 */
public interface RiskScoringService {
    
    /**
     * Calculate risk score and level based on multiple factors
     * @param confidence AI model confidence (0.0 - 1.0)
     * @param incidentType Type of incident detected
     * @param detectionCategory Category of detection
     * @return RiskScoringResult with score and level
     */
    RiskScoringResult calculateRiskScore(Double confidence, String incidentType, String detectionCategory);
    
    /**
     * Map risk score to severity level
     */
    Severity mapRiskToSeverity(Double riskScore);
    
    /**
     * Map risk score to risk level
     */
    RiskLevel mapRiskToLevel(Double riskScore);
    
    /**
     * Calculate base risk multiplier by incident type
     */
    Double getIncidentTypeMultiplier(String incidentType);
    
    /**
     * Calculate additional risk multiplier by detection category
     */
    Double getDetectionCategoryMultiplier(String detectionCategory);
}
