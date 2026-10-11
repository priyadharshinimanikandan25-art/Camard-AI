package com.example.camard.AI.service;

import com.example.camard.AI.dto.analytics.*;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Service interface for analytics queries
 * Provides methods for retrieving incident trends, crowd metrics, camera status,
 * severity breakdown, detection accuracy, and organization-wide metrics.
 *
 * All methods are organization-scoped for multi-tenant support.
 */
public interface AnalyticsService {

    /**
     * Get incident trends over time, grouped by period (DAY/WEEK/MONTH)
     *
     * @param organizationId organization ID (mandatory)
     * @param startDate start of date range (optional, defaults to 30 days ago)
     * @param endDate end of date range (optional, defaults to now)
     * @param groupBy grouping period: DAY, WEEK, or MONTH (optional, defaults to DAY)
     * @return list of incident trends
     */
    List<IncidentTrendDTO> getIncidentTrends(Long organizationId, LocalDateTime startDate, 
                                              LocalDateTime endDate, String groupBy);

    /**
     * Get crowd metrics (max, min, average crowd counts)
     *
     * @param organizationId organization ID (mandatory)
     * @param startDate start of date range (optional, defaults to 30 days ago)
     * @param endDate end of date range (optional, defaults to now)
     * @return crowd metrics
     */
    CrowdMetricsDTO getCrowdMetrics(Long organizationId, LocalDateTime startDate, LocalDateTime endDate);

    /**
     * Get camera status and statistics
     *
     * @param organizationId organization ID (mandatory)
     * @param startDate start of date range (optional, defaults to 30 days ago)
     * @param endDate end of date range (optional, defaults to now)
     * @return list of camera status objects
     */
    List<CameraStatusDTO> getCameraStatus(Long organizationId, LocalDateTime startDate, LocalDateTime endDate);

    /**
     * Get severity breakdown (counts of HIGH, MEDIUM, LOW incidents)
     *
     * @param organizationId organization ID (mandatory)
     * @param startDate start of date range (optional, defaults to 30 days ago)
     * @param endDate end of date range (optional, defaults to now)
     * @return severity breakdown
     */
    SeverityBreakdownDTO getSeverityBreakdown(Long organizationId, LocalDateTime startDate, LocalDateTime endDate);

    /**
     * Get detection accuracy metrics
     *
     * @param organizationId organization ID (mandatory)
     * @param startDate start of date range (optional, defaults to 30 days ago)
     * @param endDate end of date range (optional, defaults to now)
     * @return detection accuracy metrics
     */
    DetectionAccuracyDTO getDetectionAccuracy(Long organizationId, LocalDateTime startDate, LocalDateTime endDate);

    /**
     * Get organization-wide summary metrics
     *
     * @param organizationId organization ID (mandatory)
     * @param startDate start of date range (optional, defaults to 30 days ago)
     * @param endDate end of date range (optional, defaults to now)
     * @return organization metrics
     */
    OrganizationMetricsDTO getOrganizationMetrics(Long organizationId, LocalDateTime startDate, LocalDateTime endDate);
}
