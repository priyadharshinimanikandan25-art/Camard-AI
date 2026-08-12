package com.example.camard.AI.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

/**
 * Simple REST Controller for testing API endpoints without dependencies
 */
@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class SimpleAuthController {

    /**
     * Simple test endpoint
     */
    @GetMapping("/test")
    public ResponseEntity<Map<String, Object>> test() {
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Camard AI Backend is running!");
        response.put("timestamp", System.currentTimeMillis());
        return ResponseEntity.ok(response);
    }

    /**
     * Simple login endpoint for testing
     */
    @PostMapping("/auth/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody Map<String, Object> request) {
        Map<String, Object> response = new HashMap<>();
        
        String email = (String) request.get("email");
        String password = (String) request.get("password");
        
        // Simple demo authentication
        if ("admin@camardai.com".equals(email) && "Admin@123".equals(password)) {
            Map<String, Object> data = new HashMap<>();
            data.put("token", "demo-jwt-token-12345");
            data.put("tokenType", "Bearer");
            data.put("userId", 1);
            data.put("email", email);
            data.put("fullName", "Admin User");
            data.put("role", "ADMIN");
            
            response.put("success", true);
            response.put("message", "Login successful");
            response.put("data", data);
        } else {
            response.put("success", false);
            response.put("message", "Invalid email or password");
        }
        
        return ResponseEntity.ok(response);
    }

    /**
     * Get cameras endpoint for testing
     */
    @GetMapping("/cameras")
    public ResponseEntity<Map<String, Object>> getCameras() {
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Cameras endpoint working");
        response.put("data", new Object[0]); // Empty array for now
        return ResponseEntity.ok(response);
    }

    /**
     * Dashboard stats endpoint
     */
    @GetMapping("/dashboard/stats")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        Map<String, Object> response = new HashMap<>();
        Map<String, Object> stats = new HashMap<>();
        
        stats.put("totalCameras", 8);
        stats.put("activeCameras", 7);
        stats.put("todayIncidents", 3);
        stats.put("highRiskIncidents", 1);
        
        response.put("success", true);
        response.put("data", stats);
        return ResponseEntity.ok(response);
    }
}