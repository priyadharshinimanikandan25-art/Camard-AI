package com.example.camard.AI.mapper;

import com.example.camard.AI.dto.IncidentDTO;
import com.example.camard.AI.entity.Camera;
import com.example.camard.AI.entity.Incident;
import com.example.camard.AI.enums.IncidentStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

/**
 * Mapper class for Incident entity and DTOs
 */
@Component
@RequiredArgsConstructor
public class IncidentMapper {

    private final CameraMapper cameraMapper;

    /**
     * Convert Incident entity to DTO
     *
     * @param incident the incident entity
     * @return IncidentDTO
     */
    public IncidentDTO toDTO(Incident incident) {
        if (incident == null) {
            return null;
        }

        IncidentDTO dto = IncidentDTO.builder()
                .id(incident.getId())
                .incidentType(incident.getIncidentType())
                .detectedObject(incident.getDetectedObject())
                .riskScore(incident.getRiskScore())
                .riskLevel(incident.getRiskLevel())
                .description(incident.getDescription())
                .incidentTime(incident.getIncidentTime())
                .imagePath(incident.getImagePath())
                .videoPath(incident.getVideoPath())
                .status(incident.getStatus())
                .createdAt(incident.getCreatedAt())
                .build();

        // Set camera details
        if (incident.getCamera() != null) {
            dto.setCameraId(incident.getCamera().getId());
            dto.setCamera(cameraMapper.toDTO(incident.getCamera()));
        }

        return dto;
    }

    /**
     * Convert IncidentDTO to entity
     *
     * @param dto the incident DTO
     * @param camera the camera entity
     * @return Incident entity
     */
    public Incident toEntity(IncidentDTO dto, Camera camera) {
        if (dto == null) {
            return null;
        }

        return Incident.builder()
                .id(dto.getId())
                .camera(camera)
                .incidentType(dto.getIncidentType())
                .detectedObject(dto.getDetectedObject())
                .riskScore(dto.getRiskScore())
                .riskLevel(dto.getRiskLevel())
                .description(dto.getDescription())
                .incidentTime(dto.getIncidentTime())
                .imagePath(dto.getImagePath())
                .videoPath(dto.getVideoPath())
                .status(dto.getStatus() != null ? dto.getStatus() : IncidentStatus.DETECTED)
                .build();
    }

    /**
     * Update Incident entity from DTO
     *
     * @param incident the existing incident entity
     * @param dto the DTO with updated data
     */
    public void updateEntityFromDTO(Incident incident, IncidentDTO dto) {
        if (incident == null || dto == null) {
            return;
        }

        if (dto.getIncidentType() != null) {
            incident.setIncidentType(dto.getIncidentType());
        }
        if (dto.getDetectedObject() != null) {
            incident.setDetectedObject(dto.getDetectedObject());
        }
        if (dto.getRiskScore() != null) {
            incident.setRiskScore(dto.getRiskScore());
        }
        if (dto.getRiskLevel() != null) {
            incident.setRiskLevel(dto.getRiskLevel());
        }
        if (dto.getDescription() != null) {
            incident.setDescription(dto.getDescription());
        }
        if (dto.getImagePath() != null) {
            incident.setImagePath(dto.getImagePath());
        }
        if (dto.getVideoPath() != null) {
            incident.setVideoPath(dto.getVideoPath());
        }
        if (dto.getStatus() != null) {
            incident.setStatus(dto.getStatus());
        }
    }
}