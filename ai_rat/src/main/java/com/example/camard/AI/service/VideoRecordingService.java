package com.example.camard.AI.service;

import java.util.List;
import java.util.Map;

/**
 * Service interface for video recording operations
 */
public interface VideoRecordingService {
    
    /**
     * Start recording from camera
     * @param cameraId Camera ID
     * @param durationSeconds Duration in seconds (0 for continuous)
     * @return Recording ID
     */
    String startRecording(Long cameraId, int durationSeconds);
    
    /**
     * Stop recording
     * @param recordingId Recording ID
     * @return Video file path
     */
    String stopRecording(String recordingId);
    
    /**
     * Check if camera is recording
     * @param cameraId Camera ID
     * @return true if recording, false otherwise
     */
    boolean isRecording(Long cameraId);
    
    /**
     * Get all recordings for a camera
     * @param cameraId Camera ID
     * @return List of recording metadata
     */
    List<Map<String, Object>> getRecordings(Long cameraId);
    
    /**
     * Get video file as byte array
     * @param recordingId Recording ID
     * @return Video file bytes
     */
    byte[] getVideoFile(String recordingId);
    
    /**
     * Delete recording
     * @param recordingId Recording ID
     */
    void deleteRecording(String recordingId);
    
    /**
     * Get recording metadata
     * @param recordingId Recording ID
     * @return Recording metadata
     */
    Map<String, Object> getRecordingMetadata(String recordingId);
}
