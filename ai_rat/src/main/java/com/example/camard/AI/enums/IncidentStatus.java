package com.example.camard.AI.enums;

/**
 * Enum representing the status of an incident in its lifecycle
 */
public enum IncidentStatus {
    
    /**
     * Incident is newly detected
     */
    NEW,
    
    /**
     * Incident has been acknowledged by personnel
     */
    ACKNOWLEDGED,
    
    /**
     * Incident is under investigation
     */
    INVESTIGATING,
    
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
