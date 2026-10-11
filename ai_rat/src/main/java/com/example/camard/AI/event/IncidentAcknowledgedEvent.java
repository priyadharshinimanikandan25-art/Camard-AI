package com.example.camard.AI.event;

import org.springframework.context.ApplicationEvent;

/**
 * Event published when an incident is acknowledged
 */
public class IncidentAcknowledgedEvent extends ApplicationEvent {
    
    private final Long incidentId;
    private final Long organizationId;
    private final String acknowledgedBy;
    
    public IncidentAcknowledgedEvent(Object source, Long incidentId, Long organizationId, String acknowledgedBy) {
        super(source);
        this.incidentId = incidentId;
        this.organizationId = organizationId;
        this.acknowledgedBy = acknowledgedBy;
    }
    
    public Long getIncidentId() {
        return incidentId;
    }
    
    public Long getOrganizationId() {
        return organizationId;
    }
    
    public String getAcknowledgedBy() {
        return acknowledgedBy;
    }
}
