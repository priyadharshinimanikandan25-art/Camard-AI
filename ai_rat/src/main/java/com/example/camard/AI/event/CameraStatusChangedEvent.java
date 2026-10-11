package com.example.camard.AI.event;

import com.example.camard.AI.enums.CameraStatus;
import org.springframework.context.ApplicationEvent;

/**
 * Event published when a camera's status changes
 */
public class CameraStatusChangedEvent extends ApplicationEvent {
    
    private final Long cameraId;
    private final Long organizationId;
    private final CameraStatus newStatus;
    private final CameraStatus previousStatus;
    
    public CameraStatusChangedEvent(Object source, Long cameraId, Long organizationId, 
                                   CameraStatus newStatus, CameraStatus previousStatus) {
        super(source);
        this.cameraId = cameraId;
        this.organizationId = organizationId;
        this.newStatus = newStatus;
        this.previousStatus = previousStatus;
    }
    
    public Long getCameraId() {
        return cameraId;
    }
    
    public Long getOrganizationId() {
        return organizationId;
    }
    
    public CameraStatus getNewStatus() {
        return newStatus;
    }
    
    public CameraStatus getPreviousStatus() {
        return previousStatus;
    }
}
