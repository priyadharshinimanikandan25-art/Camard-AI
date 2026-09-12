package com.example.camard.AI.service;

import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.Map;

/**
 * Service interface for camera streaming operations
 */
public interface CameraStreamService {
    
    /**
     * Start streaming from a camera
     * @param cameraId Camera ID
     * @return SSE emitter for streaming video frames
     */
    SseEmitter startStream(Long cameraId);
    
    /**
     * Stop streaming from a camera
     * @param cameraId Camera ID
     */
    void stopStream(Long cameraId);
    
    /**
     * Check if camera is currently streaming
     * @param cameraId Camera ID
     * @return true if streaming, false otherwise
     */
    boolean isStreaming(Long cameraId);
    
    /**
     * Get stream status for all cameras
     * @return Map of camera ID to stream status
     */
    Map<Long, Boolean> getAllStreamStatus();
    
    /**
     * Capture snapshot from camera
     * @param cameraId Camera ID
     * @return byte array of JPEG image
     */
    byte[] captureSnapshot(Long cameraId);
    
    /**
     * Test camera connection
     * @param rtspUrl RTSP URL or camera identifier
     * @return true if connection successful
     */
    boolean testCameraConnection(String rtspUrl);
}
