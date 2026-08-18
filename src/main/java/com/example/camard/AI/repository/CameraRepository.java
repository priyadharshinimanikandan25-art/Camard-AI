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
    
    List<Camera> findByOrganizationName(String organizationName);
    
    List<Camera> findByBuilding(String building);
    
    List<Camera> findByDepartment(String department);
    
    boolean existsByCameraName(String cameraName);
    
    long countByStatus(CameraStatus status);
    
    long countByOrganizationName(String organizationName);
}
