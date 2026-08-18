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
}
