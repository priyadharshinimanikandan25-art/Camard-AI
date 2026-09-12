package com.example.camard.AI.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Entity representing the physical location of a camera
 * One location can have multiple cameras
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
     * Building name or identifier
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
    @Column(length = 50)
    private String room;

    /**
     * Department name
     */
    @Column(length = 100)
    private String department;

    /**
     * Geographic latitude coordinate
     */
    @Column(precision = 10, scale = 8)
    private Double latitude;

    /**
     * Geographic longitude coordinate
     */
    @Column(precision = 11, scale = 8)
    private Double longitude;

    /**
     * One location can have many cameras
     */
    @OneToMany(mappedBy = "location", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Camera> cameras;
}
