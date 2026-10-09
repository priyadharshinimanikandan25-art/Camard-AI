package com.example.camard.AI.service.impl;

import com.example.camard.AI.dto.IncidentDTO;
import com.example.camard.AI.entity.Camera;
import com.example.camard.AI.entity.Incident;
import com.example.camard.AI.enums.IncidentStatus;
import com.example.camard.AI.enums.RiskLevel;
import com.example.camard.AI.repository.CameraRepository;
import com.example.camard.AI.repository.IncidentRepository;
import com.example.camard.AI.service.IncidentService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Transactional
public class IncidentServiceImpl implements IncidentService {
    
    private final IncidentRepository incidentRepository;
    private final CameraRepository cameraRepository;
    
    @Override
    public Incident createIncident(IncidentDTO dto) {
        Camera camera = cameraRepository.findById(dto.getCameraId())
            .orElseThrow(() -> new RuntimeException("Camera not found with id: " + dto.getCameraId()));
        
        Incident incident = new Incident();
        incident.setCamera(camera);
        incident.setIncidentType(dto.getIncidentType());
        incident.setDescription(dto.getDescription());
        incident.setDetectedObject(dto.getDetectedObject());
        incident.setRiskLevel(dto.getRiskLevel());
        incident.setRiskScore(dto.getRiskScore());
        incident.setStatus(dto.getStatus() != null ? dto.getStatus() : IncidentStatus.PENDING);
        incident.setLocation(dto.getLocation());
        incident.setImageUrl(dto.getImageUrl());
        incident.setVideoUrl(dto.getVideoUrl());
        incident.setDetectedAt(dto.getDetectedAt() != null ? dto.getDetectedAt() : LocalDateTime.now());
        
        return incidentRepository.save(incident);
    }
    
    @Override
    public Incident updateIncident(Long id, IncidentDTO dto) {
        Incident incident = getIncidentById(id);
        
        if (dto.getCameraId() != null) {
            Camera camera = cameraRepository.findById(dto.getCameraId())
                .orElseThrow(() -> new RuntimeException("Camera not found with id: " + dto.getCameraId()));
            incident.setCamera(camera);
        }
        
        incident.setIncidentType(dto.getIncidentType());
        incident.setDescription(dto.getDescription());
        incident.setDetectedObject(dto.getDetectedObject());
        incident.setRiskLevel(dto.getRiskLevel());
        incident.setRiskScore(dto.getRiskScore());
        incident.setStatus(dto.getStatus());
        incident.setLocation(dto.getLocation());
        incident.setImageUrl(dto.getImageUrl());
        incident.setVideoUrl(dto.getVideoUrl());
        incident.setNotes(dto.getNotes());
        
        return incidentRepository.save(incident);
    }
    
    @Override
    public void deleteIncident(Long id) {
        if (!incidentRepository.existsById(id)) {
            throw new RuntimeException("Incident not found with id: " + id);
        }
        incidentRepository.deleteById(id);
    }
    
    @Override
    @Transactional(readOnly = true)
    public Incident getIncidentById(Long id) {
        return incidentRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Incident not found with id: " + id));
    }
    
    @Override
    @Transactional(readOnly = true)
    public List<Incident> getAllIncidents() {
        return incidentRepository.findAll();
    }
    
    @Override
    @Transactional(readOnly = true)
    public List<Incident> getIncidentsByStatus(IncidentStatus status) {
        return incidentRepository.findByStatus(status);
    }
    
    @Override
    @Transactional(readOnly = true)
    public List<Incident> getIncidentsByRiskLevel(RiskLevel riskLevel) {
        return incidentRepository.findByRiskLevel(riskLevel);
    }
    
    @Override
    @Transactional(readOnly = true)
    public List<Incident> getIncidentsByCameraId(Long cameraId) {
        return incidentRepository.findByCameraId(cameraId);
    }
    
    @Override
    @Transactional(readOnly = true)
    public List<Incident> getIncidentsByDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        return incidentRepository.findByDateRange(startDate, endDate);
    }
    
    @Override
    public Incident updateIncidentStatus(Long id, IncidentStatus status, String userName) {
        Incident incident = getIncidentById(id);
        incident.setStatus(status);
        
        if (status == IncidentStatus.ACKNOWLEDGED && incident.getAcknowledgedAt() == null) {
            incident.setAcknowledgedAt(LocalDateTime.now());
            incident.setAcknowledgedBy(userName);
        } else if (status == IncidentStatus.RESOLVED && incident.getResolvedAt() == null) {
            incident.setResolvedAt(LocalDateTime.now());
            incident.setResolvedBy(userName);
        }
        
        return incidentRepository.save(incident);
    }
    
    @Override
    public Incident acknowledgeIncident(Long id, String userName) {
        return updateIncidentStatus(id, IncidentStatus.ACKNOWLEDGED, userName);
    }
    
    @Override
    public Incident resolveIncident(Long id, String userName, String notes) {
        Incident incident = getIncidentById(id);
        incident.setStatus(IncidentStatus.RESOLVED);
        incident.setResolvedAt(LocalDateTime.now());
        incident.setResolvedBy(userName);
        if (notes != null && !notes.isEmpty()) {
            incident.setNotes(notes);
        }
        return incidentRepository.save(incident);
    }
    
    @Override
    @Transactional(readOnly = true)
    public Map<String, Long> getIncidentStats() {
        Map<String, Long> stats = new HashMap<>();
        stats.put("total", incidentRepository.count());
        stats.put("today", getTodayIncidents());
        stats.put("pending", incidentRepository.countByStatus(IncidentStatus.PENDING));
        stats.put("acknowledged", incidentRepository.countByStatus(IncidentStatus.ACKNOWLEDGED));
        stats.put("resolved", incidentRepository.countByStatus(IncidentStatus.RESOLVED));
        stats.put("highRisk", getHighRiskIncidents());
        stats.put("mediumRisk", incidentRepository.countByRiskLevel(RiskLevel.MEDIUM));
        stats.put("lowRisk", incidentRepository.countByRiskLevel(RiskLevel.LOW));
        return stats;
    }
    
    @Override
    @Transactional(readOnly = true)
    public long getTodayIncidents() {
        LocalDateTime startOfDay = LocalDateTime.now().with(LocalTime.MIN);
        return incidentRepository.countTodayIncidents(startOfDay);
    }
    
    @Override
    @Transactional(readOnly = true)
    public long getHighRiskIncidents() {
        return incidentRepository.countByRiskLevel(RiskLevel.HIGH);
    }
}
