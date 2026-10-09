package com.example.camard.AI.controller;

import com.example.camard.AI.dto.CameraDTO;
import com.example.camard.AI.entity.Camera;
import com.example.camard.AI.enums.CameraStatus;
import com.example.camard.AI.service.CameraService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cameras")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class CameraController {
    
    private final CameraService cameraService;
    
    @PostMapping
    public ResponseEntity<Map<String, Object>> createCamera(@RequestBody CameraDTO cameraDTO) {
        Map<String, Object> response = new HashMap<>();
        try {
            Camera camera = cameraService.createCamera(cameraDTO);
            response.put("success", true);
            response.put("message", "Camera created successfully");
            response.put("data", camera);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @GetMapping
    public ResponseEntity<Map<String, Object>> getAllCameras() {
        Map<String, Object> response = new HashMap<>();
        try {
            List<Camera> cameras = cameraService.getAllCameras();
            response.put("success", true);
            response.put("data", cameras);
            response.put("total", cameras.size());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getCameraById(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();
        try {
            Camera camera = cameraService.getCameraById(id);
            response.put("success", true);
            response.put("data", camera);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @GetMapping("/name/{cameraName}")
    public ResponseEntity<Map<String, Object>> getCameraByName(@PathVariable String cameraName) {
        Map<String, Object> response = new HashMap<>();
        try {
            Camera camera = cameraService.getCameraByName(cameraName);
            response.put("success", true);
            response.put("data", camera);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @GetMapping("/status/{status}")
    public ResponseEntity<Map<String, Object>> getCamerasByStatus(@PathVariable CameraStatus status) {
        Map<String, Object> response = new HashMap<>();
        try {
            List<Camera> cameras = cameraService.getCamerasByStatus(status);
            response.put("success", true);
            response.put("data", cameras);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> updateCamera(@PathVariable Long id, 
                                                            @RequestBody CameraDTO cameraDTO) {
        Map<String, Object> response = new HashMap<>();
        try {
            Camera camera = cameraService.updateCamera(id, cameraDTO);
            response.put("success", true);
            response.put("message", "Camera updated successfully");
            response.put("data", camera);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @PutMapping("/{id}/status")
    public ResponseEntity<Map<String, Object>> updateCameraStatus(@PathVariable Long id,
                                                                  @RequestParam CameraStatus status) {
        Map<String, Object> response = new HashMap<>();
        try {
            Camera camera = cameraService.updateCameraStatus(id, status);
            response.put("success", true);
            response.put("message", "Camera status updated successfully");
            response.put("data", camera);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteCamera(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();
        try {
            cameraService.deleteCamera(id);
            response.put("success", true);
            response.put("message", "Camera deleted successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getCameraStats() {
        Map<String, Object> response = new HashMap<>();
        try {
            Map<String, Long> stats = cameraService.getCameraStats();
            response.put("success", true);
            response.put("data", stats);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
}
