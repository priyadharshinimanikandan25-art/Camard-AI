package com.example.camard.AI.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/**
 * Email Service for sending real-time notifications
 */
@Service
public class EmailService {
    
    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);
    
    @Autowired(required = false)
    private JavaMailSender mailSender;
    
    /**
     * Send incident detection email
     */
    public void sendIncidentAlert(String toEmail, String incidentType, String location, String severity, String description) {
        try {
            if (mailSender == null) {
                logger.warn("Mail sender not configured. Email notification skipped for: {}", toEmail);
                return;
            }
            
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(toEmail);
            message.setFrom("camard-ai@system.local");
            message.setSubject("🚨 CAMARD AI - Incident Alert: " + incidentType);
            
            String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));
            String body = String.format(
                "INCIDENT DETECTION ALERT\n" +
                "========================\n\n" +
                "Timestamp: %s\n" +
                "Incident Type: %s\n" +
                "Location: %s\n" +
                "Severity: %s\n\n" +
                "Description:\n%s\n\n" +
                "Action Required:\n" +
                "Please log in to CAMARD AI dashboard to view full details and take necessary action.\n\n" +
                "Dashboard: http://localhost:3001\n\n" +
                "---\n" +
                "This is an automated alert from CAMARD AI Surveillance System",
                timestamp, incidentType, location, severity, description
            );
            
            message.setText(body);
            
            mailSender.send(message);
            logger.info("Incident alert email sent to: {}", toEmail);
        } catch (Exception e) {
            logger.error("Failed to send incident alert email to {}: {}", toEmail, e.getMessage());
        }
    }
    
    /**
     * Send camera status alert
     */
    public void sendCameraStatusAlert(String toEmail, String cameraName, String status, String reason) {
        try {
            if (mailSender == null) {
                logger.warn("Mail sender not configured. Email notification skipped for: {}", toEmail);
                return;
            }
            
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(toEmail);
            message.setFrom("camard-ai@system.local");
            message.setSubject("📷 CAMARD AI - Camera Status Alert: " + status);
            
            String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));
            String body = String.format(
                "CAMERA STATUS ALERT\n" +
                "===================\n\n" +
                "Timestamp: %s\n" +
                "Camera: %s\n" +
                "Status: %s\n" +
                "Reason: %s\n\n" +
                "Please check the camera connection or contact support if needed.\n\n" +
                "Dashboard: http://localhost:3001\n\n" +
                "---\n" +
                "This is an automated alert from CAMARD AI Surveillance System",
                timestamp, cameraName, status, reason
            );
            
            message.setText(body);
            
            mailSender.send(message);
            logger.info("Camera status alert email sent to: {}", toEmail);
        } catch (Exception e) {
            logger.error("Failed to send camera status alert email to {}: {}", toEmail, e.getMessage());
        }
    }
    
    /**
     * Send daily summary email
     */
    public void sendDailySummary(String toEmail, int incidentCount, int camerasOnline, int camerasOffline, String summaryData) {
        try {
            if (mailSender == null) {
                logger.warn("Mail sender not configured. Email notification skipped for: {}", toEmail);
                return;
            }
            
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(toEmail);
            message.setFrom("camard-ai@system.local");
            message.setSubject("📊 CAMARD AI - Daily Summary Report");
            
            String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));
            String body = String.format(
                "DAILY SUMMARY REPORT\n" +
                "====================\n\n" +
                "Date: %s\n\n" +
                "STATISTICS:\n" +
                "- Incidents Detected: %d\n" +
                "- Cameras Online: %d\n" +
                "- Cameras Offline: %d\n\n" +
                "DETAILS:\n%s\n\n" +
                "Dashboard: http://localhost:3001\n\n" +
                "---\n" +
                "This is an automated report from CAMARD AI Surveillance System",
                timestamp, incidentCount, camerasOnline, camerasOffline, summaryData
            );
            
            message.setText(body);
            
            mailSender.send(message);
            logger.info("Daily summary email sent to: {}", toEmail);
        } catch (Exception e) {
            logger.error("Failed to send daily summary email to {}: {}", toEmail, e.getMessage());
        }
    }
}
