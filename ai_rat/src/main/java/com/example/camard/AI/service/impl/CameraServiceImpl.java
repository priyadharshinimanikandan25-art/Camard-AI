package com.example.camard.AI.service.impl;

import com.example.camard.AI.dto.CameraDTO;
import com.example.camard.AI.entity.Camera;
import com.example.camard.AI.enums.CameraStatus;
import com.example.camard.AI.repository.CameraRepository;
import com.example.camard.AI.service.CameraService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Transactional
public class CameraServiceImpl implements CameraService {
    
    private final CameraRepository cameraRepository;
    
    @Override
    public Camera createCamera(CameraDTO dto) {
        // Check if camera name already exists
        if (cameraRepository.existsByCameraName(dto.getCameraName())) {
            throw new RuntimeException("Camera with name '" + dto.getCameraName() + "' already exists");
        }
        
        Camera camera = new Camera();
        camera.setCameraName(dto.getCameraName());
        camera.setCameraType(dto.getCameraType());
        camera.setCameraUrl(dto.getCameraUrl());
        camera.setDeviceIndex(dto.getDeviceIndex());
        camera.setOrganizationName(dto.getOrganizationName());
        camera.setBuilding(dto.getBuilding());
        camera.setFloor(dto.getFloor());
        camera.setRoom(dto.getRoom());
        camera.setDepartment(dto.getDepartment());
        camera.setStatus(dto.getStatus() != null ? dto.getStatus() : CameraStatus.ACTIVE);
        camera.setLatitude(dto.getLatitude());
        camera.setLongitude(dto.getLongitude());
        
        return cameraRepository.save(camera);
    }
    
    @Override
    public Camera updateCamera(Long id, CameraDTO dto) {
        Camera camera = getCameraById(id);
        
        // Check if new name conflicts with existing camera
        if (!camera.getCameraName().equals(dto.getCameraName()) 
            && cameraRepository.existsByCameraName(dto.getCameraName())) {
            throw new RuntimeException("Camera with name '" + dto.getCameraName() + "' already exists");
        }
        
        camera.setCameraName(dto.getCameraName());
        camera.setCameraType(dto.getCameraType());
        camera.setCameraUrl(dto.getCameraUrl());
        camera.setDeviceIndex(dto.getDeviceIndex());
        camera.setOrganizationName(dto.getOrganizationName());
        camera.setBuilding(dto.getBuilding());
        camera.setFloor(dto.getFloor());
        camera.setRoom(dto.getRoom());
        camera.setDepartment(dto.getDepartment());
        camera.setStatus(dto.getStatus());
        camera.setLatitude(dto.getLatitude());
        camera.setLongitude(dto.getLongitude());
        
        return cameraRepository.save(camera);
    }
    
    @Override
    public void deleteCamera(Long id) {
        if (!cameraRepository.existsById(id)) {
            throw new RuntimeException("Camera not found with id: " + id);
        }
        cameraRepository.deleteById(id);
    }
    
    @Override
    @Transactional(readOnly = true)
    public Camera getCameraById(Long id) {
        return cameraRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Camera not found with id: " + id));
    }
    
    @Override
    @Transactional(readOnly = true)
    public Camera getCameraByName(String cameraName) {
        return cameraRepository.findByCameraName(cameraName)
            .orElseThrow(() -> new RuntimeException("Camera not found with name: " + cameraName));
    }
    
    @Override
    @Transactional(readOnly = true)
    public List<Camera> getAllCameras() {
        return cameraRepository.findAll();
    }
    
    @Override
    @Transactional(readOnly = true)
    public List<Camera> getCamerasByStatus(CameraStatus status) {
        return cameraRepository.findByStatus(status);
    }
    
    @Override
    @Transactional(readOnly = true)
    public List<Camera> getCamerasByOrganization(String organizationName) {
        return cameraRepository.findByOrganizationName(organizationName);
    }
    
    @Override
    public Camera updateCameraStatus(Long id, CameraStatus status) {
        Camera camera = getCameraById(id);
        camera.setStatus(status);
        if (status == CameraStatus.ACTIVE) {
            camera.setLastActive(LocalDateTime.now());
        }
        return cameraRepository.save(camera);
    }
    
    @Override
    @Transactional(readOnly = true)
    public Map<String, Long> getCameraStats() {
        Map<String, Long> stats = new HashMap<>();
        stats.put("total", getTotalCameras());
        stats.put("active", getActiveCameras());
        stats.put("inactive", getInactiveCameras());
        stats.put("maintenance", cameraRepository.countByStatus(CameraStatus.MAINTENANCE));
        return stats;
    }
    
    @Override
    @Transactional(readOnly = true)
    public long getTotalCameras() {
        return cameraRepository.count();
    }
    
    @Override
    @Transactional(readOnly = true)
    public long getActiveCameras() {
        return cameraRepository.countByStatus(CameraStatus.ACTIVE);
    }
    
    @Override
    @Transactional(readOnly = true)
    public long getInactiveCameras() {
        return cameraRepository.countByStatus(CameraStatus.INACTIVE);
    }
}
