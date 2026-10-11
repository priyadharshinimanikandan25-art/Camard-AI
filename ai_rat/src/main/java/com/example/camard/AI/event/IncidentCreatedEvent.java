package com.example.camard.AI.event;

import com.example.camard.AI.enums.RiskLevel;
import org.springframework.context.ApplicationEvent;

import java.time.LocalDateTime;

/**
 * Event published when a new incident is created
 */
public class IncidentCreatedEvent extends ApplicationEvent {
    
    private final Long incidentId;
    private final Long cameraId;
    private final Long organizationId;
    private final RiskLevel riskLevel;
    private final String detectedObject;
    private final LocalDateTime timestamp;
    
    public IncidentCreatedEvent(Object source, Long incidentId, Long cameraId, Long organizationId, 
                                 RiskLevel riskLevel, String detectedObject, LocalDateTime timestamp) {
        super(source);
        this.incidentId = incidentId;
        this.cameraId = cameraId;
        this.organizationId = organizationId;
        this.riskLevel = riskLevel;
        this.detectedObject = detectedObject;
        this.timestamp = timestamp;
    }
    
    public Long getIncidentId() {
        return incidentId;
    }
    
    public Long getCameraId() {
        return cameraId;
    }
    
    public Long getOrganizationId() {
        return organizationId;
    }
    
    public RiskLevel getRiskLevel() {
        return riskLevel;
    }
    
    public String getDetectedObject() {
        return detectedObject;
    }
    
    public LocalDateTime getIncidentTimestamp() {
        return timestamp;
    }
}
