package com.example.camard.AI.enums;

/**
 * Enum representing different user roles in the Camard AI system
 * Each role has specific permissions and access levels
 */
public enum Role {
    
    /**
     * Super Administrator - Full platform access
     * Can manage organizations, organization admins, and access platform-level settings
     */
    SUPER_ADMIN,
    
    /**
     * Administrator - Full system access within organization
     * Can perform all operations including camera registration, user management
     */
    ADMIN,
    
    /**
     * Security Officer - Monitor and respond to incidents
     * Can view cameras, live monitoring, and incidents
     */
    SECURITY_OFFICER,
    
    /**
     * Manager - Departmental oversight
     * Can manage cameras, view reports and analytics
     */
    MANAGER,
    
    /**
     * Operator - Day-to-day operations
     * Can manage cameras, monitor live feeds, and handle notifications
     */
    OPERATOR,
    
    /**
     * Viewer - Read-only access
     * Can view cameras, reports, and notifications only
     */
    VIEWER
}
