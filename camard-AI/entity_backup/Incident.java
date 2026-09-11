package com.example.camard.AI.entity;

import com.example.camard.AI.enums.IncidentStatus;
import com.example.camard.AI.enums.IncidentType;
import com.example.camard.AI.enums.RiskLevel;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Entity representing a security incident detected by the AI system
 */
@Entity
@Table(name = "incidents")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Incident {

    /**
     * Unique identifier for the incident
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Type of incident detected
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private IncidentType incidentType;

    /**
     * Specific object or person detected
     */
    @Column(length = 200)
    private String detectedObject;

    /**
     * Risk score calculated by AI (0-100)
     */
    @Column(nullable = false)
    private Double riskScore;

    /**
     * Risk level based on the score
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private RiskLevel riskLevel;

    /**
     * Detailed description of the incident
     */
    @Column(columnDefinition = "TEXT")
    private String description;

    /**
     * Time when the incident was detected
     */
    @Column(nullable = false)
    private LocalDateTime incidentTime;

    /**
     * File path to the incident snapshot image
     */
    @Column(length = 500)
    private String imagePath;

    /**
     * File path to the incident video recording
     */
    @Column(length = 500)
    private String videoPath;

    /**
     * Current status of the incident
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private IncidentStatus status = IncidentStatus.DETECTED;

    /**
     * Timestamp when the incident record was created
     */
    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    /**
     * Many incidents belong to one camera
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "camera_id", nullable = false)
    private Camera camera;

    /**
     * One incident can trigger many notifications
     */
    @OneToMany(mappedBy = "incident", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Notification> notifications;
}
