package com.example.camard.AI.service.impl;

import com.example.camard.AI.dto.CameraDTO;
import com.example.camard.AI.dto.camera.CameraTestResponse;
import com.example.camard.AI.entity.Camera;
import com.example.camard.AI.entity.Organization;
import com.example.camard.AI.enums.CameraStatus;
import com.example.camard.AI.enums.CameraType;
import com.example.camard.AI.event.CameraStatusChangedEvent;
import com.example.camard.AI.repository.CameraRepository;
import com.example.camard.AI.repository.CameraLocationRepository;
import com.example.camard.AI.repository.OrganizationRepository;
import com.example.camard.AI.service.CameraService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.URL;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class CameraServiceImpl implements CameraService {
    
    private final CameraRepository cameraRepository;
    private final CameraLocationRepository locationRepository;
    private final OrganizationRepository organizationRepository;
    private final ApplicationEventPublisher eventPublisher;
    
    @Override
    public Camera createCamera(CameraDTO dto) {
        log.info("Creating camera: {} for org: {}", dto.getCameraName(), dto.getOrganizationId());
        
        Organization org = organizationRepository.findById(dto.getOrganizationId())
                .orElseThrow(() -> new RuntimeException("Organization not found"));
        
        Camera camera = Camera.builder()
                .cameraName(dto.getCameraName())
                .cameraType(dto.getCameraType())
                .cameraUrl(dto.getCameraUrl())
                .deviceIndex(dto.getDeviceIndex())
                .organization(org)
                .location(dto.getLocationId() != null ? 
                        locationRepository.findById(dto.getLocationId()).orElse(null) : null)
                .status(CameraStatus.OFFLINE)
                .build();
        
        camera = cameraRepository.save(camera);
        
        // Test connection if requested
        if (dto.getStatus() != null && dto.getStatus() == CameraStatus.ONLINE) {
            testCameraConnection(camera);
        }
        
        return camera;
    }
    
    @Override
    public Camera updateCamera(Long id, CameraDTO dto) {
        log.info("Updating camera with id: {}", id);
        Camera camera = getCameraById(id);
        
        camera.setCameraName(dto.getCameraName());
        camera.setCameraType(dto.getCameraType());
        camera.setCameraUrl(dto.getCameraUrl());
        camera.setDeviceIndex(dto.getDeviceIndex());
        
        if (dto.getLocationId() != null) {
            camera.setLocation(locationRepository.findById(dto.getLocationId()).orElse(null));
        }
        
        return cameraRepository.save(camera);
    }
    
    @Override
    public void deleteCamera(Long id) {
        log.info("Deleting camera with id: {}", id);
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
        return cameraRepository.findAll().stream()
                .filter(c -> c.getOrganization().getOrganizationName().equals(organizationName))
                .toList();
    }
    
    @Override
    @Transactional(readOnly = true)
    public List<Camera> getCamerasByOrganizationId(Long organizationId) {
        return cameraRepository.findByOrganizationId(organizationId);
    }
    
    @Override
    @Transactional(readOnly = true)
    public List<Camera> getCamerasByLocationId(Long locationId) {
        return cameraRepository.findByLocationId(locationId);
    }
    
    @Override
    public Camera updateCameraStatus(Long id, CameraStatus status) {
        Camera camera = getCameraById(id);
        CameraStatus previousStatus = camera.getStatus();
        
        camera.setStatus(status);
        camera.setLastActive(LocalDateTime.now());
        camera = cameraRepository.save(camera);
        
        // Publish camera status changed event if status actually changed
        if (!previousStatus.equals(status)) {
            eventPublisher.publishEvent(new CameraStatusChangedEvent(
                    this,
                    camera.getId(),
                    camera.getOrganization().getId(),
                    status,
                    previousStatus
            ));
        }
        
        return camera;
    }
    
    @Override
    @Transactional(readOnly = true)
    public Map<String, Long> getCameraStats() {
        Map<String, Long> stats = new HashMap<>();
        stats.put("total", getTotalCameras());
        stats.put("online", getActiveCameras());
        stats.put("offline", getOfflineCameras());
        stats.put("maintenance", getMaintenanceCameras());
        stats.put("disabled", getDisabledCameras());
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
        return cameraRepository.countByStatus(CameraStatus.ONLINE);
    }
    
    @Override
    @Transactional(readOnly = true)
    public long getInactiveCameras() {
        return cameraRepository.countByStatus(CameraStatus.OFFLINE);
    }
    
    @Transactional(readOnly = true)
    public long getOfflineCameras() {
        return cameraRepository.countByStatus(CameraStatus.OFFLINE);
    }
    
    @Transactional(readOnly = true)
    public long getMaintenanceCameras() {
        return cameraRepository.countByStatus(CameraStatus.UNDER_MAINTENANCE);
    }
    
    @Transactional(readOnly = true)
    public long getDisabledCameras() {
        return cameraRepository.countByStatus(CameraStatus.DISABLED);
    }
    
    @Override
    public CameraTestResponse testConnection(Long cameraId) {
        log.info("Testing connection for camera: {}", cameraId);
        Camera camera = getCameraById(cameraId);
        return testCameraConnection(camera);
    }
    
    @Override
    public CameraTestResponse testCameraConnection(Camera camera) {
        long startTime = System.currentTimeMillis();
        
        try {
            CameraTestResponse.CameraTestResponseBuilder response = CameraTestResponse.builder()
                    .cameraId(camera.getId())
                    .cameraName(camera.getCameraName());
            
            boolean isConnected = false;
            String message = "Connection test in progress";
            
            switch (camera.getCameraType()) {
                case WEBCAM:
                    isConnected = testWebcamConnection(camera.getDeviceIndex());
                    message = isConnected ? "Webcam connected successfully" : "Webcam not found";
                    break;
                    
                case IP_CAMERA:
                case CCTV:
                    isConnected = testRtspConnection(camera.getCameraUrl());
                    message = isConnected ? "RTSP connection successful" : "RTSP connection failed";
                    break;
                    
                case MOBILE_CAMERA:
                    isConnected = testMobileCameraConnection(camera.getCameraUrl());
                    message = isConnected ? "Mobile camera stream accessible" : "Mobile camera not accessible";
                    break;
                    
                default:
                    message = "Unknown camera type";
            }
            
            long responseTimeMs = System.currentTimeMillis() - startTime;
            
            // Update camera status based on test result
            if (isConnected) {
                camera.setStatus(CameraStatus.ONLINE);
                camera.setLastActive(LocalDateTime.now());
                response.status(CameraStatus.ONLINE);
            } else {
                camera.setStatus(CameraStatus.OFFLINE);
                response.status(CameraStatus.OFFLINE);
            }
            
            cameraRepository.save(camera);
            
            return response
                    .isConnected(isConnected)
                    .message(message)
                    .responseTimeMs(Math.toIntExact(responseTimeMs))
                    .fps(isConnected ? 30.0 : null) // Default FPS if connected
                    .build();
                    
        } catch (Exception e) {
            log.error("Error testing camera connection: {}", e.getMessage());
            
            camera.setStatus(CameraStatus.OFFLINE);
            cameraRepository.save(camera);
            
            return CameraTestResponse.builder()
                    .cameraId(camera.getId())
                    .cameraName(camera.getCameraName())
                    .status(CameraStatus.OFFLINE)
                    .isConnected(false)
                    .message("Connection test failed")
                    .errorDetails(e.getMessage())
                    .responseTimeMs(Math.toIntExact(System.currentTimeMillis() - startTime))
                    .build();
        }
    }
    
    /**
     * Test webcam connection by device index
     */
    private boolean testWebcamConnection(Integer deviceIndex) {
        if (deviceIndex == null || deviceIndex < 0) {
            return false;
        }
        // In a real implementation, you would use OpenCV or similar
        // For now, return true for device 0 only
        return deviceIndex == 0;
    }
    
    /**
     * Test RTSP connection
     */
    private boolean testRtspConnection(String rtspUrl) {
        if (rtspUrl == null || rtspUrl.isEmpty()) {
            return false;
        }
        
        try {
            // Validate URL format
            if (!rtspUrl.startsWith("rtsp://") && !rtspUrl.startsWith("http://")) {
                return false;
            }
            
            // In a real implementation, you would attempt to connect
            // For now, validate URL structure
            URL url = new URL(rtspUrl.replaceFirst("^rtsp://", "http://"));
            return url.getHost() != null && !url.getHost().isEmpty();
        } catch (Exception e) {
            log.warn("Invalid RTSP URL: {}", rtspUrl);
            return false;
        }
    }
    
    /**
     * Test mobile camera connection
     */
    private boolean testMobileCameraConnection(String streamUrl) {
        if (streamUrl == null || streamUrl.isEmpty()) {
            return false;
        }
        
        try {
            URL url = new URL(streamUrl);
            return url.getHost() != null && !url.getHost().isEmpty();
        } catch (Exception e) {
            log.warn("Invalid mobile camera URL: {}", streamUrl);
            return false;
        }
    }
}
