package com.example.camard.AI.repository;

import com.example.camard.AI.entity.Camera;
import com.example.camard.AI.enums.CameraStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface CameraRepository extends JpaRepository<Camera, Long> {
    
    Optional<Camera> findByCameraName(String cameraName);
    
    List<Camera> findByStatus(CameraStatus status);
    
    boolean existsByCameraName(String cameraName);
    
    long countByStatus(CameraStatus status);
    
    /**
     * Find cameras by organization ID (for multi-tenant support)
     */
    List<Camera> findByOrganizationId(Long organizationId);
    
    /**
     * Find cameras by location ID
     */
    List<Camera> findByLocationId(Long locationId);

    /**
     * Find cameras by organization ID and status
     */
    List<Camera> findByOrganizationIdAndStatus(Long organizationId, CameraStatus status);

    /**
     * Count cameras by organization ID and status
     */
    long countByOrganizationIdAndStatus(Long organizationId, CameraStatus status);

    /**
     * Count cameras by organization ID
     */
    long countByOrganizationId(Long organizationId);

    /**
     * Get camera statistics with incident counts for organization in a date range
     * Returns: camera_id, camera_name, status, incident_count, last_active, avg_severity
     */
    @Query(nativeQuery = true, value = "SELECT " +
            "c.id AS camera_id, " +
            "c.camera_name, " +
            "c.status, " +
            "COUNT(i.id) AS incident_count, " +
            "c.last_active, " +
            "AVG(CASE WHEN i.severity = 'HIGH' THEN 3 WHEN i.severity = 'MEDIUM' THEN 2 WHEN i.severity = 'LOW' THEN 1 ELSE 0 END) * 33.33 AS avg_severity " +
            "FROM cameras c " +
            "LEFT JOIN incidents i ON c.id = i.camera_id AND i.detected_at BETWEEN :startDate AND :endDate " +
            "WHERE c.organization_id = :organizationId " +
            "GROUP BY c.id, c.camera_name, c.status, c.last_active " +
            "ORDER BY incident_count DESC")
    List<Object[]> findCameraStatsForOrganization(
        @Param("organizationId") Long organizationId,
        @Param("startDate") LocalDateTime startDate,
        @Param("endDate") LocalDateTime endDate);
}
