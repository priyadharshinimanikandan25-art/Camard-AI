package com.example.camard.AI.service;

import com.example.camard.AI.dto.CameraDTO;
import com.example.camard.AI.enums.CameraStatus;

import java.util.List;

/**
 * Service interface for camera operations
 */
public interface CameraService {

    /**
     * Register a new camera
     */
    CameraDTO registerCamera(CameraDTO cameraDTO);

    /**
     * Get all cameras
     */
    List<CameraDTO> getAllCameras();

    /**
     * Get camera by ID
     */
    CameraDTO getCameraById(Long cameraId);

    /**
     * Update camera
     */
    CameraDTO updateCamera(Long cameraId, CameraDTO cameraDTO);

    /**
     * Delete camera
     */
    void deleteCamera(Long cameraId);

    /**
     * Get cameras by status
     */
    List<CameraDTO> getCamerasByStatus(CameraStatus status);

    /**
     * Get cameras by building
     */
    List<CameraDTO> getCamerasByBuilding(String building);

    /**
     * Get cameras by department
     */
    List<CameraDTO> getCamerasByDepartment(String department);
}