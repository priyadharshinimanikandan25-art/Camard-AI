package com.example.camard.AI.mapper;

import com.example.camard.AI.dto.AnalyticsDTO;
import com.example.camard.AI.entity.Analytics;
import org.springframework.stereotype.Component;

/**
 * Mapper class for Analytics entity and DTOs
 */
@Component
public class AnalyticsMapper {

    /**
     * Convert Analytics entity to DTO
     *
     * @param analytics the analytics entity
     * @return AnalyticsDTO
     */
    public AnalyticsDTO toDTO(Analytics analytics) {
        if (analytics == null) {
            return null;
        }

        return AnalyticsDTO.builder()
                .id(analytics.getId())
                .totalIncidents(analytics.getTotalIncidents())
                .highRiskIncidents(analytics.getHighRiskIncidents())
                .mediumRiskIncidents(analytics.getMediumRiskIncidents())
                .lowRiskIncidents(analytics.getLowRiskIncidents())
                .criticalRiskIncidents(analytics.getCriticalRiskIncidents())
                .cameraUtilization(analytics.getCameraUtilization())
                .activeCameras(analytics.getActiveCameras())
                .inactiveCameras(analytics.getInactiveCameras())
                .averageResponseTime(analytics.getAverageResponseTime())
                .generatedDate(analytics.getGeneratedDate())
                .createdAt(analytics.getCreatedAt())
                .build();
    }

    /**
     * Convert AnalyticsDTO to entity
     *
     * @param dto the analytics DTO
     * @return Analytics entity
     */
    public Analytics toEntity(AnalyticsDTO dto) {
        if (dto == null) {
            return null;
        }

        return Analytics.builder()
                .id(dto.getId())
                .totalIncidents(dto.getTotalIncidents())
                .highRiskIncidents(dto.getHighRiskIncidents())
                .mediumRiskIncidents(dto.getMediumRiskIncidents())
                .lowRiskIncidents(dto.getLowRiskIncidents())
                .criticalRiskIncidents(dto.getCriticalRiskIncidents())
                .cameraUtilization(dto.getCameraUtilization())
                .activeCameras(dto.getActiveCameras())
                .inactiveCameras(dto.getInactiveCameras())
                .averageResponseTime(dto.getAverageResponseTime())
                .generatedDate(dto.getGeneratedDate())
                .build();
    }
}