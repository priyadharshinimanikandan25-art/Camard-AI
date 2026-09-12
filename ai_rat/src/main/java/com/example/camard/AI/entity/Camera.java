package com.example.camard.AI.entity;

import com.example.camard.AI.enums.CameraStatus;
import com.example.camard.AI.enums.CameraType;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "cameras")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Camera {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, unique = true)
    private String cameraName;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CameraType cameraType;
    
    private String cameraUrl;
    
    private Integer deviceIndex;
    
    @Column(nullable = false)
    private String organizationName;
    
    private String building;
    
    private String floor;
    
    private String room;
    
    private String department;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CameraStatus status = CameraStatus.ACTIVE;
    
    private Double latitude;
    
    private Double longitude;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @Column(name = "last_active")
    private LocalDateTime lastActive;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        lastActive = LocalDateTime.now();
    }
    
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
