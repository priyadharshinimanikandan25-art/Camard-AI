package com.example.camard.AI.controller;

import com.example.camard.AI.service.AnalyticsService;
import com.example.camard.AI.service.CameraService;
import com.example.camard.AI.service.IncidentService;
import com.example.camard.AI.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class DashboardController {
    
    private final CameraService cameraService;
    private final IncidentService incidentService;
    private final ReportService reportService;
    private final AnalyticsService analyticsService;
    
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        Map<String, Object> response = new HashMap<>();
        try {
            Map<String, Object> stats = new HashMap<>();
            
            // Camera stats
            stats.put("totalCameras", cameraService.getTotalCameras());
            stats.put("activeCameras", cameraService.getActiveCameras());
            stats.put("inactiveCameras", cameraService.getInactiveCameras());
            stats.put("onlineCameras", cameraService.getActiveCameras());
            stats.put("offlineCameras", cameraService.getInactiveCameras());
            
            // Incident stats
            stats.put("totalIncidents", incidentService.getIncidentStats().get("total"));
            stats.put("todayIncidents", incidentService.getTodayIncidents());
            stats.put("highRiskIncidents", incidentService.getHighRiskIncidents());
            stats.put("pendingIncidents", incidentService.getIncidentStats().get("pending"));
            stats.put("resolvedIncidents", incidentService.getIncidentStats().get("resolved"));
            
            // Report stats
            stats.put("totalReports", reportService.getReportStats().get("total"));
            stats.put("reportsThisMonth", reportService.getThisMonthReports());
            
            // System health (mock)
            stats.put("systemHealth", "Excellent");
            stats.put("avgResponseTime", "3.2 min");
            
            response.put("success", true);
            response.put("data", stats);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @GetMapping("/overview")
    public ResponseEntity<Map<String, Object>> getDashboardOverview() {
        Map<String, Object> response = new HashMap<>();
        try {
            // Note: getDashboardAnalytics() is not implemented in AnalyticsService
            // This endpoint is deprecated. Use /api/v1/analytics/* endpoints instead.
            response.put("success", false);
            response.put("message", "This endpoint is deprecated. Please use /api/v1/analytics/* endpoints.");
            return ResponseEntity.badRequest().body(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
}
