package com.example.camard.AI.enums;

/**
 * Enum representing the status of a user account
 */
public enum UserStatus {
    
    /**
     * User account is active and can access the system
     */
    ACTIVE,
    
    /**
     * User account is inactive (temporarily disabled)
     */
    INACTIVE,
    
    /**
     * User account is suspended due to policy violation
     */
    SUSPENDED,
    
    /**
     * User account is pending approval
     */
    PENDING,
    
    /**
     * User account has been permanently deleted
     */
    DELETED
}
