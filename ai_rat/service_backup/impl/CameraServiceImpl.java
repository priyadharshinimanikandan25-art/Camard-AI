package com.example.camard.AI.service.impl;

import com.example.camard.AI.dto.CameraDTO;
import com.example.camard.AI.entity.Camera;
import com.example.camard.AI.entity.CameraLocation;
import com.example.camard.AI.enums.CameraStatus;
import com.example.camard.AI.exception.CameraNotFoundException;
import com.example.camard.AI.exception.DuplicateCameraNameException;
import com.example.camard.AI.exception.ResourceNotFoundException;
import com.example.camard.AI.mapper.CameraMapper;
import com.example.camard.AI.repository.CameraLocationRepository;
import com.example.camard.AI.repository.CameraRepository;
import com.example.camard.AI.service.CameraService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Implementation of CameraService
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class CameraServiceImpl implements CameraService {

    private final CameraRepository cameraRepository;
    private final CameraLocationRepository locationRepository;
    private final CameraMapper cameraMapper;

    @Override
    @Transactional
    public CameraDTO registerCamera(CameraDTO cameraDTO) {
        log.info("Registering new camera: {}", cameraDTO.getCameraName());

        // Check if camera name already exists
        if (cameraRepository.existsByCameraName(cameraDTO.getCameraName())) {
            throw new DuplicateCameraNameException(cameraDTO.getCameraName());
        }

        // Get location
        CameraLocation location = locationRepository.findById(cameraDTO.getLocationId())
                .orElseThrow(() -> new ResourceNotFoundException("Location", "id", cameraDTO.getLocationId()));

        // Create camera entity
        Camera camera = cameraMapper.toEntity(cameraDTO, location);
        camera = cameraRepository.save(camera);

        log.info("Camera registered successfully: {}", camera.getCameraName());
        return cameraMapper.toDTO(camera);
    }

    @Override
    public List<CameraDTO> getAllCameras() {
        log.info("Fetching all cameras");
        return cameraRepository.findAll().stream()
                .map(cameraMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public CameraDTO getCameraById(Long cameraId) {
        log.info("Fetching camera by ID: {}", cameraId);
        Camera camera = cameraRepository.findById(cameraId)
                .orElseThrow(() -> new CameraNotFoundException(cameraId));
        return cameraMapper.toDTO(camera);
    }

    @Override
    @Transactional
    public CameraDTO updateCamera(Long cameraId, CameraDTO cameraDTO) {
        log.info("Updating camera with ID: {}", cameraId);

        Camera camera = cameraRepository.findById(cameraId)
                .orElseThrow(() -> new CameraNotFoundException(cameraId));

        // Check if new name conflicts with existing camera
        if (cameraDTO.getCameraName() != null && 
            !camera.getCameraName().equals(cameraDTO.getCameraName()) &&
            cameraRepository.existsByCameraName(cameraDTO.getCameraName())) {
            throw new DuplicateCameraNameException(cameraDTO.getCameraName());
        }

        // Get location if changed
        CameraLocation location = null;
        if (cameraDTO.getLocationId() != null && !camera.getLocation().getId().equals(cameraDTO.getLocationId())) {
            location = locationRepository.findById(cameraDTO.getLocationId())
                    .orElseThrow(() -> new ResourceNotFoundException("Location", "id", cameraDTO.getLocationId()));
        }

        cameraMapper.updateEntityFromDTO(camera, cameraDTO, location);
        camera = cameraRepository.save(camera);

        log.info("Camera updated successfully: {}", camera.getCameraName());
        return cameraMapper.toDTO(camera);
    }

    @Override
    @Transactional
    public void deleteCamera(Long cameraId) {
        log.info("Deleting camera with ID: {}", cameraId);
        Camera camera = cameraRepository.findById(cameraId)
                .orElseThrow(() -> new CameraNotFoundException(cameraId));
        cameraRepository.delete(camera);
        log.info("Camera deleted successfully: {}", camera.getCameraName());
    }

    @Override
    public List<CameraDTO> getCamerasByStatus(CameraStatus status) {
        log.info("Fetching cameras by status: {}", status);
        return cameraRepository.findByStatus(status).stream()
                .map(cameraMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<CameraDTO> getCamerasByBuilding(String building) {
        log.info("Fetching cameras by building: {}", building);
        return cameraRepository.findByBuilding(building).stream()
                .map(cameraMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<CameraDTO> getCamerasByDepartment(String department) {
        log.info("Fetching cameras by department: {}", department);
        return cameraRepository.findByDepartment(department).stream()
                .map(cameraMapper::toDTO)
                .collect(Collectors.toList());
    }
}