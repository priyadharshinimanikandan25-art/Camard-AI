package com.example.camard.AI.dto;

import com.example.camard.AI.enums.ReportType;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * DTO for Report entity
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReportDTO {

    /**
     * Report ID
     */
    private Long id;

    /**
     * Report name/title
     */
    @NotBlank(message = "Report name is required")
    @Size(max = 200, message = "Report name must not exceed 200 characters")
    private String reportName;

    /**
     * Report type
     */
    @NotNull(message = "Report type is required")
    private ReportType reportType;

    /**
     * Report description
     */
    private String description;

    /**
     * Generated date
     */
    private LocalDate generatedDate;

    /**
     * Start date for range-based reports
     */
    private LocalDate startDate;

    /**
     * End date for range-based reports
     */
    private LocalDate endDate;

    /**
     * File path to report document
     */
    @Size(max = 500, message = "File path must not exceed 500 characters")
    private String filePath;

    /**
     * Report summary
     */
    @Size(max = 5000, message = "Summary must not exceed 5000 characters")
    private String summary;

    /**
     * User who generated the report
     */
    private String generatedBy;

    /**
     * Created timestamp
     */
    private LocalDateTime createdAt;
}
