package com.example.camard.AI.service;

import com.example.camard.AI.dto.CameraDTO;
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
}
