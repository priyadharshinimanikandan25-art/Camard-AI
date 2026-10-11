package com.example.camard.AI.service.impl;

import com.example.camard.AI.dto.ReportDTO;
import com.example.camard.AI.entity.Report;
import com.example.camard.AI.enums.ReportType;
import com.example.camard.AI.repository.CameraRepository;
import com.example.camard.AI.repository.IncidentRepository;
import com.example.camard.AI.repository.ReportRepository;
import com.example.camard.AI.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Transactional
public class ReportServiceImpl implements ReportService {
    
    private final ReportRepository reportRepository;
    private final CameraRepository cameraRepository;
    private final IncidentRepository incidentRepository;
    
    @Override
    public Report generateReport(ReportDTO dto) {
        Report report = new Report();
        report.setReportName(dto.getReportName());
        report.setReportType(dto.getReportType());
        report.setDescription(dto.getDescription());
        report.setStartDate(dto.getStartDate());
        report.setEndDate(dto.getEndDate());
        // report.setGeneratedBy(dto.getGeneratedBy()); // Will be set by controller
        report.setGeneratedAt(LocalDateTime.now());
        
        // Calculate statistics based on date range
        LocalDateTime startDateTime = dto.getStartDate().atStartOfDay();
        LocalDateTime endDateTime = dto.getEndDate().atTime(23, 59, 59);
        
        List<com.example.camard.AI.entity.Incident> incidents = 
            incidentRepository.findByDateRange(startDateTime, endDateTime);
        
        report.setTotalIncidents(incidents.size());
        report.setHighRiskIncidents((int) incidents.stream()
            .filter(i -> i.getRiskLevel() == com.example.camard.AI.enums.RiskLevel.HIGH)
            .count());
        report.setMediumRiskIncidents((int) incidents.stream()
            .filter(i -> i.getRiskLevel() == com.example.camard.AI.enums.RiskLevel.MEDIUM)
            .count());
        report.setLowRiskIncidents((int) incidents.stream()
            .filter(i -> i.getRiskLevel() == com.example.camard.AI.enums.RiskLevel.LOW)
            .count());
        
        report.setTotalCameras((int) cameraRepository.count());
        report.setActiveCameras((int) cameraRepository.countByStatus(
            com.example.camard.AI.enums.CameraStatus.ONLINE));
        
        report.setStatus("COMPLETED");
        
        return reportRepository.save(report);
    }
    
    @Override
    @Transactional(readOnly = true)
    public Report getReportById(Long id) {
        return reportRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Report not found with id: " + id));
    }
    
    @Override
    @Transactional(readOnly = true)
    public List<Report> getAllReports() {
        return reportRepository.findAll();
    }
    
    @Override
    @Transactional(readOnly = true)
    public List<Report> getReportsByType(ReportType reportType) {
        return reportRepository.findByReportType(reportType);
    }
    
    @Override
    @Transactional(readOnly = true)
    public List<Report> getReportsByDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        return reportRepository.findByDateRange(startDate, endDate);
    }
    
    @Override
    @Transactional(readOnly = true)
    public List<Report> getRecentReports(int limit) {
        return reportRepository.findTop10ByOrderByGeneratedAtDesc();
    }
    
    @Override
    public void deleteReport(Long id) {
        if (!reportRepository.existsById(id)) {
            throw new RuntimeException("Report not found with id: " + id);
        }
        reportRepository.deleteById(id);
    }
    
    @Override
    @Transactional(readOnly = true)
    public Map<String, Long> getReportStats() {
        Map<String, Long> stats = new HashMap<>();
        stats.put("total", reportRepository.count());
        stats.put("thisMonth", getThisMonthReports());
        stats.put("daily", getReportCountByType(ReportType.DAILY));
        stats.put("weekly", getReportCountByType(ReportType.WEEKLY));
        stats.put("monthly", getReportCountByType(ReportType.MONTHLY));
        stats.put("custom", getReportCountByType(ReportType.CUSTOM));
        return stats;
    }
    
    @Override
    @Transactional(readOnly = true)
    public long getThisMonthReports() {
        YearMonth currentMonth = YearMonth.now();
        LocalDateTime startOfMonth = currentMonth.atDay(1).atStartOfDay();
        return reportRepository.countThisMonth(startOfMonth);
    }
    
    @Override
    @Transactional(readOnly = true)
    public long getReportCountByType(ReportType reportType) {
        return reportRepository.countByReportType(reportType);
    }
}
