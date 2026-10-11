package com.example.camard.AI.service.impl;

import com.example.camard.AI.dto.risk.RiskScoringResult;
import com.example.camard.AI.enums.RiskLevel;
import com.example.camard.AI.enums.Severity;
import com.example.camard.AI.service.RiskScoringService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

/**
 * Risk scoring service implementation
 * Calculates risk scores based on:
 * 1. AI model confidence (40% weight)
 * 2. Incident type multiplier (35% weight)
 * 3. Detection category multiplier (25% weight)
 */
@Slf4j
@Service
public class RiskScoringServiceImpl implements RiskScoringService {
    
    // Configurable thresholds via environment variables
    @Value("${risk.scoring.critical.threshold:85.0}")
    private Double criticalThreshold;
    
    @Value("${risk.scoring.high.threshold:65.0}")
    private Double highThreshold;
    
    @Value("${risk.scoring.medium.threshold:40.0}")
    private Double mediumThreshold;
    
    @Value("${risk.scoring.low.threshold:0.0}")
    private Double lowThreshold;
    
    @Value("${risk.scoring.confidence.weight:0.40}")
    private Double confidenceWeight;
    
    @Value("${risk.scoring.incident.weight:0.35}")
    private Double incidentWeight;
    
    @Value("${risk.scoring.category.weight:0.25}")
    private Double categoryWeight;
    
    /**
     * Incident type multipliers
     * CRITICAL_INCIDENTS: violence, armed person, fire, explosion (high multiplier)
     * HIGH_PRIORITY: intrusion, theft, crowd anomaly (medium multiplier)
     * NORMAL: other incidents (low multiplier)
     */
    private static final Map<String, Double> INCIDENT_MULTIPLIERS = new HashMap<>();
    
    /**
     * Detection category multipliers
     * Person, Vehicle, Weapon: high risk
     * Smoke, Fire: critical risk
     * General anomaly: medium risk
     */
    private static final Map<String, Double> CATEGORY_MULTIPLIERS = new HashMap<>();
    
    static {
        // Incident type multipliers (0.5 - 1.5)
        INCIDENT_MULTIPLIERS.put("VIOLENCE", 1.5);
        INCIDENT_MULTIPLIERS.put("ARMED_PERSON", 1.5);
        INCIDENT_MULTIPLIERS.put("FIRE", 1.4);
        INCIDENT_MULTIPLIERS.put("EXPLOSION", 1.5);
        INCIDENT_MULTIPLIERS.put("INTRUSION", 1.2);
        INCIDENT_MULTIPLIERS.put("CROWD_ANOMALY", 1.1);
        INCIDENT_MULTIPLIERS.put("THEFT", 1.0);
        INCIDENT_MULTIPLIERS.put("LOITERING", 0.8);
        INCIDENT_MULTIPLIERS.put("OTHER", 0.5);
        
        // Detection category multipliers (0.5 - 1.5)
        CATEGORY_MULTIPLIERS.put("WEAPON", 1.5);
        CATEGORY_MULTIPLIERS.put("PERSON", 1.2);
        CATEGORY_MULTIPLIERS.put("SUSPICIOUS_OBJECT", 1.3);
        CATEGORY_MULTIPLIERS.put("FIRE", 1.4);
        CATEGORY_MULTIPLIERS.put("SMOKE", 1.35);
        CATEGORY_MULTIPLIERS.put("VEHICLE", 0.9);
        CATEGORY_MULTIPLIERS.put("ANIMAL", 0.5);
        CATEGORY_MULTIPLIERS.put("ANOMALY", 0.7);
        CATEGORY_MULTIPLIERS.put("UNKNOWN", 0.5);
    }
    
