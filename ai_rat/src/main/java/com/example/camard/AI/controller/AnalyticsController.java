package com.example.camard.AI.controller;

import com.example.camard.AI.dto.ApiResponse;
import com.example.camard.AI.dto.analytics.*;
import com.example.camard.AI.service.AnalyticsService;
import com.example.camard.AI.util.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * REST Controller for analytics endpoints
 * Provides organization-scoped analytics data including trends, metrics, and status
 */
@Slf4j
@RestController
@RequestMapping("/api/v1/analytics")
@RequiredArgsConstructor
@CrossOrigin(origins = "*", maxAge = 3600)
public class AnalyticsController {

    private final AnalyticsService analyticsService;
    private final JwtTokenProvider jwtTokenProvider;

    /**
     * Extract organization ID from JWT claims
     * @return organization ID from authenticated user's JWT token
     * @throws RuntimeException if token is invalid or organizationId claim is missing
     */
    private Long getOrganizationIdFromJwt() {
        try {
            String token = extractTokenFromRequest();
            Long orgId = jwtTokenProvider.getOrganizationIdFromToken(token);
            
            if (orgId == null) {
                throw new RuntimeException("Organization ID not found in JWT token");
            }
            
            return orgId;
        } catch (Exception e) {
            log.error("Error extracting organization ID from JWT: {}", e.getMessage());
            throw new RuntimeException("Unable to determine organization from authentication");
        }
    }

    /**
     * Extract JWT token from Authorization header
     */
    private String extractTokenFromRequest() {
        try {
            jakarta.servlet.http.HttpServletRequest request = 
                ((org.springframework.web.context.request.ServletRequestAttributes) 
                 org.springframework.web.context.request.RequestContextHolder.getRequestAttributes()).getRequest();
            
            String authHeader = request.getHeader("Authorization");
            
            if (authHeader != null && authHeader.startsWith("Bearer ")) {
                return authHeader.substring(7);
            }
            
            throw new RuntimeException("Authorization header not found or invalid");
        } catch (Exception e) {
            log.error("Error extracting token from request: {}", e.getMessage());
            throw new RuntimeException("Unable to extract authorization token");
        }
    }

