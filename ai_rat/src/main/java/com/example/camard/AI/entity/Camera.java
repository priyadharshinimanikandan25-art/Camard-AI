package com.example.camard.AI.entity;

import com.example.camard.AI.enums.CameraStatus;
import com.example.camard.AI.enums.CameraType;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "cameras", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"camera_name", "organization_id"})
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Camera {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, length = 100)
    private String cameraName;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private CameraType cameraType;
    
    /**
     * Camera URL for IP cameras or RTSP streams
     */
    @Column(length = 500)
    private String cameraUrl;
    
    /**
     * Device index for local webcams
     */
    @Column(name = "device_index")
    private Integer deviceIndex;
    
    /**
     * Many cameras belong to one organization
     */
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "organization_id", nullable = false)
    private Organization organization;
    
    /**
     * Many cameras can be at one location
     */
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "location_id")
    private CameraLocation location;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private CameraStatus status = CameraStatus.ONLINE;
    
    /**
     * One camera can have many incidents
     */
    @OneToMany(mappedBy = "camera", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Incident> incidents;
    
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
    
    @Column(name = "last_active")
    private LocalDateTime lastActive;
    
    @PrePersist
    protected void onCreate() {
        lastActive = LocalDateTime.now();
    }
    
    @PreUpdate
    protected void onUpdate() {
        lastActive = LocalDateTime.now();
    }
}
