package com.example.camard.AI.service;

import com.example.camard.AI.dto.CameraDTO;
import com.example.camard.AI.dto.camera.CameraTestResponse;
import com.example.camard.AI.entity.Camera;
import com.example.camard.AI.enums.CameraStatus;

import java.util.List;
import java.util.Map;

public interface CameraService {
    
    Camera createCamera(CameraDTO cameraDTO);
    
    Camera updateCamera(Long id, CameraDTO cameraDTO);
    
    void deleteCamera(Long id);
    
    Camera getCameraById(Long id);
    
    Camera getCameraByName(String cameraName);
    
    List<Camera> getAllCameras();
    
    List<Camera> getCamerasByStatus(CameraStatus status);
    
    List<Camera> getCamerasByOrganization(String organizationName);
    
    Camera updateCameraStatus(Long id, CameraStatus status);
    
    Map<String, Long> getCameraStats();
    
    long getTotalCameras();
    
    long getActiveCameras();
    
    long getInactiveCameras();
    
    /**
     * Test camera connection
     * Returns connection status and details
     */
    CameraTestResponse testConnection(Long cameraId);
    
    /**
     * Test camera connection by URL/index
     */
    CameraTestResponse testCameraConnection(Camera camera);
    
    /**
     * Get cameras by organization ID (for multi-tenant support)
     */
    List<Camera> getCamerasByOrganizationId(Long organizationId);
    
    /**
     * Get cameras by location
     */
    List<Camera> getCamerasByLocationId(Long locationId);
}
