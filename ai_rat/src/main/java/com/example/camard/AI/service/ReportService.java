package com.example.camard.AI.service;

import com.example.camard.AI.dto.ReportDTO;
import com.example.camard.AI.entity.Report;
import com.example.camard.AI.enums.ReportType;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public interface ReportService {
    
    Report generateReport(ReportDTO reportDTO);
    
    Report getReportById(Long id);
    
    List<Report> getAllReports();
    
    List<Report> getReportsByType(ReportType reportType);
    
    List<Report> getReportsByDateRange(LocalDateTime startDate, LocalDateTime endDate);
    
    List<Report> getRecentReports(int limit);
    
    void deleteReport(Long id);
    
    Map<String, Long> getReportStats();
    
    long getThisMonthReports();
    
    long getReportCountByType(ReportType reportType);
}
