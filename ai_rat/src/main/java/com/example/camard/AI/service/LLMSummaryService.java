package com.example.camard.AI.service;

import com.example.camard.AI.entity.Incident;

/**
 * Service for generating AI-powered incident summaries using LLM
 * Placeholder for future integration with external LLM APIs
 */
public interface LLMSummaryService {
    
    /**
     * Generate incident summary using LLM
     * @param incident Incident to summarize
     * @return AI-generated summary text
     */
    String generateIncidentSummary(Incident incident);
    
    /**
     * Generate recommended actions for incident
     */
    String generateRecommendedActions(Incident incident);
    
    /**
     * Generate incident analysis report
     */
    String generateAnalysisReport(Incident incident);
    
    /**
     * Check if LLM service is configured and available
     */
    boolean isLLMAvailable();
}
