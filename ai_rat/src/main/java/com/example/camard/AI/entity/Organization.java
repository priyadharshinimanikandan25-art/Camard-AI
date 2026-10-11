package com.example.camard.AI.entity;

import com.example.camard.AI.enums.OrganizationStatus;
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
 * Entity representing an organization in the Camard AI system
 * Organizations can be colleges, offices, hospitals, factories, commercial buildings, etc.
 */
@Entity
@Table(name = "organizations", uniqueConstraints = {
        @UniqueConstraint(columnNames = "organization_name")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Organization {

    /**
     * Unique identifier for the organization
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Name of the organization
     */
    @Column(nullable = false, unique = true, length = 255)
    private String organizationName;

    /**
     * Type of organization (e.g., College, Hospital, Factory, Office, etc.)
     */
    @Column(length = 100)
    private String organizationType;

    /**
     * Physical address of the organization
     */
    @Column(columnDefinition = "TEXT")
    private String address;

    /**
     * Status of the organization
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private OrganizationStatus status = OrganizationStatus.ACTIVE;

    /**
     * Timestamp when the organization was created
     */
    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    /**
     * Timestamp when the organization was last updated
     */
    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    /**
     * One organization has many users
     */
    @OneToMany(mappedBy = "organization", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<User> users;

    /**
     * One organization has many cameras
     */
    @OneToMany(mappedBy = "organization", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Camera> cameras;

    /**
     * One organization has many camera locations
     */
    @OneToMany(mappedBy = "organization", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<CameraLocation> locations;

    /**
     * One organization has many incidents
     */
    @OneToMany(mappedBy = "organization", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Incident> incidents;

    /**
     * One organization has many notifications
     */
    @OneToMany(mappedBy = "organization", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Notification> notifications;
}
