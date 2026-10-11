package com.example.camard.AI.service.impl;

import com.example.camard.AI.entity.Incident;
import com.example.camard.AI.service.LLMSummaryService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.format.DateTimeFormatter;

/**
 * LLM Summary Service Implementation
 * Currently uses template-based summaries
 * Can be extended to integrate with OpenAI API, Claude, or other LLM services
 */
@Slf4j
@Service
public class LLMSummaryServiceImpl implements LLMSummaryService {
    
    @Value("${llm.provider:NONE}")
    private String llmProvider;
    
    @Value("${llm.api-key:}")
    private String llmApiKey;
    
    @Value("${llm.enabled:false}")
    private boolean llmEnabled;
    
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
    
    @Override
    public String generateIncidentSummary(Incident incident) {
        log.debug("Generating incident summary for incident: {}", incident.getId());
        
        if (isLLMAvailable() && llmEnabled) {
            return generateLLMSummary(incident);
        }
        
        return generateTemplateSummary(incident);
    }
    
    @Override
    public String generateRecommendedActions(Incident incident) {
        log.debug("Generating recommended actions for incident: {}", incident.getId());
        
        return switch (incident.getIncidentType().toString()) {
            case "VIOLENCE" -> 
                "1. Immediately alert security personnel\n" +
                "2. Contact local authorities if warranted\n" +
                "3. Review surrounding camera feeds for escalation\n" +
                "4. Document all evidence and timeline\n" +
                "5. Interview relevant parties when safe to do so";
            
            case "FIRE" ->
                "1. Activate fire alarm system\n" +
                "2. Evacuate building following emergency procedures\n" +
                "3. Contact fire department immediately\n" +
                "4. Use fire extinguishers only if safe and trained\n" +
                "5. Account for all personnel at assembly points";
            
            case "INTRUSION" ->
                "1. Lock down affected areas\n" +
                "2. Contact security team for immediate response\n" +
                "3. Alert local police if criminal activity suspected\n" +
                "4. Review security footage to track intruder path\n" +
                "5. Assess scope of unauthorized access";
            
            case "ARMED_PERSON" ->
                "1. DO NOT ENGAGE - Maintain safe distance\n" +
                "2. Contact police emergency line immediately\n" +
                "3. Evacuate non-essential personnel\n" +
                "4. Secure exits and lock down sensitive areas\n" +
                "5. Await police arrival and follow their instructions";
            
            case "CROWD_ANOMALY" ->
                "1. Monitor crowd behavior via camera feeds\n" +
                "2. Deploy additional personnel if available\n" +
                "3. Prepare to activate emergency protocols\n" +
                "4. Document crowd movement patterns\n" +
                "5. Coordinate with local authorities if needed";
            
            default ->
                "1. Continue normal monitoring\n" +
                "2. Document incident details\n" +
                "3. Assess if escalation needed\n" +
                "4. Review footage for context\n" +
                "5. File incident report";
        };
    }
    
    @Override
    public String generateAnalysisReport(Incident incident) {
        log.debug("Generating analysis report for incident: {}", incident.getId());
        
        StringBuilder report = new StringBuilder();
        report.append("=== INCIDENT ANALYSIS REPORT ===\n");
        report.append(String.format("Incident ID: %d\n", incident.getId()));
        report.append(String.format("Type: %s\n", incident.getIncidentType()));
        report.append(String.format("Severity: %s\n", incident.getSeverity()));
        report.append(String.format("Risk Level: %s\n", incident.getRiskLevel()));
        report.append(String.format("Risk Score: %.2f\n", incident.getRiskScore()));
        report.append(String.format("Confidence: %.2f%%\n", incident.getConfidence() * 100));
        report.append(String.format("Detected At: %s\n", incident.getDetectedAt().format(DATE_FORMATTER)));
        report.append(String.format("Camera: %s\n", incident.getCamera().getCameraName()));
        report.append(String.format("Status: %s\n", incident.getStatus()));
        
        if (incident.getAcknowledgedAt() != null) {
            report.append(String.format("Acknowledged At: %s\n", incident.getAcknowledgedAt().format(DATE_FORMATTER)));
        }
        
        if (incident.getAssignedUser() != null) {
            report.append(String.format("Assigned To: %s\n", incident.getAssignedUser().getUsername()));
        }
        
        report.append("\n=== ANALYSIS ===\n");
        report.append(analyzeIncident(incident));
        
        report.append("\n=== RECOMMENDED ACTIONS ===\n");
        report.append(generateRecommendedActions(incident));
        
        return report.toString();
    }
    
