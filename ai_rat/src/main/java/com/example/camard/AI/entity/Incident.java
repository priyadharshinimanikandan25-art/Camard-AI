package com.example.camard.AI.entity;

import com.example.camard.AI.enums.IncidentStatus;
import com.example.camard.AI.enums.IncidentType;
import com.example.camard.AI.enums.RiskLevel;
import com.example.camard.AI.enums.Severity;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "incidents", indexes = {
        @Index(name = "idx_incident_camera", columnList = "camera_id"),
        @Index(name = "idx_incident_organization", columnList = "organization_id"),
        @Index(name = "idx_incident_status", columnList = "status"),
        @Index(name = "idx_incident_created", columnList = "created_at")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Incident {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "camera_id", nullable = false)
    private Camera camera;
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "organization_id", nullable = false)
    private Organization organization;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    private IncidentType incidentType;
    
    @Column(columnDefinition = "TEXT")
    private String description;
    
    @Column(name = "detected_object", length = 100)
    private String detectedObject;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private RiskLevel riskLevel;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private Severity severity = Severity.MEDIUM;
    
    @Column(name = "risk_score")
    private Double riskScore;
    
    @Column(name = "confidence")
    private Double confidence;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private IncidentStatus status = IncidentStatus.NEW;
    
    private String location;
    
    @Column(name = "image_url", columnDefinition = "TEXT")
    private String imageUrl;
    
    @Column(name = "video_url", columnDefinition = "TEXT")
    private String videoUrl;
    
    @Column(name = "detected_at", nullable = false)
    private LocalDateTime detectedAt;
    
    @Column(name = "acknowledged_at")
    private LocalDateTime acknowledgedAt;
    
    @Column(name = "acknowledged_by", length = 255)
    private String acknowledgedBy;
    
    @Column(name = "resolved_at")
    private LocalDateTime resolvedAt;
    
    @Column(name = "resolved_by", length = 255)
    private String resolvedBy;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_user_id")
    private User assignedUser;
    
    @Column(columnDefinition = "TEXT")
    private String notes;
    
    @Column(name = "llm_summary", columnDefinition = "TEXT")
    private String llmSummary;
    
    @Column(name = "crowd_count")
    private Integer crowdCount;
    
    @Column(name = "crowd_confidence")
    private Float crowdConfidence;
    
    @Column(name = "detection_metadata", columnDefinition = "TEXT")
    private String detectionMetadata;
    
    @Column(name = "triggered_by", length = 100)
    private String triggeredBy;
    
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
    
    @PrePersist
    protected void onCreate() {
        if (detectedAt == null) {
            detectedAt = LocalDateTime.now();
        }
    }
}
