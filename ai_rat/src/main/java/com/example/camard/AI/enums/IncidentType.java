package com.example.camard.AI.enums;

/**
 * Enum representing different types of incidents detected by the AI system
 */
public enum IncidentType {
    
    /**
     * Unauthorized person detected in restricted area
     */
    INTRUSION,
    
    /**
     * Fire or smoke detected
     */
    FIRE,
    
    /**
     * Physical violence or fighting detected
     */
    VIOLENCE,
    
    /**
     * Theft or suspicious activity
     */
    THEFT,
    
    /**
     * Fall detected (person falling)
     */
    FALL,
    
    /**
     * Overcrowding in an area
     */
    CROWDING,
    
    /**
     * Unattended object detected
     */
    SUSPICIOUS_OBJECT,
    
    /**
     * Weapon detected
     */
    WEAPON,
    
    /**
     * Other anomaly detected
     */
    ANOMALY,
    
    /**
     * Vehicle-related incident
     */
    VEHICLE_INCIDENT
}
