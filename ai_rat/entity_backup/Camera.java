package com.example.camard.AI.entity;

import com.example.camard.AI.enums.CameraStatus;
import com.example.camard.AI.enums.CameraType;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Entity representing a surveillance camera in the system
 */
@Entity
@Table(name = "cameras")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Camera {

    /**
     * Unique identifier for the camera
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * User-friendly name for the camera
     */
    @Column(nullable = false, length = 100)
    private String cameraName;

    /**
     * Type of camera (WEBCAM, IP_CAMERA, CCTV, MOBILE_CAMERA)
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private CameraType cameraType;

    /**
     * Network URL for IP cameras (RTSP/HTTP stream)
     */
    @Column(length = 500)
    private String cameraUrl;

    /**
     * Device index for local webcams (e.g., 0, 1, 2)
     */
    private Integer deviceIndex;

    /**
     * Organization name that owns this camera
     */
    @Column(length = 200)
    private String organizationName;

    /**
     * Current operational status of the camera
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private CameraStatus status = CameraStatus.ACTIVE;

    /**
     * Timestamp when the camera was registered
     */
    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    /**
     * Many cameras can belong to one location
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "location_id", nullable = false)
    private CameraLocation location;

    /**
     * One camera can have many incidents
     */
    @OneToMany(mappedBy = "camera", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Incident> incidents;
}