    @Override
    public RiskScoringResult calculateRiskScore(
            Double confidence, 
            String incidentType, 
            String detectionCategory) {
        
        log.debug("Calculating risk score: confidence={}, incident={}, category={}", 
                confidence, incidentType, detectionCategory);
        
        // Validate confidence
        if (confidence == null || confidence < 0.0 || confidence > 1.0) {
            confidence = 0.0;
        }
        
        // Get multipliers
        Double incidentMultiplier = getIncidentTypeMultiplier(incidentType);
        Double categoryMultiplier = getDetectionCategoryMultiplier(detectionCategory);
        
        // Convert confidence to 0-100 scale
        Double confidenceScore = confidence * 100.0;
        
        // Weighted calculation
        Double riskScore = (confidenceScore * confidenceWeight) +
                          (incidentMultiplier * 100.0 * incidentWeight) +
                          (categoryMultiplier * 100.0 * categoryWeight);
        
        // Cap risk score at 100
        riskScore = Math.min(riskScore, 100.0);
        riskScore = Math.max(riskScore, 0.0);
        
        // Map to severity and risk level
        Severity severity = mapRiskToSeverity(riskScore);
        RiskLevel riskLevel = mapRiskToLevel(riskScore);
        
        // Generate recommendation
        String recommendation = generateRecommendation(severity, riskLevel);
        
        return RiskScoringResult.builder()
                .riskScore(riskScore)
                .riskLevel(riskLevel)
                .severity(severity)
                .confidenceScore(confidenceScore)
                .incidentTypeMultiplier(incidentMultiplier)
                .detectionCategoryMultiplier(categoryMultiplier)
                .recommendation(recommendation)
                .build();
    }
    
    @Override
    public Severity mapRiskToSeverity(Double riskScore) {
        if (riskScore == null) {
            return Severity.LOW;
        }
        
        if (riskScore >= criticalThreshold) {
            return Severity.CRITICAL;
        } else if (riskScore >= highThreshold) {
            return Severity.HIGH;
        } else if (riskScore >= mediumThreshold) {
            return Severity.MEDIUM;
        } else {
            return Severity.LOW;
        }
    }
    
    @Override
    public RiskLevel mapRiskToLevel(Double riskScore) {
        if (riskScore == null) {
            return RiskLevel.LOW;
        }
        
        if (riskScore >= criticalThreshold) {
            return RiskLevel.CRITICAL;
        } else if (riskScore >= highThreshold) {
            return RiskLevel.HIGH;
        } else if (riskScore >= mediumThreshold) {
            return RiskLevel.MEDIUM;
        } else {
            return RiskLevel.LOW;
        }
    }
    
    @Override
    public Double getIncidentTypeMultiplier(String incidentType) {
        if (incidentType == null) {
            return INCIDENT_MULTIPLIERS.getOrDefault("OTHER", 0.5);
        }
        
        return INCIDENT_MULTIPLIERS.getOrDefault(
                incidentType.toUpperCase(), 
                INCIDENT_MULTIPLIERS.getOrDefault("OTHER", 0.5)
        );
    }
    
    @Override
    public Double getDetectionCategoryMultiplier(String detectionCategory) {
        if (detectionCategory == null) {
            return CATEGORY_MULTIPLIERS.getOrDefault("UNKNOWN", 0.5);
        }
        
        return CATEGORY_MULTIPLIERS.getOrDefault(
                detectionCategory.toUpperCase(), 
                CATEGORY_MULTIPLIERS.getOrDefault("UNKNOWN", 0.5)
        );
    }
    
    /**
     * Generate human-readable recommendation based on severity/risk level
     */
    private String generateRecommendation(Severity severity, RiskLevel riskLevel) {
        return switch (severity) {
            case CRITICAL -> 
                "🔴 CRITICAL: Immediate action required. Notify security personnel and incident command immediately.";
            case HIGH -> 
                "🟠 HIGH: Escalate to security team. Monitor situation closely and document all details.";
            case MEDIUM -> 
                "🟡 MEDIUM: Alert assigned operators. Review video evidence and file formal incident report.";
            case LOW -> 
                "🟢 LOW: Log for record. Normal monitoring continues. Review periodically.";
        };
    }
}
