package com.example.camard.AI.controller;

import com.example.camard.AI.service.CameraStreamService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.HashMap;
import java.util.Map;

/**
 * Controller for camera streaming operations
 */
@RestController
@RequestMapping("/api/stream")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class CameraStreamController {
    
    private final CameraStreamService cameraStreamService;
    
    /**
     * Start live stream from camera
     */
    @GetMapping("/camera/{cameraId}")
    public SseEmitter streamCamera(@PathVariable Long cameraId) {
        return cameraStreamService.startStream(cameraId);
    }
    
    /**
     * Stop camera stream
     */
    @PostMapping("/camera/{cameraId}/stop")
    public ResponseEntity<Map<String, Object>> stopStream(@PathVariable Long cameraId) {
        Map<String, Object> response = new HashMap<>();
        try {
            cameraStreamService.stopStream(cameraId);
            response.put("success", true);
            response.put("message", "Stream stopped successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    /**
     * Get camera snapshot
     */
    @GetMapping(value = "/camera/{cameraId}/snapshot", produces = MediaType.IMAGE_JPEG_VALUE)
    public ResponseEntity<byte[]> getCameraSnapshot(@PathVariable Long cameraId) {
        try {
            byte[] image = cameraStreamService.captureSnapshot(cameraId);
            return ResponseEntity.ok()
                    .contentType(MediaType.IMAGE_JPEG)
                    .body(image);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    /**
     * Check if camera is streaming
     */
    @GetMapping("/camera/{cameraId}/status")
    public ResponseEntity<Map<String, Object>> getStreamStatus(@PathVariable Long cameraId) {
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("cameraId", cameraId);
        response.put("isStreaming", cameraStreamService.isStreaming(cameraId));
        return ResponseEntity.ok(response);
    }
    
    /**
     * Get all streaming status
     */
    @GetMapping("/status/all")
    public ResponseEntity<Map<String, Object>> getAllStreamStatus() {
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("streams", cameraStreamService.getAllStreamStatus());
        return ResponseEntity.ok(response);
    }
    
    /**
     * Test camera connection
     */
    @PostMapping("/test")
    public ResponseEntity<Map<String, Object>> testCameraConnection(@RequestBody Map<String, String> request) {
        Map<String, Object> response = new HashMap<>();
        try {
            String rtspUrl = request.get("rtspUrl");
            boolean connected = cameraStreamService.testCameraConnection(rtspUrl);
            
            response.put("success", true);
            response.put("connected", connected);
            response.put("message", connected ? "Camera connected successfully" : "Failed to connect to camera");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("connected", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
}
