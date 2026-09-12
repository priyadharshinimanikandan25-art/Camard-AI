package com.example.camard.AI.repository;

import com.example.camard.AI.entity.Analytics;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

/**
 * Repository interface for Analytics entity
 * Provides database operations for analytics and metrics management
 */
@Repository
public interface AnalyticsRepository extends JpaRepository<Analytics, Long> {

    /**
     * Find analytics by generated date
     *
     * @param generatedDate the date the analytics were generated
     * @return Optional containing analytics for the specified date
     */
    Optional<Analytics> findByGeneratedDate(LocalDate generatedDate);

    /**
     * Find analytics within a date range
     *
     * @param startDate the start date
     * @param endDate the end date
     * @return list of analytics within the date range
     */
    @Query("SELECT a FROM Analytics a WHERE a.generatedDate BETWEEN :startDate AND :endDate ORDER BY a.generatedDate DESC")
    List<Analytics> findByGeneratedDateBetween(@Param("startDate") LocalDate startDate, 
                                                @Param("endDate") LocalDate endDate);

    /**
     * Find the most recent analytics record
     *
     * @return Optional containing the latest analytics
     */
    @Query("SELECT a FROM Analytics a ORDER BY a.generatedDate DESC LIMIT 1")
    Optional<Analytics> findLatestAnalytics();

    /**
     * Find analytics for the last N days
     *
     * @param since the date to search from
     * @return list of analytics from the specified date onwards
     */
    @Query("SELECT a FROM Analytics a WHERE a.generatedDate >= :since ORDER BY a.generatedDate DESC")
    List<Analytics> findRecentAnalytics(@Param("since") LocalDate since);

    /**
     * Check if analytics exist for a specific date
     *
     * @param generatedDate the date to check
     * @return true if analytics exist for the date, false otherwise
     */
    boolean existsByGeneratedDate(LocalDate generatedDate);

    /**
     * Get total incidents sum for a date range
     *
     * @param startDate the start date
     * @param endDate the end date
     * @return sum of total incidents
     */
    @Query("SELECT SUM(a.totalIncidents) FROM Analytics a WHERE a.generatedDate BETWEEN :startDate AND :endDate")
    Long sumTotalIncidentsBetween(@Param("startDate") LocalDate startDate, 
                                   @Param("endDate") LocalDate endDate);

    /**
     * Get high risk incidents sum for a date range
     *
     * @param startDate the start date
     * @param endDate the end date
     * @return sum of high risk incidents
     */
    @Query("SELECT SUM(a.highRiskIncidents) FROM Analytics a WHERE a.generatedDate BETWEEN :startDate AND :endDate")
    Long sumHighRiskIncidentsBetween(@Param("startDate") LocalDate startDate, 
                                      @Param("endDate") LocalDate endDate);

    /**
     * Get average camera utilization for a date range
     *
     * @param startDate the start date
     * @param endDate the end date
     * @return average camera utilization percentage
     */
    @Query("SELECT AVG(a.cameraUtilization) FROM Analytics a WHERE a.generatedDate BETWEEN :startDate AND :endDate")
    Double averageCameraUtilizationBetween(@Param("startDate") LocalDate startDate, 
                                            @Param("endDate") LocalDate endDate);

    /**
     * Find analytics records with high incident counts
     *
     * @param threshold minimum number of total incidents
     * @return list of analytics with incident count above threshold
     */
    @Query("SELECT a FROM Analytics a WHERE a.totalIncidents >= :threshold ORDER BY a.generatedDate DESC")
    List<Analytics> findByIncidentCountAbove(@Param("threshold") Integer threshold);

    /**
     * Delete old analytics records (for cleanup)
     *
     * @param beforeDate delete analytics generated before this date
     */
    @Query("DELETE FROM Analytics a WHERE a.generatedDate < :beforeDate")
    void deleteOldAnalytics(@Param("beforeDate") LocalDate beforeDate);
}
