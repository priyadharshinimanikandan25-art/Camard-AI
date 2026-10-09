package com.example.camard.AI.enums;

/**
 * Enum representing the delivery status of a notification
 */
public enum NotificationStatus {
    
    /**
     * Notification has not been read
     */
    UNREAD,
    
    /**
     * Notification is pending to be sent
     */
    PENDING,
    
    /**
     * Notification has been sent successfully
     */
    SENT,
    
    /**
     * Notification has been delivered to recipient
     */
    DELIVERED,
    
    /**
     * Notification has been read by recipient
     */
    READ,
    
    /**
     * Notification failed to send
     */
    FAILED
}
