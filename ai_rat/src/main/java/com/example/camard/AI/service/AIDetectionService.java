package com.example.camard.AI.service;

import java.util.Map;

/**
 * Service interface for AI detection operations
 */
public interface AIDetectionService {
    
    /**
     * Detect incidents in image
     * @param imageBytes Image data as byte array
     * @param cameraId Camera ID
     * @return Detection results with incident type, confidence, etc.
     */
    Map<String, Object> detectIncidents(byte[] imageBytes, Long cameraId);
    
    /**
     * Analyze video frame for violence detection
     * @param frameBytes Video frame as byte array
     * @return Detection result with confidence score
     */
    Map<String, Object> detectViolence(byte[] frameBytes);
    
    /**
     * Analyze video frame for fire detection
     * @param frameBytes Video frame as byte array
     * @return Detection result with confidence score
     */
    Map<String, Object> detectFire(byte[] frameBytes);
    
    /**
     * Analyze video frame for intrusion detection
     * @param frameBytes Video frame as byte array
     * @return Detection result with confidence score
     */
    Map<String, Object> detectIntrusion(byte[] frameBytes);
    
    /**
     * Check if AI service is available
     * @return true if AI service is responding
     */
    boolean isAIServiceAvailable();
}
