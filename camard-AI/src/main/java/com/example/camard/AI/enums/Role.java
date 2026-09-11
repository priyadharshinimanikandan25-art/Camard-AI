package com.example.camard.AI.enums;

/**
 * Enum representing different user roles in the Camard AI system
 * Each role has specific permissions and access levels
 */
public enum Role {
    
    /**
     * Administrator - Full system access
     * Can perform all operations including camera registration, user management
     */
    ADMIN,
    
    /**
     * Security Personnel - Monitor and respond to incidents
     * Can view cameras and incidents
     */
    SECURITY,
    
    /**
     * Head of Department - Departmental oversight
     * Can view reports and analytics for their department
     */
    HOD,
    
    /**
     * Principal - Institution-wide oversight
     * Can view dashboard and all reports
     */
    PRINCIPAL,
    
    /**
     * Staff - Limited access
     * Read-only access to specific resources
     */
    STAFF
}
