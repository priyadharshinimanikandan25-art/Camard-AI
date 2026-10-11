package com.example.camard.AI.controller;

import com.example.camard.AI.dto.notification.NotificationResponse;
import com.example.camard.AI.entity.*;
import com.example.camard.AI.enums.*;
import com.example.camard.AI.service.NotificationService;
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
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Integration tests for NotificationController
 */
@SpringBootTest
@AutoConfigureMockMvc
public class NotificationControllerTest {
    
    @Autowired
    private MockMvc mockMvc;
    
    @MockBean
    private NotificationService notificationService;
    
    @Autowired
    private ObjectMapper objectMapper;
    
    private Organization testOrganization;
    private User testUser;
    private Notification testNotification;
    private NotificationResponse testNotificationResponse;
    
    @BeforeEach
    public void setup() {
        testOrganization = Organization.builder()
                .id(1L)
                .organizationName("Test Org")
                .build();
        
        testUser = User.builder()
                .id(1L)
                .email("user1@test.com")
                .fullName("User One")
                .organization(testOrganization)
                .build();
        
        testNotification = Notification.builder()
                .id(1L)
                .title("Incident Alert")
                .message("Violent activity detected at camera 1")
                .notificationType(NotificationType.PUSH)
                .severity(Severity.HIGH)
                .status(NotificationStatus.UNREAD)
                .organization(testOrganization)
                .user(testUser)
                .createdAt(LocalDateTime.now())
                .build();
        
        testNotificationResponse = NotificationResponse.builder()
                .id(1L)
                .title("Incident Alert")
                .message("Violent activity detected at camera 1")
                .type(NotificationType.PUSH)
                .severity(Severity.HIGH)
                .status(NotificationStatus.UNREAD)
                .organizationId(1L)
                .userId(1L)
                .createdAt(LocalDateTime.now())
                .build();
    }
    
    @Test
    public void testGetUserNotifications() throws Exception {
        when(notificationService.getNotificationsForUser(1L))
                .thenReturn(Arrays.asList(testNotification));
        
        mockMvc.perform(get("/api/v1/notifications/user/1")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data", hasSize(1)));
    }
    
    @Test
    public void testGetUnreadNotifications() throws Exception {
        when(notificationService.getUnreadNotificationsForUser(1L))
                .thenReturn(Arrays.asList(testNotification));
        
        mockMvc.perform(get("/api/v1/notifications/user/1/unread")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data", hasSize(1)))
                .andExpect(jsonPath("$.data[0].status").value("UNREAD"));
    }
    
    @Test
    public void testGetNotificationById() throws Exception {
        when(notificationService.getNotificationById(1L))
                .thenReturn(testNotification);
        
        mockMvc.perform(get("/api/v1/notifications/1")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.id").value(1));
    }
    
    @Test
    public void testMarkAsRead() throws Exception {
        testNotification.setStatus(NotificationStatus.READ);
        testNotification.setReadAt(LocalDateTime.now());
        
        when(notificationService.markAsRead(1L))
                .thenReturn(testNotification);
        
        mockMvc.perform(put("/api/v1/notifications/1/mark-read")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("READ"));
    }
    
    @Test
    public void testMarkAsUnread() throws Exception {
        testNotification.setStatus(NotificationStatus.UNREAD);
        testNotification.setReadAt(null);
        
        when(notificationService.markAsUnread(1L))
                .thenReturn(testNotification);
        
        mockMvc.perform(put("/api/v1/notifications/1/mark-unread")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("UNREAD"));
    }
    
    @Test
    public void testMarkAllAsRead() throws Exception {
        mockMvc.perform(put("/api/v1/notifications/user/1/mark-all-read")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }
    
    @Test
    public void testDeleteNotification() throws Exception {
        mockMvc.perform(delete("/api/v1/notifications/1")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }
    
    @Test
    public void testGetNotificationStats() throws Exception {
        when(notificationService.getNotificationsForUser(1L))
                .thenReturn(Arrays.asList(testNotification));
        
        when(notificationService.countUnreadForUser(1L))
                .thenReturn(1L);
        
        mockMvc.perform(get("/api/v1/notifications/user/1/stats")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.total").value(1))
                .andExpect(jsonPath("$.data.unread").value(1));
    }
    
    @Test
    public void testGetOrganizationNotifications() throws Exception {
        when(notificationService.getNotificationsForOrganization(1L))
                .thenReturn(Arrays.asList(testNotification));
        
        mockMvc.perform(get("/api/v1/notifications/organization/1")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data", hasSize(1)));
    }
}
