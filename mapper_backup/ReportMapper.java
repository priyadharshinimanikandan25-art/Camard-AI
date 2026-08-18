package com.example.camard.AI.mapper;

import com.example.camard.AI.dto.ReportDTO;
import com.example.camard.AI.entity.Report;
import com.example.camard.AI.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

/**
 * Mapper class for Report entity and DTOs
 */
@Component
@RequiredArgsConstructor
public class ReportMapper {

    private final UserMapper userMapper;

    /**
     * Convert Report entity to DTO
     *
     * @param report the report entity
     * @return ReportDTO
     */
    public ReportDTO toDTO(Report report) {
        if (report == null) {
            return null;
        }

        ReportDTO dto = ReportDTO.builder()
                .id(report.getId())
                .reportName(report.getReportName())
                .reportType(report.getReportType())
                .generatedDate(report.getGeneratedDate())
                .startDate(report.getStartDate())
                .endDate(report.getEndDate())
                .filePath(report.getFilePath())
                .summary(report.getSummary())
                .createdAt(report.getCreatedAt())
                .build();

        // Set user details
        if (report.getGeneratedBy() != null) {
            dto.setGeneratedById(report.getGeneratedBy().getId());
            dto.setGeneratedBy(userMapper.toDTO(report.getGeneratedBy()));
        }

        return dto;
    }

    /**
     * Convert ReportDTO to entity
     *
     * @param dto the report DTO
     * @param generatedBy the user who generated the report
     * @return Report entity
     */
    public Report toEntity(ReportDTO dto, User generatedBy) {
        if (dto == null) {
            return null;
        }

        return Report.builder()
                .id(dto.getId())
                .reportName(dto.getReportName())
                .reportType(dto.getReportType())
                .generatedDate(dto.getGeneratedDate())
                .startDate(dto.getStartDate())
                .endDate(dto.getEndDate())
                .filePath(dto.getFilePath())
                .summary(dto.getSummary())
                .generatedBy(generatedBy)
                .build();
    }
}