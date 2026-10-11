package com.example.camard.AI.repository;

import com.example.camard.AI.entity.Camera;
import com.example.camard.AI.enums.CameraStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CameraRepository extends JpaRepository<Camera, Long> {
    
    Optional<Camera> findByCameraName(String cameraName);
    
    List<Camera> findByStatus(CameraStatus status);
    
    boolean existsByCameraName(String cameraName);
    
    long countByStatus(CameraStatus status);
    
    /**
     * Find cameras by organization ID (for multi-tenant support)
     */
    List<Camera> findByOrganizationId(Long organizationId);
    
    /**
     * Find cameras by location ID
     */
    List<Camera> findByLocationId(Long locationId);
}
