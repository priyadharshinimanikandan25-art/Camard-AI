package com.example.camard.AI.controller;

import com.example.camard.AI.service.VideoRecordingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Controller for video recording operations
 */
@RestController
@RequestMapping("/api/recordings")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class VideoRecordingController {
    
    private final VideoRecordingService videoRecordingService;
    
    /**
     * Start recording from camera
     */
    @PostMapping("/camera/{cameraId}/start")
    public ResponseEntity<Map<String, Object>> startRecording(
            @PathVariable Long cameraId,
            @RequestParam(defaultValue = "0") int duration) {
        
        Map<String, Object> response = new HashMap<>();
        
        try {
            String recordingId = videoRecordingService.startRecording(cameraId, duration);
            
            response.put("success", true);
            response.put("message", "Recording started successfully");
            response.put("recordingId", recordingId);
            response.put("cameraId", cameraId);
            response.put("duration", duration);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    /**
     * Stop recording
     */
    @PostMapping("/stop/{recordingId}")
    public ResponseEntity<Map<String, Object>> stopRecording(@PathVariable String recordingId) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            String filePath = videoRecordingService.stopRecording(recordingId);
            
            response.put("success", true);
            response.put("message", "Recording stopped successfully");
            response.put("recordingId", recordingId);
            response.put("filePath", filePath);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    /**
     * Check if camera is recording
     */
    @GetMapping("/camera/{cameraId}/status")
    public ResponseEntity<Map<String, Object>> getRecordingStatus(@PathVariable Long cameraId) {
        Map<String, Object> response = new HashMap<>();
        
        response.put("success", true);
        response.put("cameraId", cameraId);
        response.put("isRecording", videoRecordingService.isRecording(cameraId));
        
        return ResponseEntity.ok(response);
    }
    
    /**
     * Get all recordings for a camera
     */
    @GetMapping("/camera/{cameraId}")
    public ResponseEntity<Map<String, Object>> getCameraRecordings(@PathVariable Long cameraId) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            List<Map<String, Object>> recordings = videoRecordingService.getRecordings(cameraId);
            
            response.put("success", true);
            response.put("cameraId", cameraId);
            response.put("total", recordings.size());
            response.put("recordings", recordings);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    /**
     * Get recording metadata
     */
    @GetMapping("/{recordingId}/metadata")
    public ResponseEntity<Map<String, Object>> getRecordingMetadata(@PathVariable String recordingId) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            Map<String, Object> metadata = videoRecordingService.getRecordingMetadata(recordingId);
            
            response.put("success", true);
            response.put("data", metadata);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    /**
     * Download recording video file
     */
    @GetMapping(value = "/{recordingId}/download", produces = "video/mp4")
    public ResponseEntity<byte[]> downloadRecording(@PathVariable String recordingId) {
        try {
            byte[] videoData = videoRecordingService.getVideoFile(recordingId);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.parseMediaType("video/mp4"));
            headers.setContentDispositionFormData("attachment", recordingId + ".mp4");
            
            return ResponseEntity.ok()
                    .headers(headers)
                    .body(videoData);
                    
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    /**
     * Delete recording
     */
    @DeleteMapping("/{recordingId}")
    public ResponseEntity<Map<String, Object>> deleteRecording(@PathVariable String recordingId) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            videoRecordingService.deleteRecording(recordingId);
            
            response.put("success", true);
            response.put("message", "Recording deleted successfully");
            response.put("recordingId", recordingId);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
}
