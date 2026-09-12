package com.example.camard.AI.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Entity representing system analytics and metrics
 */
@Entity
@Table(name = "analytics")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Analytics {

    /**
     * Unique identifier for the analytics record
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Total number of incidents detected
     */
    @Column(nullable = false)
    @Builder.Default
    private Integer totalIncidents = 0;

    /**
     * Number of high-risk incidents
     */
    @Column(nullable = false)
    @Builder.Default
    private Integer highRiskIncidents = 0;

    /**
     * Number of medium-risk incidents
     */
    @Column(nullable = false)
    @Builder.Default
    private Integer mediumRiskIncidents = 0;

    /**
     * Number of low-risk incidents
     */
    @Column(nullable = false)
    @Builder.Default
    private Integer lowRiskIncidents = 0;

    /**
     * Number of critical-risk incidents
     */
    @Column(nullable = false)
    @Builder.Default
    private Integer criticalRiskIncidents = 0;

    /**
     * Camera utilization percentage (0-100)
     */
    @Column(nullable = false)
    @Builder.Default
    private Double cameraUtilization = 0.0;

    /**
     * Number of active cameras
     */
    @Column(nullable = false)
    @Builder.Default
    private Integer activeCameras = 0;

    /**
     * Number of inactive cameras
     */
    @Column(nullable = false)
    @Builder.Default
    private Integer inactiveCameras = 0;

    /**
     * Average response time in minutes
     */
    private Double averageResponseTime;

    /**
     * Date for which analytics were generated
     */
    @Column(nullable = false)
    private LocalDate generatedDate;

    /**
     * Timestamp when the analytics record was created
     */
    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;
}
