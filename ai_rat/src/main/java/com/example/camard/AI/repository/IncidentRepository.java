package com.example.camard.AI.repository;

import com.example.camard.AI.entity.Incident;
import com.example.camard.AI.enums.IncidentStatus;
import com.example.camard.AI.enums.RiskLevel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface IncidentRepository extends JpaRepository<Incident, Long> {
    
    List<Incident> findByStatus(IncidentStatus status);
    
    List<Incident> findByRiskLevel(RiskLevel riskLevel);
    
    List<Incident> findByCameraId(Long cameraId);
    
    @Query("SELECT i FROM Incident i WHERE i.detectedAt BETWEEN :startDate AND :endDate")
    List<Incident> findByDateRange(@Param("startDate") LocalDateTime startDate, 
                                   @Param("endDate") LocalDateTime endDate);
    
    @Query("SELECT COUNT(i) FROM Incident i WHERE i.detectedAt >= :startDate")
    long countIncidentsSince(@Param("startDate") LocalDateTime startDate);
    
    long countByStatus(IncidentStatus status);
    
    long countByRiskLevel(RiskLevel riskLevel);
    
    @Query("SELECT COUNT(i) FROM Incident i WHERE i.detectedAt >= :today")
    long countTodayIncidents(@Param("today") LocalDateTime today);
    
    /**
     * Find incidents by organization ID (for multi-tenant support)
     */
    List<Incident> findByOrganizationId(Long organizationId);
    
    /**
     * Find incidents by organization and status
     */
    List<Incident> findByOrganizationIdAndStatus(Long organizationId, IncidentStatus status);
    
    /**
     * Find incidents by organization and multiple statuses
     */
    List<Incident> findByOrganizationIdAndStatusIn(Long organizationId, List<IncidentStatus> statuses);
    
    /**
     * Find incident by ID and organization ID (for org boundary validation)
     */
    Incident findByIdAndOrganizationId(Long id, Long organizationId);
    
    /**
     * Find incidents by organization and date range
     */
    @Query("SELECT i FROM Incident i WHERE i.organization.id = :organizationId AND i.detectedAt BETWEEN :startDate AND :endDate")
    List<Incident> findByOrganizationIdAndDetectedAtBetween(
        @Param("organizationId") Long organizationId, 
        @Param("startDate") LocalDateTime startDate, 
        @Param("endDate") LocalDateTime endDate);
    
    /**
     * Count incidents by organization
     */
    long countByOrganizationId(Long organizationId);
    
    /**
     * Count incidents by organization and multiple statuses
     */
    long countByOrganizationIdAndStatusIn(Long organizationId, List<IncidentStatus> statuses);
    
    /**
     * Find incidents by camera, statuses, and minimum detected timestamp (for duplicate detection)
     */
    List<Incident> findByCamera_IdAndStatusInAndDetectedAtAfter(
        Long cameraId, List<IncidentStatus> statuses, LocalDateTime after);

    /**
     * Get incident trends grouped by period (DAY format in SQL)
     * Returns: period, count, high_count, medium_count, low_count
     */
    @Query(nativeQuery = true, value = "SELECT " +
            "CAST(i.detected_at AS DATE) AS period, " +
            "COUNT(*) AS count, " +
            "SUM(CASE WHEN i.severity = 'HIGH' THEN 1 ELSE 0 END) AS high_count, " +
            "SUM(CASE WHEN i.severity = 'MEDIUM' THEN 1 ELSE 0 END) AS medium_count, " +
            "SUM(CASE WHEN i.severity = 'LOW' THEN 1 ELSE 0 END) AS low_count " +
            "FROM incidents i " +
            "WHERE i.organization_id = :organizationId AND i.detected_at BETWEEN :startDate AND :endDate " +
            "GROUP BY CAST(i.detected_at AS DATE) " +
            "ORDER BY period ASC")
    List<Object[]> findIncidentTrends(
        @Param("organizationId") Long organizationId,
        @Param("startDate") LocalDateTime startDate,
        @Param("endDate") LocalDateTime endDate);

    /**
     * Get crowd metrics (max, min, avg crowd counts)
     * Returns: max_crowd, min_crowd, avg_crowd, total_incidents, avg_confidence
     */
    @Query(nativeQuery = true, value = "SELECT " +
            "MAX(i.crowd_count) AS max_crowd, " +
            "MIN(i.crowd_count) AS min_crowd, " +
            "AVG(i.crowd_count) AS avg_crowd, " +
            "COUNT(*) AS total_incidents, " +
            "AVG(i.crowd_confidence) AS avg_confidence " +
            "FROM incidents i " +
            "WHERE i.organization_id = :organizationId AND i.detected_at BETWEEN :startDate AND :endDate " +
            "AND i.crowd_count IS NOT NULL")
    Object[] getCrowdMetrics(
        @Param("organizationId") Long organizationId,
        @Param("startDate") LocalDateTime startDate,
        @Param("endDate") LocalDateTime endDate);

    /**
     * Get severity breakdown (count of HIGH, MEDIUM, LOW)
     * Returns: high_count, medium_count, low_count, total_count
     */
    @Query(nativeQuery = true, value = "SELECT " +
            "SUM(CASE WHEN i.severity = 'HIGH' THEN 1 ELSE 0 END) AS high_count, " +
            "SUM(CASE WHEN i.severity = 'MEDIUM' THEN 1 ELSE 0 END) AS medium_count, " +
            "SUM(CASE WHEN i.severity = 'LOW' THEN 1 ELSE 0 END) AS low_count, " +
            "COUNT(*) AS total_count " +
            "FROM incidents i " +
            "WHERE i.organization_id = :organizationId AND i.detected_at BETWEEN :startDate AND :endDate")
    Object[] getSeverityBreakdown(
        @Param("organizationId") Long organizationId,
        @Param("startDate") LocalDateTime startDate,
        @Param("endDate") LocalDateTime endDate);

    /**
     * Get detection accuracy metrics
     * Returns: automated_count, manual_count, total_count, avg_resolution_time, resolved_count, avg_confidence
     */
    @Query(nativeQuery = true, value = "SELECT " +
            "SUM(CASE WHEN i.triggered_by = 'CROWD_DETECTION' THEN 1 ELSE 0 END) AS automated_count, " +
            "SUM(CASE WHEN i.triggered_by = 'MANUAL' THEN 1 ELSE 0 END) AS manual_count, " +
            "COUNT(*) AS total_count, " +
            "AVG(DATEDIFF('SECOND', i.detected_at, i.resolved_at)) AS avg_resolution_time, " +
            "SUM(CASE WHEN i.status = 'RESOLVED' THEN 1 ELSE 0 END) AS resolved_count, " +
            "AVG(i.confidence) AS avg_confidence " +
            "FROM incidents i " +
            "WHERE i.organization_id = :organizationId AND i.detected_at BETWEEN :startDate AND :endDate")
    Object[] getDetectionAccuracy(
        @Param("organizationId") Long organizationId,
        @Param("startDate") LocalDateTime startDate,
        @Param("endDate") LocalDateTime endDate);
}
