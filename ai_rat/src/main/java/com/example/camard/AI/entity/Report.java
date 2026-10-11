package com.example.camard.AI.entity;

import com.example.camard.AI.enums.ReportType;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "reports", indexes = {
        @Index(name = "idx_report_organization", columnList = "organization_id"),
        @Index(name = "idx_report_type", columnList = "report_type"),
        @Index(name = "idx_report_generated", columnList = "generated_at")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Report {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, length = 255)
    private String reportName;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    private ReportType reportType;
    
    @Column(columnDefinition = "TEXT")
    private String description;
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "organization_id", nullable = false)
    private Organization organization;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "generated_by_id")
    private User generatedBy;
    
    @Column(name = "start_date")
    private LocalDate startDate;
    
    @Column(name = "end_date")
    private LocalDate endDate;
    
    @Column(name = "total_incidents")
    @Builder.Default
    private Integer totalIncidents = 0;
    
    @Column(name = "high_risk_incidents")
    @Builder.Default
    private Integer highRiskIncidents = 0;
    
    @Column(name = "medium_risk_incidents")
    @Builder.Default
    private Integer mediumRiskIncidents = 0;
    
    @Column(name = "low_risk_incidents")
    @Builder.Default
    private Integer lowRiskIncidents = 0;
    
    @Column(name = "total_cameras")
    @Builder.Default
    private Integer totalCameras = 0;
    
    @Column(name = "active_cameras")
    @Builder.Default
    private Integer activeCameras = 0;
    
    @Column(name = "file_path", columnDefinition = "TEXT")
    private String filePath;
    
    @Column(name = "file_size")
    private Long fileSize;
    
    @Column(length = 20)
    @Builder.Default
    private String status = "COMPLETED";
    
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @Column(name = "generated_at", nullable = false)
    private LocalDateTime generatedAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
    
    @PrePersist
    protected void onCreate() {
        if (generatedAt == null) {
            generatedAt = LocalDateTime.now();
        }
    }
}
