package com.example.camard.AI.repository;

import com.example.camard.AI.entity.Camera;
import com.example.camard.AI.entity.Incident;
import com.example.camard.AI.enums.IncidentStatus;
import com.example.camard.AI.enums.IncidentType;
import com.example.camard.AI.enums.RiskLevel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Repository interface for Incident entity
 * Provides database operations for incident management
 */
@Repository
public interface IncidentRepository extends JpaRepository<Incident, Long> {

    /**
     * Find all incidents by camera
     *
     * @param camera the camera entity
     * @return list of incidents from the specified camera
     */
    List<Incident> findByCamera(Camera camera);

    /**
     * Find incidents by camera ID
     *
     * @param cameraId the camera ID
     * @return list of incidents from the camera
     */
    @Query("SELECT i FROM Incident i WHERE i.camera.id = :cameraId ORDER BY i.incidentTime DESC")
    List<Incident> findByCameraId(@Param("cameraId") Long cameraId);

    /**
     * Find all incidents by type
     *
     * @param incidentType the type of incident
     * @return list of incidents of the specified type
     */
    List<Incident> findByIncidentType(IncidentType incidentType);

    /**
     * Find all incidents by status
     *
     * @param status the status of the incident
     * @return list of incidents with the specified status
     */
    List<Incident> findByStatus(IncidentStatus status);

    /**
     * Find all incidents by risk level
     *
     * @param riskLevel the risk level
     * @return list of incidents with the specified risk level
     */
    List<Incident> findByRiskLevel(RiskLevel riskLevel);

    /**
     * Find incidents by risk level ordered by incident time descending
     *
     * @param riskLevel the risk level
     * @return list of incidents sorted by time (newest first)
     */
    List<Incident> findByRiskLevelOrderByIncidentTimeDesc(RiskLevel riskLevel);

    /**
     * Find incidents within a time range
     *
     * @param startTime the start time
     * @param endTime the end time
     * @return list of incidents within the time range
     */
    @Query("SELECT i FROM Incident i WHERE i.incidentTime BETWEEN :startTime AND :endTime ORDER BY i.incidentTime DESC")
    List<Incident> findByIncidentTimeBetween(@Param("startTime") LocalDateTime startTime, 
                                             @Param("endTime") LocalDateTime endTime);

    /**
     * Find incidents by type and status
     *
     * @param incidentType the incident type
     * @param status the incident status
     * @return list of incidents matching both criteria
     */
    List<Incident> findByIncidentTypeAndStatus(IncidentType incidentType, IncidentStatus status);

    /**
     * Find recent incidents (last N hours)
     *
     * @param since the datetime to search from
     * @return list of recent incidents
     */
    @Query("SELECT i FROM Incident i WHERE i.incidentTime >= :since ORDER BY i.incidentTime DESC")
    List<Incident> findRecentIncidents(@Param("since") LocalDateTime since);

    /**
     * Find high-risk unresolved incidents
     *
     * @return list of high and critical risk incidents that are not resolved
     */
    @Query("SELECT i FROM Incident i WHERE i.riskLevel IN ('HIGH', 'CRITICAL') " +
           "AND i.status NOT IN ('RESOLVED', 'CLOSED', 'FALSE_ALARM') " +
           "ORDER BY i.incidentTime DESC")
    List<Incident> findUnresolvedHighRiskIncidents();

    /**
     * Count incidents by type
     *
     * @param incidentType the incident type
     * @return count of incidents of the specified type
     */
    long countByIncidentType(IncidentType incidentType);

    /**
     * Count incidents by status
     *
     * @param status the incident status
     * @return count of incidents with the specified status
     */
    long countByStatus(IncidentStatus status);

    /**
     * Count incidents by risk level
     *
     * @param riskLevel the risk level
     * @return count of incidents with the specified risk level
     */
    long countByRiskLevel(RiskLevel riskLevel);

    /**
     * Count incidents in a date range
     *
     * @param startTime the start time
     * @param endTime the end time
     * @return count of incidents in the range
     */
    @Query("SELECT COUNT(i) FROM Incident i WHERE i.incidentTime BETWEEN :startTime AND :endTime")
    long countByIncidentTimeBetween(@Param("startTime") LocalDateTime startTime, 
                                     @Param("endTime") LocalDateTime endTime);

    /**
     * Get incidents by building
     *
     * @param building the building name
     * @return list of incidents in the building
     */
    @Query("SELECT i FROM Incident i WHERE i.camera.location.building = :building ORDER BY i.incidentTime DESC")
    List<Incident> findByBuilding(@Param("building") String building);

    /**
     * Get incidents by department
     *
     * @param department the department name
     * @return list of incidents in the department
     */
    @Query("SELECT i FROM Incident i WHERE i.camera.location.department = :department ORDER BY i.incidentTime DESC")
    List<Incident> findByDepartment(@Param("department") String department);

    /**
     * Find today's incidents
     *
     * @param startOfDay start of the current day
     * @return list of incidents from today
     */
    @Query("SELECT i FROM Incident i WHERE i.incidentTime >= :startOfDay ORDER BY i.incidentTime DESC")
    List<Incident> findTodayIncidents(@Param("startOfDay") LocalDateTime startOfDay);
}
