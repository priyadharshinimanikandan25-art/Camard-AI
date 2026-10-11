package com.example.camard.AI.controller;

import com.example.camard.AI.service.EmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

/**
 * REST Controller for Email Notifications
 * Sends real-time email alerts for incidents, camera status changes, and daily summaries
 */
@RestController
@RequestMapping("/api/notifications/email")
@CrossOrigin(origins = "*")
public class EmailNotificationController {
    
    @Autowired
    private EmailService emailService;
    
    /**
     * Send incident detection alert email
     * POST /api/notifications/email/incident-alert
     */
    @PostMapping("/incident-alert")
    public ResponseEntity<Map<String, Object>> sendIncidentAlert(
            @RequestParam String toEmail,
            @RequestParam String incidentType,
            @RequestParam String location,
            @RequestParam String severity,
            @RequestParam String description) {
        
        Map<String, Object> response = new HashMap<>();
        
        try {
            emailService.sendIncidentAlert(toEmail, incidentType, location, severity, description);
            
            response.put("success", true);
            response.put("message", "Incident alert email sent successfully");
            response.put("recipient", toEmail);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to send incident alert: " + e.getMessage());
            return ResponseEntity.internalServerError().body(response);
        }
    }
    
    /**
     * Send camera status alert email
     * POST /api/notifications/email/camera-alert
     */
    @PostMapping("/camera-alert")
    public ResponseEntity<Map<String, Object>> sendCameraAlert(
            @RequestParam String toEmail,
            @RequestParam String cameraName,
            @RequestParam String status,
            @RequestParam String reason) {
        
        Map<String, Object> response = new HashMap<>();
        
        try {
            emailService.sendCameraStatusAlert(toEmail, cameraName, status, reason);
            
            response.put("success", true);
            response.put("message", "Camera status alert email sent successfully");
            response.put("recipient", toEmail);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to send camera alert: " + e.getMessage());
            return ResponseEntity.internalServerError().body(response);
        }
    }
    
    /**
     * Send daily summary email
     * POST /api/notifications/email/daily-summary
     */
    @PostMapping("/daily-summary")
    public ResponseEntity<Map<String, Object>> sendDailySummary(
            @RequestParam String toEmail,
            @RequestParam int incidentCount,
            @RequestParam int camerasOnline,
            @RequestParam int camerasOffline,
            @RequestParam String summaryData) {
        
        Map<String, Object> response = new HashMap<>();
        
        try {
            emailService.sendDailySummary(toEmail, incidentCount, camerasOnline, camerasOffline, summaryData);
            
            response.put("success", true);
            response.put("message", "Daily summary email sent successfully");
            response.put("recipient", toEmail);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to send daily summary: " + e.getMessage());
            return ResponseEntity.internalServerError().body(response);
        }
    }
    
    /**
     * Test email endpoint
     * GET /api/notifications/email/test
     */
    @GetMapping("/test")
    public ResponseEntity<Map<String, Object>> testEmail(@RequestParam String toEmail) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            emailService.sendIncidentAlert(
                toEmail,
                "TEST ALERT",
                "Test Location",
                "INFO",
                "This is a test email from CAMARD AI system."
            );
            
            response.put("success", true);
            response.put("message", "Test email sent successfully");
            response.put("recipient", toEmail);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to send test email: " + e.getMessage());
            return ResponseEntity.internalServerError().body(response);
        }
    }
}
