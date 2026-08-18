package com.example.camard.AI.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * Error response wrapper for API errors
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ErrorResponse {

    /**
     * Indicates the request failed
     */
    @Builder.Default
    private boolean success = false;

    /**
     * Error message
     */
    private String message;

    /**
     * HTTP status code
     */
    private int status;

    /**
     * Error code (optional)
     */
    private String errorCode;

    /**
     * Request path
     */
    private String path;

    /**
     * Validation errors (for field-specific errors)
     */
    private Map<String, String> fieldErrors;

    /**
     * General error details list
     */
    private List<String> errors;

    /**
     * Timestamp of the error
     */
    @Builder.Default
    private LocalDateTime timestamp = LocalDateTime.now();

    /**
     * Create an error response with message and status
     */
    public static ErrorResponse of(String message, int status) {
        return ErrorResponse.builder()
                .success(false)
                .message(message)
                .status(status)
                .timestamp(LocalDateTime.now())
                .build();
    }

    /**
     * Create an error response with message, status, and path
     */
    public static ErrorResponse of(String message, int status, String path) {
        return ErrorResponse.builder()
                .success(false)
                .message(message)
                .status(status)
                .path(path)
                .timestamp(LocalDateTime.now())
                .build();
    }

    /**
     * Create an error response with field validation errors
     */
    public static ErrorResponse withFieldErrors(String message, int status, Map<String, String> fieldErrors) {
        return ErrorResponse.builder()
                .success(false)
                .message(message)
                .status(status)
                .fieldErrors(fieldErrors)
                .timestamp(LocalDateTime.now())
                .build();
    }
}
