package com.example.camard.AI.repository;

import com.example.camard.AI.entity.Report;
import com.example.camard.AI.enums.ReportType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ReportRepository extends JpaRepository<Report, Long> {
    
    List<Report> findByReportType(ReportType reportType);
    
    List<Report> findByGeneratedBy(String generatedBy);
    
    @Query("SELECT r FROM Report r WHERE r.generatedAt BETWEEN :startDate AND :endDate")
    List<Report> findByDateRange(@Param("startDate") LocalDateTime startDate,
                                 @Param("endDate") LocalDateTime endDate);
    
    @Query("SELECT COUNT(r) FROM Report r WHERE r.generatedAt >= :startOfMonth")
    long countThisMonth(@Param("startOfMonth") LocalDateTime startOfMonth);
    
    long countByReportType(ReportType reportType);
    
    List<Report> findTop10ByOrderByGeneratedAtDesc();
}
