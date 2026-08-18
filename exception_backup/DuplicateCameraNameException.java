package com.example.camard.AI.exception;

/**
 * Exception thrown when attempting to create a camera with an existing name
 */
public class DuplicateCameraNameException extends RuntimeException {

    public DuplicateCameraNameException(String cameraName) {
        super(String.format("Camera with name '%s' already exists", cameraName));
    }
}