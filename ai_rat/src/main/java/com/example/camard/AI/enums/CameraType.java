package com.example.camard.AI.enums;

/**
 * Enum representing different types of cameras supported by Camard AI
 * Each type may have different connection protocols and capabilities
 */
public enum CameraType {
    
    /**
     * Built-in or USB connected webcam
     */
    WEBCAM,
    
    /**
     * Network-connected IP camera with RTSP/HTTP streaming
     */
    IP_CAMERA,
    
    /**
     * Traditional CCTV camera system
     */
    CCTV,
    
    /**
     * Mobile device camera (smartphone/tablet)
     */
    MOBILE_CAMERA
}
