package com.example.camard.AI.controller;

import com.example.camard.AI.dto.incident.IncidentCreateRequest;
import com.example.camard.AI.dto.incident.IncidentResponse;
import com.example.camard.AI.entity.*;
import com.example.camard.AI.enums.*;
import com.example.camard.AI.service.IncidentService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.Arrays;

import static org.hamcrest.Matchers.hasSize;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Integration tests for IncidentController
 */
@SpringBootTest
@AutoConfigureMockMvc
public class IncidentControllerTest {
    
    @Autowired
    private MockMvc mockMvc;
    
    @MockBean
    private IncidentService incidentService;
    
    @Autowired
    private ObjectMapper objectMapper;
    
    private Organization testOrganization;
    private Camera testCamera;
    private Incident testIncident;
    private IncidentResponse testIncidentResponse;
    
    @BeforeEach
    public void setup() {
        testOrganization = Organization.builder()
                .id(1L)
                .organizationName("Test Org")
                .build();
        
        testCamera = Camera.builder()
                .id(1L)
                .cameraName("Test Camera")
                .cameraType(CameraType.IP_CAMERA)
                .organization(testOrganization)
                .status(CameraStatus.ONLINE)
                .build();
        
        testIncident = Incident.builder()
                .id(1L)
                .camera(testCamera)
                .organization(testOrganization)
                .incidentType(IncidentType.VIOLENCE)
                .detectedObject("Person")
                .riskLevel(RiskLevel.HIGH)
                .severity(Severity.HIGH)
                .riskScore(75.0)
                .confidence(0.95)
                .description("Violent activity detected")
                .status(IncidentStatus.NEW)
                .detectedAt(LocalDateTime.now())
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();
        
        testIncidentResponse = IncidentResponse.builder()
                .id(1L)
                .cameraId(1L)
                .cameraName("Test Camera")
                .organizationId(1L)
                .incidentType(IncidentType.VIOLENCE)
                .detectedObject("Person")
                .riskLevel(RiskLevel.HIGH)
                .severity(Severity.HIGH)
                .riskScore(75.0)
                .confidence(0.95)
                .description("Violent activity detected")
                .status(IncidentStatus.NEW)
                .detectedAt(LocalDateTime.now())
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();
    }
    
    @Test
    public void testCreateIncident() throws Exception {
        IncidentCreateRequest request = IncidentCreateRequest.builder()
                .cameraId(1L)
                .organizationId(1L)
                .incidentType(IncidentType.VIOLENCE)
                .detectedObject("Person")
                .riskLevel(RiskLevel.HIGH)
                .riskScore(75.0)
                .confidence(0.95)
                .description("Violent activity detected")
                .build();
        
        when(incidentService.createIncident(any(IncidentCreateRequest.class)))
                .thenReturn(testIncident);
        
        mockMvc.perform(post("/api/v1/incidents")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.incidentType").value("VIOLENCE"));
    }
    
    @Test
    public void testGetIncidentById() throws Exception {
        when(incidentService.getIncidentById(1L))
                .thenReturn(testIncident);
        
        mockMvc.perform(get("/api/v1/incidents/1")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.id").value(1))
                .andExpect(jsonPath("$.data.status").value("NEW"));
    }
    
    @Test
    public void testGetIncidentsByOrganization() throws Exception {
        when(incidentService.getIncidentsByOrganization(1L))
                .thenReturn(Arrays.asList(testIncident));
        
        mockMvc.perform(get("/api/v1/incidents/organization/1")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data", hasSize(1)));
    }
    
    @Test
    public void testGetIncidentsByStatus() throws Exception {
        when(incidentService.getIncidentsByOrganizationAndStatus(1L, IncidentStatus.NEW))
                .thenReturn(Arrays.asList(testIncident));
        
        mockMvc.perform(get("/api/v1/incidents/organization/1?status=NEW")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data", hasSize(1)));
    }
    
    @Test
    public void testGetUnresolvedIncidents() throws Exception {
        when(incidentService.getUnresolvedIncidents(1L))
                .thenReturn(Arrays.asList(testIncident));
        
        mockMvc.perform(get("/api/v1/incidents/organization/1/unresolved")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data", hasSize(1)));
    }
    
    @Test
    public void testAcknowledgeIncident() throws Exception {
        testIncident.setStatus(IncidentStatus.ACKNOWLEDGED);
        testIncident.setAcknowledgedAt(LocalDateTime.now());
        
        when(incidentService.acknowledgeIncident(eq(1L), any(String.class), any(String.class)))
                .thenReturn(testIncident);
        
        mockMvc.perform(post("/api/v1/incidents/1/acknowledge?notes=Acknowledged")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("ACKNOWLEDGED"));
    }
    
    @Test
    public void testAssignIncident() throws Exception {
        User assignedUser = User.builder()
                .id(1L)
                .email("officer1@test.com")
                .fullName("Officer One")
                .organization(testOrganization)
                .build();
        
        testIncident.setAssignedUser(assignedUser);
        
        when(incidentService.assignIncident(1L, 1L))
                .thenReturn(testIncident);
        
        mockMvc.perform(post("/api/v1/incidents/1/assign?userId=1")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }
    
    @Test
    public void testResolveIncident() throws Exception {
        testIncident.setStatus(IncidentStatus.RESOLVED);
        testIncident.setResolvedAt(LocalDateTime.now());
        
        when(incidentService.resolveIncident(eq(1L), any(String.class), any(String.class)))
                .thenReturn(testIncident);
        
        mockMvc.perform(post("/api/v1/incidents/1/resolve?resolutionNotes=Resolved")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("RESOLVED"));
    }
}
