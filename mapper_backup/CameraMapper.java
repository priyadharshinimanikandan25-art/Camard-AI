package com.example.camard.AI.mapper;

import com.example.camard.AI.dto.CameraDTO;
import com.example.camard.AI.entity.Camera;
import com.example.camard.AI.entity.CameraLocation;
import com.example.camard.AI.enums.CameraStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

/**
 * Mapper class for Camera entity and DTOs
 */
@Component
@RequiredArgsConstructor
public class CameraMapper {

    private final CameraLocationMapper locationMapper;

    /**
     * Convert Camera entity to DTO
     *
     * @param camera the camera entity
     * @return CameraDTO
     */
    public CameraDTO toDTO(Camera camera) {
        if (camera == null) {
            return null;
        }

        CameraDTO dto = CameraDTO.builder()
                .id(camera.getId())
                .cameraName(camera.getCameraName())
                .cameraType(camera.getCameraType())
                .cameraUrl(camera.getCameraUrl())
                .deviceIndex(camera.getDeviceIndex())
                .organizationName(camera.getOrganizationName())
                .status(camera.getStatus())
                .createdAt(camera.getCreatedAt())
                .build();

        // Set location details
        if (camera.getLocation() != null) {
            dto.setLocationId(camera.getLocation().getId());
            dto.setLocation(locationMapper.toDTO(camera.getLocation()));
        }

        return dto;
    }

    /**
     * Convert CameraDTO to entity
     *
     * @param dto the camera DTO
     * @param location the camera location entity
     * @return Camera entity
     */
    public Camera toEntity(CameraDTO dto, CameraLocation location) {
        if (dto == null) {
            return null;
        }

        return Camera.builder()
                .id(dto.getId())
                .cameraName(dto.getCameraName())
                .cameraType(dto.getCameraType())
                .cameraUrl(dto.getCameraUrl())
                .deviceIndex(dto.getDeviceIndex())
                .organizationName(dto.getOrganizationName())
                .location(location)
                .status(dto.getStatus() != null ? dto.getStatus() : CameraStatus.ACTIVE)
                .build();
    }

    /**
     * Update Camera entity from DTO
     *
     * @param camera the existing camera entity
     * @param dto the DTO with updated data
     * @param location the updated location (if changed)
     */
    public void updateEntityFromDTO(Camera camera, CameraDTO dto, CameraLocation location) {
        if (camera == null || dto == null) {
            return;
        }

        if (dto.getCameraName() != null) {
            camera.setCameraName(dto.getCameraName());
        }
        if (dto.getCameraType() != null) {
            camera.setCameraType(dto.getCameraType());
        }
        if (dto.getCameraUrl() != null) {
            camera.setCameraUrl(dto.getCameraUrl());
        }
        if (dto.getDeviceIndex() != null) {
            camera.setDeviceIndex(dto.getDeviceIndex());
        }
        if (dto.getOrganizationName() != null) {
            camera.setOrganizationName(dto.getOrganizationName());
        }
        if (location != null) {
            camera.setLocation(location);
        }
        if (dto.getStatus() != null) {
            camera.setStatus(dto.getStatus());
        }
    }
}
