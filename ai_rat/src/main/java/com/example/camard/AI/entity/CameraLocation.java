package com.example.camard.AI.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Entity representing a physical location where cameras are installed
 */
@Entity
@Table(name = "camera_locations")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CameraLocation {

    /**
     * Unique identifier for the location
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Building name or number
     */
    @Column(nullable = false, length = 100)
    private String building;

    /**
     * Floor number or name
     */
    @Column(length = 50)
    private String floor;

    /**
     * Room number or name
     */
    @Column(length = 100)
    private String room;

    /**
     * Department name
     */
    @Column(length = 100)
    private String department;

    /**
     * Detailed description of the location
     */
    @Column(columnDefinition = "TEXT")
    private String locationDescription;

    /**
     * Latitude coordinate (optional, for mapping)
     */
    @Column(name = "latitude", columnDefinition = "DOUBLE PRECISION")
    private Double latitude;

    /**
     * Longitude coordinate (optional, for mapping)
     */
    @Column(name = "longitude", columnDefinition = "DOUBLE PRECISION")
    private Double longitude;

    /**
     * Many locations belong to one organization
     */
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "organization_id", nullable = false)
    private Organization organization;

    /**
     * One location can have many cameras
     */
    @OneToMany(mappedBy = "location", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Camera> cameras;

    /**
     * Timestamp when the location was created
     */
    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    /**
     * Timestamp when the location was last updated
     */
    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime updatedAt;
}
