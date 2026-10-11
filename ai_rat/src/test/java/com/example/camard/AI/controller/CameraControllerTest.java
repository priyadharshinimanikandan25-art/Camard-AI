package com.example.camard.AI.controller;

import com.example.camard.AI.dto.CameraDTO;
import com.example.camard.AI.dto.camera.CameraTestResponse;
import com.example.camard.AI.entity.Camera;
import com.example.camard.AI.entity.Organization;
import com.example.camard.AI.enums.CameraStatus;
import com.example.camard.AI.enums.CameraType;
import com.example.camard.AI.service.CameraService;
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
import java.util.List;

import static org.hamcrest.Matchers.hasSize;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Integration tests for CameraController
 */
@SpringBootTest
@AutoConfigureMockMvc
public class CameraControllerTest {
    
    @Autowired
    private MockMvc mockMvc;
    
    @MockBean
    private CameraService cameraService;
    
    @Autowired
    private ObjectMapper objectMapper;
    
    private Organization testOrganization;
    private Camera testCamera;
    private CameraDTO testCameraDTO;
    
    @BeforeEach
    public void setup() {
        // Setup test data
        testOrganization = Organization.builder()
                .id(1L)
                .organizationName("Test Org")
                .build();
        
        testCamera = Camera.builder()
                .id(1L)
                .cameraName("Test Camera")
                .cameraType(CameraType.IP_CAMERA)
                .cameraUrl("rtsp://192.168.1.100:554/stream")
                .organization(testOrganization)
                .status(CameraStatus.ONLINE)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();
        
        testCameraDTO = CameraDTO.builder()
                .id(1L)
                .cameraName("Test Camera")
                .cameraType(CameraType.IP_CAMERA)
                .cameraUrl("rtsp://192.168.1.100:554/stream")
                .organizationId(1L)
                .organizationName("Test Org")
                .status(CameraStatus.ONLINE)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();
    }
    
    @Test
    public void testCreateCamera() throws Exception {
        when(cameraService.createCamera(any(CameraDTO.class)))
                .thenReturn(testCamera);
        
        mockMvc.perform(post("/api/v1/cameras")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(testCameraDTO)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.cameraName").value("Test Camera"));
    }
    
    @Test
    public void testGetCameraById() throws Exception {
        when(cameraService.getCameraById(1L))
                .thenReturn(testCamera);
        
        mockMvc.perform(get("/api/v1/cameras/1")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.id").value(1))
                .andExpect(jsonPath("$.data.cameraName").value("Test Camera"));
    }
    
    @Test
    public void testGetAllCameras() throws Exception {
        Camera camera2 = Camera.builder()
                .id(2L)
                .cameraName("Test Camera 2")
                .cameraType(CameraType.WEBCAM)
                .organization(testOrganization)
                .status(CameraStatus.OFFLINE)
                .build();
        
        when(cameraService.getAllCameras())
                .thenReturn(Arrays.asList(testCamera, camera2));
        
        mockMvc.perform(get("/api/v1/cameras")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data", hasSize(2)));
    }
    
    @Test
    public void testUpdateCamera() throws Exception {
        when(cameraService.updateCamera(eq(1L), any(CameraDTO.class)))
                .thenReturn(testCamera);
        
        mockMvc.perform(put("/api/v1/cameras/1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(testCameraDTO)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }
    
    @Test
    public void testDeleteCamera() throws Exception {
        mockMvc.perform(delete("/api/v1/cameras/1")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }
    
    @Test
    public void testTestCameraConnection() throws Exception {
        CameraTestResponse testResponse = CameraTestResponse.builder()
                .cameraId(1L)
                .cameraName("Test Camera")
                .status(CameraStatus.ONLINE)
                .isConnected(true)
                .message("RTSP connection successful")
                .responseTimeMs(150)
                .fps(30.0)
                .build();
        
        when(cameraService.testConnection(1L))
                .thenReturn(testResponse);
        
        mockMvc.perform(post("/api/v1/cameras/1/test-connection")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.isConnected").value(true));
    }
    
    @Test
    public void testGetCamerasByStatus() throws Exception {
        when(cameraService.getCamerasByStatus(CameraStatus.ONLINE))
                .thenReturn(Arrays.asList(testCamera));
        
        mockMvc.perform(get("/api/v1/cameras/status/ONLINE")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data", hasSize(1)));
    }
    
    @Test
    public void testGetCameraStats() throws Exception {
        when(cameraService.getCameraStats())
                .thenReturn(java.util.Map.of(
                        "total", 10L,
                        "online", 8L,
                        "offline", 2L
                ));
        
        mockMvc.perform(get("/api/v1/cameras/stats/overview")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.total").value(10))
                .andExpect(jsonPath("$.data.online").value(8));
    }
}