    @Override
    public boolean isLLMAvailable() {
        return llmEnabled && !llmApiKey.isEmpty() && !llmProvider.equals("NONE");
    }
    
    /**
     * Generate template-based summary (default fallback)
     */
    private String generateTemplateSummary(Incident incident) {
        return String.format(
                "🔔 INCIDENT SUMMARY\n\n" +
                "Type: %s\n" +
                "Severity: %s\n" +
                "Risk Level: %s (Score: %.1f%%)\n" +
                "Detected: %s\n" +
                "Camera: %s\n" +
                "Detection: %s\n" +
                "Confidence: %.0f%%\n" +
                "Status: %s\n\n" +
                "Description: %s",
                incident.getIncidentType(),
                incident.getSeverity(),
                incident.getRiskLevel(),
                incident.getRiskScore(),
                incident.getDetectedAt().format(DATE_FORMATTER),
                incident.getCamera().getCameraName(),
                incident.getDetectedObject() != null ? incident.getDetectedObject() : "Unknown",
                incident.getConfidence() * 100,
                incident.getStatus(),
                incident.getDescription() != null ? incident.getDescription() : "No description provided"
        );
    }
    
    /**
     * Generate LLM-based summary (placeholder for future integration)
     */
    private String generateLLMSummary(Incident incident) {
        log.info("Calling LLM provider: {} for incident: {}", llmProvider, incident.getId());
        
        // Placeholder: In production, this would call the actual LLM API
        // Example using OpenAI API, Claude API, or other provider
        
        String prompt = buildLLMPrompt(incident);
        
        // TODO: Implement actual LLM API calls
        // For now, return template summary as fallback
        return generateTemplateSummary(incident);
    }
    
    /**
     * Build prompt for LLM
     */
    private String buildLLMPrompt(Incident incident) {
        return String.format(
                "Analyze this security incident and provide a brief, actionable summary:\n" +
                "- Type: %s\n" +
                "- Detected Object: %s\n" +
                "- Confidence: %.0f%%\n" +
                "- Risk Score: %.1f\n" +
                "- Description: %s\n" +
                "- Camera: %s\n" +
                "- Severity: %s\n\n" +
                "Provide a 2-3 sentence professional summary suitable for security personnel.",
                incident.getIncidentType(),
                incident.getDetectedObject() != null ? incident.getDetectedObject() : "Unknown",
                incident.getConfidence() * 100,
                incident.getRiskScore(),
                incident.getDescription() != null ? incident.getDescription() : "No description",
                incident.getCamera().getCameraName(),
                incident.getSeverity()
        );
    }
    
    /**
     * Analyze incident and provide insights
     */
    private String analyzeIncident(Incident incident) {
        StringBuilder analysis = new StringBuilder();
        
        // Analyze confidence level
        if (incident.getConfidence() >= 0.9) {
            analysis.append("• HIGH CONFIDENCE detection - model is very confident in this classification\n");
        } else if (incident.getConfidence() >= 0.7) {
            analysis.append("• MODERATE CONFIDENCE detection - model has good confidence in this classification\n");
        } else {
            analysis.append("• LOW CONFIDENCE detection - consider manual review\n");
        }
        
        // Analyze risk level
        switch (incident.getRiskLevel().toString()) {
            case "CRITICAL" ->
                analysis.append("• CRITICAL THREAT - immediate escalation required\n");
            case "HIGH" ->
                analysis.append("• HIGH THREAT - priority response needed\n");
            case "MEDIUM" ->
                analysis.append("• MEDIUM THREAT - standard response protocol\n");
            case "LOW" ->
                analysis.append("• LOW THREAT - routine monitoring sufficient\n");
        }
        
        // Analyze detection timing
        long minutesAgo = java.time.temporal.ChronoUnit.MINUTES.between(
                incident.getDetectedAt(),
                java.time.LocalDateTime.now()
        );
        
        if (minutesAgo < 5) {
            analysis.append("• RECENT incident - detected less than 5 minutes ago\n");
        } else if (minutesAgo < 30) {
            analysis.append("• FRESH incident - detected within last 30 minutes\n");
        } else {
            analysis.append(String.format("• OLDER incident - detected %d minutes ago\n", minutesAgo));
        }
        
        return analysis.toString();
    }
}
