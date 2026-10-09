package com.example.camard.AI.entity;

import com.example.camard.AI.enums.ReportType;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Entity representing a generated report in the system
 */
@Entity
@Table(name = "reports")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Report {

    /**
     * Unique identifier for the report
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Name/title of the report
     */
    @Column(nullable = false, length = 200)
    private String reportName;

    /**
     * Type of report (DAILY, WEEKLY, MONTHLY, CUSTOM, etc.)
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private ReportType reportType;

    /**
     * Date for which the report was generated
     */
    @Column(nullable = false)
    private LocalDate generatedDate;

    /**
     * Start date of the report period (for range-based reports)
     */
    private LocalDate startDate;

    /**
     * End date of the report period (for range-based reports)
     */
    private LocalDate endDate;

    /**
     * File path to the generated report document
     */
    @Column(length = 500)
    private String filePath;

    /**
     * Report summary or key findings
     */
    @Column(columnDefinition = "TEXT")
    private String summary;

    /**
     * Timestamp when the report was created
     */
    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    /**
     * User who generated the report
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "generated_by", nullable = false)
    private User generatedBy;
}
