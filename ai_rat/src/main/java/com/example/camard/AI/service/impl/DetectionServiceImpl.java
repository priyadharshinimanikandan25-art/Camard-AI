package com.example.camard.AI.service.impl;

import com.example.camard.AI.dto.DetectionRequest;
import com.example.camard.AI.dto.DetectionResponse;
import com.example.camard.AI.entity.Camera;
import com.example.camard.AI.entity.Incident;
import com.example.camard.AI.enums.CameraStatus;
import com.example.camard.AI.enums.IncidentStatus;
import com.example.camard.AI.enums.IncidentType;
import com.example.camard.AI.enums.RiskLevel;
import com.example.camard.AI.event.CameraStatusChangedEvent;
import com.example.camard.AI.event.IncidentCreatedEvent;
import com.example.camard.AI.repository.CameraRepository;
import com.example.camard.AI.repository.IncidentRepository;
import com.example.camard.AI.service.DetectionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class DetectionServiceImpl implements DetectionService {

    private final IncidentRepository incidentRepository;
    private final CameraRepository cameraRepository;
    private final ApplicationEventPublisher eventPublisher;

    private static final int DUPLICATE_DETECTION_WINDOW_MINUTES = 5;

    @Override
    public DetectionResponse processDetection(DetectionRequest request) throws RuntimeException {
        log.info("Processing crowd detection for camera: {}, crowd count: {}", 
                request.getCameraId(), request.getCrowdCount());

        // Step a: Fetch camera by ID
        Camera camera = cameraRepository.findById(request.getCameraId())
                .orElseThrow(() -> new RuntimeException("Camera not found: " + request.getCameraId()));

        // Step b: Query for duplicate incidents (NEW or ACKNOWLEDGED within last 5 minutes)
        LocalDateTime fiveMinutesAgo = LocalDateTime.now().minusMinutes(DUPLICATE_DETECTION_WINDOW_MINUTES);
        List<IncidentStatus> duplicateStatuses = Arrays.asList(IncidentStatus.NEW, IncidentStatus.ACKNOWLEDGED);
        List<Incident> recentIncidents = incidentRepository.findByCamera_IdAndStatusInAndDetectedAtAfter(
                request.getCameraId(),
                duplicateStatuses,
                fiveMinutesAgo
        );

        Incident incident;
        boolean isNewIncident;

        // Step c/d: Update existing or create new
        if (!recentIncidents.isEmpty()) {
            // Update first result
            incident = recentIncidents.get(0);
            log.info("Found existing incident {}, updating with new detection", incident.getId());
            incident.setCrowdCount(request.getCrowdCount());
            incident.setCrowdConfidence(request.getConfidence());
            incident.setDetectionMetadata(request.getMetadata());
            incident.setTriggeredBy("CROWD_DETECTION");
            incident.setUpdatedAt(LocalDateTime.now());
            incidentRepository.save(incident);
            isNewIncident = false;
        } else {
            // Create new incident
            log.info("Creating new incident for crowd detection");
            RiskLevel riskLevel = mapSeverityToRiskLevel(request.getSeverity());
            incident = Incident.builder()
                    .camera(camera)
                    .organization(camera.getOrganization())
                    .incidentType(IncidentType.CROWDING)
                    .severity(mapSeverityToSeverity(request.getSeverity()))
                    .riskLevel(riskLevel)
                    .crowdCount(request.getCrowdCount())
                    .crowdConfidence(request.getConfidence())
                    .detectionMetadata(request.getMetadata())
                    .triggeredBy("CROWD_DETECTION")
                    .detectedAt(request.getDetectedAt() != null ? request.getDetectedAt() : LocalDateTime.now())
                    .status(IncidentStatus.NEW)
                    .description(String.format("Crowd detected: %d people, confidence: %.2f%%", 
                            request.getCrowdCount(), request.getConfidence()))
                    .build();
            incident = incidentRepository.save(incident);
            isNewIncident = true;
        }

        // Step e: Update camera status to ONLINE if not already
        CameraStatus previousStatus = camera.getStatus();
        boolean statusChanged = false;
        if (camera.getStatus() != CameraStatus.ONLINE) {
            camera.setStatus(CameraStatus.ONLINE);
            cameraRepository.save(camera);
            statusChanged = true;
            log.info("Updated camera {} status from {} to ONLINE", camera.getId(), previousStatus);
        }

        // Step f: Publish IncidentCreatedEvent
        eventPublisher.publishEvent(new IncidentCreatedEvent(
                this,
                incident.getId(),
                incident.getCamera().getId(),
                incident.getOrganization().getId(),
                incident.getRiskLevel(),
                "CROWDING",
                incident.getDetectedAt()
        ));

        // Step g: Publish CameraStatusChangedEvent if status changed
        if (statusChanged) {
            eventPublisher.publishEvent(new CameraStatusChangedEvent(
                    this,
                    camera.getId(),
                    camera.getOrganization().getId(),
                    CameraStatus.ONLINE,
                    previousStatus
            ));
        }

        // Step h: Return response
        String message = String.format("Incident %s", isNewIncident ? "created" : "updated");
        return DetectionResponse.builder()
                .success(true)
                .incidentId(incident.getId())
                .message(message)
                .build();
    }

    /**
     * Map severity string (LOW/MEDIUM/HIGH) to RiskLevel enum
     */
    private RiskLevel mapSeverityToRiskLevel(String severity) {
        return switch (severity.toUpperCase()) {
            case "LOW" -> RiskLevel.LOW;
            case "MEDIUM" -> RiskLevel.MEDIUM;
            case "HIGH" -> RiskLevel.CRITICAL;
            default -> RiskLevel.MEDIUM;
        };
    }

    /**
     * Map severity string to Severity enum
     */
    private com.example.camard.AI.enums.Severity mapSeverityToSeverity(String severity) {
        return switch (severity.toUpperCase()) {
            case "LOW" -> com.example.camard.AI.enums.Severity.LOW;
            case "MEDIUM" -> com.example.camard.AI.enums.Severity.MEDIUM;
            case "HIGH" -> com.example.camard.AI.enums.Severity.HIGH;
            default -> com.example.camard.AI.enums.Severity.MEDIUM;
        };
    }
}
