package com.example.camard.AI.service.impl;

import com.example.camard.AI.entity.Analytics;
import com.example.camard.AI.enums.CameraStatus;
import com.example.camard.AI.enums.IncidentStatus;
import com.example.camard.AI.enums.RiskLevel;
import com.example.camard.AI.repository.AnalyticsRepository;
import com.example.camard.AI.repository.CameraRepository;
import com.example.camard.AI.repository.IncidentRepository;
import com.example.camard.AI.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class AnalyticsServiceImpl implements AnalyticsService {
    
    private final AnalyticsRepository analyticsRepository;
    private final CameraRepository cameraRepository;
    private final IncidentRepository incidentRepository;
    
    @Override
    public Analytics generateDailyAnalytics(LocalDate date) {
        // Check if analytics already exists for this date
        Optional<Analytics> existing = analyticsRepository.findByDate(date);
        if (existing.isPresent()) {
            return existing.get();
        }
        
        Analytics analytics = new Analytics();
        analytics.setDate(date);
        
        // Camera statistics
        analytics.setTotalCameras((int) cameraRepository.count());
        analytics.setActiveCameras((int) cameraRepository.countByStatus(CameraStatus.ACTIVE));
        analytics.setInactiveCameras((int) cameraRepository.countByStatus(CameraStatus.INACTIVE));
        
        // Incident statistics for the day
        LocalDateTime startOfDay = date.atStartOfDay();
        LocalDateTime endOfDay = date.atTime(LocalTime.MAX);
        List<com.example.camard.AI.entity.Incident> dayIncidents = 
            incidentRepository.findByDateRange(startOfDay, endOfDay);
        
        analytics.setTotalIncidents(dayIncidents.size());
        analytics.setHighRiskIncidents((int) dayIncidents.stream()
            .filter(i -> i.getRiskLevel() == RiskLevel.HIGH).count());
        analytics.setMediumRiskIncidents((int) dayIncidents.stream()
            .filter(i -> i.getRiskLevel() == RiskLevel.MEDIUM).count());
        analytics.setLowRiskIncidents((int) dayIncidents.stream()
            .filter(i -> i.getRiskLevel() == RiskLevel.LOW).count());
        
        analytics.setResolvedIncidents((int) dayIncidents.stream()
            .filter(i -> i.getStatus() == IncidentStatus.RESOLVED).count());
        analytics.setPendingIncidents((int) dayIncidents.stream()
            .filter(i -> i.getStatus() == IncidentStatus.PENDING).count());
        
        // Calculate detection accuracy (mock calculation)
        int totalDetections = dayIncidents.size();
        if (totalDetections > 0) {
            analytics.setFalseAlarms((int) (totalDetections * 0.05)); // Mock: 5% false alarms
            analytics.setDetectionAccuracy(95.0);
        } else {
            analytics.setFalseAlarms(0);
            analytics.setDetectionAccuracy(100.0);
        }
        
        // Calculate average response time (mock calculation)
        double avgResponseTime = dayIncidents.stream()
            .filter(i -> i.getAcknowledgedAt() != null)
            .mapToLong(i -> java.time.Duration.between(
                i.getDetectedAt(), i.getAcknowledgedAt()).toMinutes())
            .average()
            .orElse(3.2);
        analytics.setAvgResponseTime(avgResponseTime);
        
        return analyticsRepository.save(analytics);
    }
    
    @Override
    @Transactional(readOnly = true)
    public Analytics getAnalyticsByDate(LocalDate date) {
        return analyticsRepository.findByDate(date)
            .orElseGet(() -> generateDailyAnalytics(date));
    }
    
    @Override
    @Transactional(readOnly = true)
    public List<Analytics> getAnalyticsByDateRange(LocalDate startDate, LocalDate endDate) {
        return analyticsRepository.findByDateRange(startDate, endDate);
    }
    
    @Override
    @Transactional(readOnly = true)
    public List<Analytics> getLast30DaysAnalytics() {
        LocalDate startDate = LocalDate.now().minusDays(30);
        return analyticsRepository.findLast30Days(startDate);
    }
    
    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> getDashboardAnalytics() {
        Map<String, Object> dashboard = new HashMap<>();
        
        // Current stats
        dashboard.put("totalCameras", cameraRepository.count());
        dashboard.put("activeCameras", cameraRepository.countByStatus(CameraStatus.ACTIVE));
        dashboard.put("inactiveCameras", cameraRepository.countByStatus(CameraStatus.INACTIVE));
        dashboard.put("totalIncidents", incidentRepository.count());
        
        // Today's stats
        LocalDateTime startOfToday = LocalDateTime.now().with(LocalTime.MIN);
        dashboard.put("todayIncidents", incidentRepository.countTodayIncidents(startOfToday));
        dashboard.put("highRiskIncidents", incidentRepository.countByRiskLevel(RiskLevel.HIGH));
        dashboard.put("pendingIncidents", incidentRepository.countByStatus(IncidentStatus.PENDING));
        
        // Get last 7 days analytics
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusDays(6);
        List<Analytics> last7Days = getAnalyticsByDateRange(startDate, endDate);
        dashboard.put("last7DaysAnalytics", last7Days);
        
        return dashboard;
    }
    
    @Override
    @Transactional(readOnly = true)
    public Map<String, List<Object>> getChartData(int days) {
        Map<String, List<Object>> chartData = new HashMap<>();
        
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusDays(days - 1);
        
        List<Analytics> analytics = getAnalyticsByDateRange(startDate, endDate);
        
        // Extract data for charts
        chartData.put("dates", analytics.stream()
            .map(a -> a.getDate().toString())
            .collect(Collectors.toList()));
        
        chartData.put("incidents", analytics.stream()
            .map(a -> (Object) a.getTotalIncidents())
            .collect(Collectors.toList()));
        
        chartData.put("highRisk", analytics.stream()
            .map(a -> (Object) a.getHighRiskIncidents())
            .collect(Collectors.toList()));
        
        chartData.put("cameras", analytics.stream()
            .map(a -> (Object) a.getActiveCameras())
            .collect(Collectors.toList()));
        
        chartData.put("detectionAccuracy", analytics.stream()
            .map(a -> (Object) a.getDetectionAccuracy())
            .collect(Collectors.toList()));
        
        return chartData;
    }
}
