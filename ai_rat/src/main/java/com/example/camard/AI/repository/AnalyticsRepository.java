package com.example.camard.AI.repository;

import com.example.camard.AI.entity.Analytics;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AnalyticsRepository extends JpaRepository<Analytics, Long> {
    
    Optional<Analytics> findByDate(LocalDate date);
    
    @Query("SELECT a FROM Analytics a WHERE a.date BETWEEN :startDate AND :endDate ORDER BY a.date ASC")
    List<Analytics> findByDateRange(@Param("startDate") LocalDate startDate,
                                   @Param("endDate") LocalDate endDate);
    
    @Query("SELECT a FROM Analytics a ORDER BY a.date DESC")
    List<Analytics> findAllOrderByDateDesc();
    
    @Query("SELECT a FROM Analytics a WHERE a.date >= :startDate ORDER BY a.date ASC")
    List<Analytics> findLast30Days(@Param("startDate") LocalDate startDate);
}
