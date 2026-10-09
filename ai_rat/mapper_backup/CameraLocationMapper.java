package com.example.camard.AI.mapper;

import com.example.camard.AI.dto.CameraLocationDTO;
import com.example.camard.AI.entity.CameraLocation;
import org.springframework.stereotype.Component;

/**
 * Mapper class for CameraLocation entity and DTOs
 */
@Component
public class CameraLocationMapper {

    /**
     * Convert CameraLocation entity to DTO
     *
     * @param location the camera location entity
     * @return CameraLocationDTO
     */
    public CameraLocationDTO toDTO(CameraLocation location) {
        if (location == null) {
            return null;
        }

        return CameraLocationDTO.builder()
                .id(location.getId())
                .building(location.getBuilding())
                .floor(location.getFloor())
                .room(location.getRoom())
                .department(location.getDepartment())
                .latitude(location.getLatitude())
                .longitude(location.getLongitude())
                .build();
    }

    /**
     * Convert CameraLocationDTO to entity
     *
     * @param dto the camera location DTO
     * @return CameraLocation entity
     */
    public CameraLocation toEntity(CameraLocationDTO dto) {
        if (dto == null) {
            return null;
        }

        return CameraLocation.builder()
                .id(dto.getId())
                .building(dto.getBuilding())
                .floor(dto.getFloor())
                .room(dto.getRoom())
                .department(dto.getDepartment())
                .latitude(dto.getLatitude())
                .longitude(dto.getLongitude())
                .build();
    }

    /**
     * Update CameraLocation entity from DTO
     *
     * @param location the existing location entity
     * @param dto the DTO with updated data
     */
    public void updateEntityFromDTO(CameraLocation location, CameraLocationDTO dto) {
        if (location == null || dto == null) {
            return;
        }

        if (dto.getBuilding() != null) {
            location.setBuilding(dto.getBuilding());
        }
        if (dto.getFloor() != null) {
            location.setFloor(dto.getFloor());
        }
        if (dto.getRoom() != null) {
            location.setRoom(dto.getRoom());
        }
        if (dto.getDepartment() != null) {
            location.setDepartment(dto.getDepartment());
        }
        if (dto.getLatitude() != null) {
            location.setLatitude(dto.getLatitude());
        }
        if (dto.getLongitude() != null) {
            location.setLongitude(dto.getLongitude());
        }
    }
}
