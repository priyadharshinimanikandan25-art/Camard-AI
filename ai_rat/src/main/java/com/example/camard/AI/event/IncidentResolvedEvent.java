package com.example.camard.AI.event;

import org.springframework.context.ApplicationEvent;

/**
 * Event published when an incident is resolved
 */
public class IncidentResolvedEvent extends ApplicationEvent {
    
    private final Long incidentId;
    private final Long organizationId;
    private final String resolvedBy;
    
    public IncidentResolvedEvent(Object source, Long incidentId, Long organizationId, String resolvedBy) {
        super(source);
        this.incidentId = incidentId;
        this.organizationId = organizationId;
        this.resolvedBy = resolvedBy;
    }
    
    public Long getIncidentId() {
        return incidentId;
    }
    
    public Long getOrganizationId() {
        return organizationId;
    }
    
    public String getResolvedBy() {
        return resolvedBy;
    }
}