    /**
     * Get incident trends over time
     * Supports grouping by DAY, WEEK, or MONTH
     *
     * @param startDate start of date range (optional, defaults to 30 days ago)
     * @param endDate end of date range (optional, defaults to now)
     * @param groupBy grouping period: DAY, WEEK, or MONTH (optional, defaults to DAY)
     * @return list of incident trends
     */
    @GetMapping("/incident-trends")
    @PreAuthorize("hasAnyRole('VIEWER','ANALYST','MANAGER','ADMIN')")
    public ResponseEntity<ApiResponse<List<IncidentTrendDTO>>> getIncidentTrends(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate,
            @RequestParam(required = false, defaultValue = "DAY") String groupBy) {

        Long organizationId = getOrganizationIdFromJwt();

        log.info("Fetching incident trends for organization: {}, groupBy: {}", organizationId, groupBy);

        try {
            List<IncidentTrendDTO> trends = analyticsService.getIncidentTrends(organizationId, startDate, endDate, groupBy);
            return ResponseEntity.ok(new ApiResponse<>(
                    "Incident trends retrieved successfully",
                    trends,
                    true,
                    200
            ));
        } catch (Exception e) {
            log.error("Error fetching incident trends: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ApiResponse<>(
                            "Error fetching incident trends: " + e.getMessage(),
                            null,
                            false,
                            400
                    ));
        }
    }

    /**
     * Get crowd metrics (max, min, average crowd counts)
     *
     * @param startDate start of date range (optional, defaults to 30 days ago)
     * @param endDate end of date range (optional, defaults to now)
     * @return crowd metrics
     */
    @GetMapping("/crowd-metrics")
    @PreAuthorize("hasAnyRole('VIEWER','ANALYST','MANAGER','ADMIN')")
    public ResponseEntity<ApiResponse<CrowdMetricsDTO>> getCrowdMetrics(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {

        Long organizationId = getOrganizationIdFromJwt();

        log.info("Fetching crowd metrics for organization: {}", organizationId);

        try {
            CrowdMetricsDTO metrics = analyticsService.getCrowdMetrics(organizationId, startDate, endDate);
            return ResponseEntity.ok(new ApiResponse<>(
                    "Crowd metrics retrieved successfully",
                    metrics,
                    true,
                    200
            ));
        } catch (Exception e) {
            log.error("Error fetching crowd metrics: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ApiResponse<>(
                            "Error fetching crowd metrics: " + e.getMessage(),
                            null,
                            false,
                            400
                    ));
        }
    }

    /**
     * Get camera status and incident statistics
     *
     * @param startDate start of date range (optional, defaults to 30 days ago)
     * @param endDate end of date range (optional, defaults to now)
     * @return list of camera status objects
     */
    @GetMapping("/camera-status")
    @PreAuthorize("hasAnyRole('VIEWER','ANALYST','MANAGER','ADMIN')")
    public ResponseEntity<ApiResponse<List<CameraStatusDTO>>> getCameraStatus(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {

        Long organizationId = getOrganizationIdFromJwt();

        log.info("Fetching camera status for organization: {}", organizationId);

        try {
            List<CameraStatusDTO> cameras = analyticsService.getCameraStatus(organizationId, startDate, endDate);
            return ResponseEntity.ok(new ApiResponse<>(
                    "Camera status retrieved successfully",
                    cameras,
                    true,
                    200
            ));
        } catch (Exception e) {
            log.error("Error fetching camera status: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ApiResponse<>(
                            "Error fetching camera status: " + e.getMessage(),
                            null,
                            false,
                            400
                    ));
        }
    }

    /**
     * Get severity breakdown (counts of HIGH, MEDIUM, LOW incidents)
     *
     * @param startDate start of date range (optional, defaults to 30 days ago)
     * @param endDate end of date range (optional, defaults to now)
     * @return severity breakdown DTO
     */
    @GetMapping("/severity-breakdown")
    @PreAuthorize("hasAnyRole('VIEWER','ANALYST','MANAGER','ADMIN')")
    public ResponseEntity<ApiResponse<SeverityBreakdownDTO>> getSeverityBreakdown(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {

        Long organizationId = getOrganizationIdFromJwt();

        log.info("Fetching severity breakdown for organization: {}", organizationId);

        try {
            SeverityBreakdownDTO breakdown = analyticsService.getSeverityBreakdown(organizationId, startDate, endDate);
            return ResponseEntity.ok(new ApiResponse<>(
                    "Severity breakdown retrieved successfully",
                    breakdown,
                    true,
                    200
            ));
        } catch (Exception e) {
            log.error("Error fetching severity breakdown: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ApiResponse<>(
                            "Error fetching severity breakdown: " + e.getMessage(),
                            null,
                            false,
                            400
                    ));
        }
    }

    /**
     * Get detection accuracy metrics
     *
     * @param startDate start of date range (optional, defaults to 30 days ago)
     * @param endDate end of date range (optional, defaults to now)
     * @return detection accuracy metrics
     */
    @GetMapping("/detection-accuracy")
    @PreAuthorize("hasAnyRole('VIEWER','ANALYST','MANAGER','ADMIN')")
    public ResponseEntity<ApiResponse<DetectionAccuracyDTO>> getDetectionAccuracy(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {

        Long organizationId = getOrganizationIdFromJwt();

        log.info("Fetching detection accuracy for organization: {}", organizationId);

        try {
            DetectionAccuracyDTO accuracy = analyticsService.getDetectionAccuracy(organizationId, startDate, endDate);
            return ResponseEntity.ok(new ApiResponse<>(
                    "Detection accuracy retrieved successfully",
                    accuracy,
                    true,
                    200
            ));
        } catch (Exception e) {
            log.error("Error fetching detection accuracy: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ApiResponse<>(
                            "Error fetching detection accuracy: " + e.getMessage(),
                            null,
                            false,
                            400
                    ));
        }
    }

    /**
     * Get organization-wide summary metrics
     *
     * @param startDate start of date range (optional, defaults to 30 days ago)
     * @param endDate end of date range (optional, defaults to now)
     * @return organization metrics
     */
    @GetMapping("/organization-metrics")
    @PreAuthorize("hasAnyRole('VIEWER','ANALYST','MANAGER','ADMIN')")
    public ResponseEntity<ApiResponse<OrganizationMetricsDTO>> getOrganizationMetrics(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {

        Long organizationId = getOrganizationIdFromJwt();

        log.info("Fetching organization metrics for organization: {}", organizationId);

        try {
            OrganizationMetricsDTO metrics = analyticsService.getOrganizationMetrics(organizationId, startDate, endDate);
            return ResponseEntity.ok(new ApiResponse<>(
                    "Organization metrics retrieved successfully",
                    metrics,
                    true,
                    200
            ));
        } catch (Exception e) {
            log.error("Error fetching organization metrics: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ApiResponse<>(
                            "Error fetching organization metrics: " + e.getMessage(),
                            null,
                            false,
                            400
                    ));
        }
    }
}
