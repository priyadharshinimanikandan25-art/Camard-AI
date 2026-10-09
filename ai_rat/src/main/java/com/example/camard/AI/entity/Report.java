package com.example.camard.AI.entity;

import com.example.camard.AI.enums.ReportType;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "reports")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Report {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String reportName;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ReportType reportType;
    
    @Column(columnDefinition = "TEXT")
    private String description;
    
    @Column(name = "start_date")
    private LocalDate startDate;
    
    @Column(name = "end_date")
    private LocalDate endDate;
    
    @Column(name = "total_incidents")
    private Integer totalIncidents = 0;
    
    @Column(name = "high_risk_incidents")
    private Integer highRiskIncidents = 0;
    
    @Column(name = "medium_risk_incidents")
    private Integer mediumRiskIncidents = 0;
    
    @Column(name = "low_risk_incidents")
    private Integer lowRiskIncidents = 0;
    
    @Column(name = "total_cameras")
    private Integer totalCameras = 0;
    
    @Column(name = "active_cameras")
    private Integer activeCameras = 0;
    
    @Column(name = "file_path")
    private String filePath;
    
    @Column(name = "file_size")
    private Long fileSize;
    
    private String status = "COMPLETED";
    
    @Column(name = "generated_by")
    private String generatedBy;
    
    @Column(name = "generated_at")
    private LocalDateTime generatedAt;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        if (generatedAt == null) {
            generatedAt = LocalDateTime.now();
        }
    }
}
