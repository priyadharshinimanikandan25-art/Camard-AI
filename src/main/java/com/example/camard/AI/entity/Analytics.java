package com.example.camard.AI.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "analytics")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Analytics {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private LocalDate date;
    
    @Column(name = "total_cameras")
    private Integer totalCameras = 0;
    
    @Column(name = "active_cameras")
    private Integer activeCameras = 0;
    
    @Column(name = "inactive_cameras")
    private Integer inactiveCameras = 0;
    
    @Column(name = "total_incidents")
    private Integer totalIncidents = 0;
    
    @Column(name = "high_risk_incidents")
    private Integer highRiskIncidents = 0;
    
    @Column(name = "medium_risk_incidents")
    private Integer mediumRiskIncidents = 0;
    
    @Column(name = "low_risk_incidents")
    private Integer lowRiskIncidents = 0;
    
    @Column(name = "resolved_incidents")
    private Integer resolvedIncidents = 0;
    
    @Column(name = "pending_incidents")
    private Integer pendingIncidents = 0;
    
    @Column(name = "false_alarms")
    private Integer falseAlarms = 0;
    
    @Column(name = "detection_accuracy")
    private Double detectionAccuracy = 0.0;
    
    @Column(name = "avg_response_time")
    private Double avgResponseTime = 0.0; // in minutes
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }
    
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
