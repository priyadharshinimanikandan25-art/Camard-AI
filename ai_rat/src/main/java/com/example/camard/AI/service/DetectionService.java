package com.example.camard.AI.service;

import com.example.camard.AI.dto.DetectionRequest;
import com.example.camard.AI.dto.DetectionResponse;

/**
 * Service for processing crowd detection requests from AI service
 */
public interface DetectionService {

    /**
     * Processes crowd detection from AI service.
     * Creates new incident or updates existing duplicate within 5-minute window.
     * Returns response with incident ID if created/updated.
     *
     * @param request the detection request containing crowd count, severity, confidence
     * @return response with success status and incident ID
     * @throws RuntimeException if camera not found
     */
    DetectionResponse processDetection(DetectionRequest request) throws RuntimeException;
}
