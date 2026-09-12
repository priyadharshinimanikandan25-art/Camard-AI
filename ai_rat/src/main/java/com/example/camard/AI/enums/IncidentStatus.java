package com.example.camard.AI.enums;

/**
 * Enum representing the status of an incident in its lifecycle
 */
public enum IncidentStatus {
    
    /**
     * Incident is pending review
     */
    PENDING,
    
    /**
     * Incident has been detected and reported
     */
    DETECTED,
    
    /**
     * Incident is under investigation
     */
    INVESTIGATING,
    
    /**
     * Incident has been acknowledged by security personnel
     */
    ACKNOWLEDGED,
    
    /**
     * Action is being taken to resolve the incident
     */
    IN_PROGRESS,
    
    /**
     * Incident has been resolved
     */
    RESOLVED,
    
    /**
     * Incident was a false alarm
     */
    FALSE_ALARM,
    
    /**
     * Incident has been closed
     */
    CLOSED
}
