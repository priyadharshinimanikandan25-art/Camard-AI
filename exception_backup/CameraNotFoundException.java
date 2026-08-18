package com.example.camard.AI.exception;

/**
 * Exception thrown when a camera is not found
 */
public class CameraNotFoundException extends RuntimeException {

    public CameraNotFoundException(Long cameraId) {
        super(String.format("Camera not found with ID: %d", cameraId));
    }

    public CameraNotFoundException(String cameraName) {
        super(String.format("Camera not found with name: %s", cameraName));
    }

    public CameraNotFoundException(String message) {
        super(message);
    }
}