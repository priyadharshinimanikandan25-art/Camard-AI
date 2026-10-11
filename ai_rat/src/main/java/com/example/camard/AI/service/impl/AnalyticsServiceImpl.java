package com.example.camard.AI.service.impl;

import com.example.camard.AI.dto.analytics.*;
import com.example.camard.AI.repository.CameraRepository;
import com.example.camard.AI.repository.IncidentRepository;
import com.example.camard.AI.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Implementation of AnalyticsService
 * Provides analytics queries for incident trends, crowd metrics, and organization statistics
 */
@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AnalyticsServiceImpl implements AnalyticsService {

    private final IncidentRepository incidentRepository;
    private final CameraRepository cameraRepository;

    private static final int DEFAULT_DAYS_BACK = 30;

    /**
     * Get default start date (30 days ago) if not provided
     */
    private LocalDateTime getDefaultStartDate() {
        return LocalDateTime.now().minusDays(DEFAULT_DAYS_BACK);
    }

    /**
     * Get default end date (now) if not provided
     */
    private LocalDateTime getDefaultEndDate() {
        return LocalDateTime.now();
    }

    @Override
    public List<IncidentTrendDTO> getIncidentTrends(Long organizationId, LocalDateTime startDate,
                                                     LocalDateTime endDate, String groupBy) {
        log.info("Getting incident trends for organization: {}, groupBy: {}", organizationId, groupBy);

        LocalDateTime start = startDate != null ? startDate : getDefaultStartDate();
        LocalDateTime end = endDate != null ? endDate : getDefaultEndDate();

        List<Object[]> results = incidentRepository.findIncidentTrends(organizationId, start, end);
        List<IncidentTrendDTO> trends = new ArrayList<>();

        for (Object[] row : results) {
            // H2 returns DATE as java.time.LocalDate, convert to string
            String period = row[0] != null ? row[0].toString() : "";
            
            IncidentTrendDTO trend = IncidentTrendDTO.builder()
                    .period(period)
                    .count(((Number) row[1]).longValue())
                    .highCount(row[2] != null ? ((Number) row[2]).longValue() : 0L)
                    .mediumCount(row[3] != null ? ((Number) row[3]).longValue() : 0L)
                    .lowCount(row[4] != null ? ((Number) row[4]).longValue() : 0L)
                    .build();
            trends.add(trend);
        }

        log.info("Found {} trend periods for organization: {}", trends.size(), organizationId);
        return trends;
    }

    @Override
    public CrowdMetricsDTO getCrowdMetrics(Long organizationId, LocalDateTime startDate, LocalDateTime endDate) {
        log.info("Getting crowd metrics for organization: {}", organizationId);

        LocalDateTime start = startDate != null ? startDate : getDefaultStartDate();
        LocalDateTime end = endDate != null ? endDate : getDefaultEndDate();

        Object[] result = incidentRepository.getCrowdMetrics(organizationId, start, end);

        CrowdMetricsDTO metrics = CrowdMetricsDTO.builder()
                .maxCrowd(result[0] != null ? ((Number) result[0]).intValue() : 0)
                .minCrowd(result[1] != null ? ((Number) result[1]).intValue() : 0)
                .avgCrowd(result[2] != null ? ((Number) result[2]).doubleValue() : 0.0)
                .totalIncidents(result[3] != null ? ((Number) result[3]).longValue() : 0L)
                .avgConfidence(result[4] != null ? ((Number) result[4]).doubleValue() : 0.0)
                .build();

        log.info("Crowd metrics for organization {}: max={}, min={}, avg={}", 
                organizationId, metrics.getMaxCrowd(), metrics.getMinCrowd(), metrics.getAvgCrowd());
        return metrics;
    }

    @Override
    public List<CameraStatusDTO> getCameraStatus(Long organizationId, LocalDateTime startDate, LocalDateTime endDate) {
        log.info("Getting camera status for organization: {}", organizationId);

        LocalDateTime start = startDate != null ? startDate : getDefaultStartDate();
        LocalDateTime end = endDate != null ? endDate : getDefaultEndDate();

        List<Object[]> results = cameraRepository.findCameraStatsForOrganization(organizationId, start, end);
        List<CameraStatusDTO> cameras = new ArrayList<>();

        for (Object[] row : results) {
            CameraStatusDTO camera = CameraStatusDTO.builder()
                    .cameraId(((Number) row[0]).longValue())
                    .cameraName((String) row[1])
                    .status(com.example.camard.AI.enums.CameraStatus.valueOf((String) row[2]))
                    .incidentCount(row[3] != null ? ((Number) row[3]).longValue() : 0L)
                    .lastActive(row[4] != null ? (java.time.LocalDateTime) row[4] : null)
                    .avgSeverity(row[5] != null ? ((Number) row[5]).doubleValue() : 0.0)
                    .build();
            cameras.add(camera);
        }

        log.info("Found {} cameras with stats for organization: {}", cameras.size(), organizationId);
        return cameras;
    }

    @Override
    public SeverityBreakdownDTO getSeverityBreakdown(Long organizationId, LocalDateTime startDate, LocalDateTime endDate) {
        log.info("Getting severity breakdown for organization: {}", organizationId);

        LocalDateTime start = startDate != null ? startDate : getDefaultStartDate();
        LocalDateTime end = endDate != null ? endDate : getDefaultEndDate();

        Object[] result = incidentRepository.getSeverityBreakdown(organizationId, start, end);

        Long highCount = result[0] != null ? ((Number) result[0]).longValue() : 0L;
        Long mediumCount = result[1] != null ? ((Number) result[1]).longValue() : 0L;
        Long lowCount = result[2] != null ? ((Number) result[2]).longValue() : 0L;
        Long totalCount = result[3] != null ? ((Number) result[3]).longValue() : 0L;

        double highPercentage = totalCount > 0 ? (highCount * 100.0) / totalCount : 0.0;
        double mediumPercentage = totalCount > 0 ? (mediumCount * 100.0) / totalCount : 0.0;
        double lowPercentage = totalCount > 0 ? (lowCount * 100.0) / totalCount : 0.0;

        SeverityBreakdownDTO breakdown = SeverityBreakdownDTO.builder()
                .highCount(highCount)
                .mediumCount(mediumCount)
                .lowCount(lowCount)
                .totalCount(totalCount)
                .highPercentage(highPercentage)
                .mediumPercentage(mediumPercentage)
                .lowPercentage(lowPercentage)
                .build();

        log.info("Severity breakdown for organization {}: HIGH={}, MEDIUM={}, LOW={}", 
                organizationId, highCount, mediumCount, lowCount);
        return breakdown;
    }

    @Override
    public DetectionAccuracyDTO getDetectionAccuracy(Long organizationId, LocalDateTime startDate, LocalDateTime endDate) {
        log.info("Getting detection accuracy for organization: {}", organizationId);

        LocalDateTime start = startDate != null ? startDate : getDefaultStartDate();
        LocalDateTime end = endDate != null ? endDate : getDefaultEndDate();

        Object[] result = incidentRepository.getDetectionAccuracy(organizationId, start, end);

        Long automatedDetections = result[0] != null ? ((Number) result[0]).longValue() : 0L;
        Long manualDetections = result[1] != null ? ((Number) result[1]).longValue() : 0L;
        Long totalDetections = result[2] != null ? ((Number) result[2]).longValue() : 0L;
        Long avgResolutionTime = result[3] != null ? ((Number) result[3]).longValue() : 0L;
        Long resolvedCount = result[4] != null ? ((Number) result[4]).longValue() : 0L;
        Double avgConfidence = result[5] != null ? ((Number) result[5]).doubleValue() : 0.0;

        double accuracyPercentage = totalDetections > 0 ? (resolvedCount * 100.0) / totalDetections : 0.0;

        DetectionAccuracyDTO accuracy = DetectionAccuracyDTO.builder()
                .automatedDetections(automatedDetections)
                .manualDetections(manualDetections)
                .totalDetections(totalDetections)
                .avgResolutionTimeSeconds(avgResolutionTime)
                .resolvedCount(resolvedCount)
                .avgConfidence(avgConfidence)
                .accuracyPercentage(accuracyPercentage)
                .build();

        log.info("Detection accuracy for organization {}: automated={}, manual={}, resolved={}", 
                organizationId, automatedDetections, manualDetections, resolvedCount);
        return accuracy;
    }

    @Override
    public OrganizationMetricsDTO getOrganizationMetrics(Long organizationId, LocalDateTime startDate, LocalDateTime endDate) {
        log.info("Getting organization metrics for organization: {}", organizationId);

        LocalDateTime start = startDate != null ? startDate : getDefaultStartDate();
        LocalDateTime end = endDate != null ? endDate : getDefaultEndDate();

        // Get camera counts
        long totalCameras = cameraRepository.countByOrganizationId(organizationId);
        long onlineCameras = cameraRepository.countByOrganizationIdAndStatus(organizationId, 
                com.example.camard.AI.enums.CameraStatus.ONLINE);
        long offlineCameras = cameraRepository.countByOrganizationIdAndStatus(organizationId, 
                com.example.camard.AI.enums.CameraStatus.OFFLINE);

        // Get incident data
        List<com.example.camard.AI.entity.Incident> incidents = 
                incidentRepository.findByOrganizationIdAndDetectedAtBetween(organizationId, start, end);

        long totalIncidents = incidents.size();
        long daysInRange = (end.toLocalDate().toEpochDay() - start.toLocalDate().toEpochDay()) + 1;
        double avgIncidentsPerDay = daysInRange > 0 ? (totalIncidents * 1.0) / daysInRange : 0.0;

        // Get severity breakdown
        SeverityBreakdownDTO severity = getSeverityBreakdown(organizationId, start, end);

        // Get crowd metrics
        CrowdMetricsDTO crowd = getCrowdMetrics(organizationId, start, end);

        // Get detection accuracy for confidence and resolution
        DetectionAccuracyDTO accuracy = getDetectionAccuracy(organizationId, start, end);

        OrganizationMetricsDTO metrics = OrganizationMetricsDTO.builder()
                .totalCameras(totalCameras)
                .onlineCameras(onlineCameras)
                .offlineCameras(offlineCameras)
                .totalIncidents(totalIncidents)
                .highSeverityIncidents(severity.getHighCount())
                .avgIncidentsPerDay(avgIncidentsPerDay)
                .avgCrowdCount(crowd.getAvgCrowd())
                .avgDetectionConfidence(accuracy.getAvgConfidence())
                .resolutionPercentage(accuracy.getAccuracyPercentage())
                .avgResolutionTimeSeconds(accuracy.getAvgResolutionTimeSeconds())
                .build();

        log.info("Organization metrics for {}: cameras={}, incidents={}, avgPerDay={}", 
                organizationId, totalCameras, totalIncidents, avgIncidentsPerDay);
        return metrics;
    }
}
