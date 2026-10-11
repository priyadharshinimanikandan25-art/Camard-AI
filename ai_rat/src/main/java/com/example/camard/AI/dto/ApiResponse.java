package com.example.camard.AI.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Generic API response DTO for all endpoints
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ApiResponse<T> {

    private boolean success;

    private String message;

    private T data;

    private String error;

    private LocalDateTime timestamp;

    @Builder.Default
    private int status = 200;
    
    /**
     * Constructor for building responses with positional arguments
     */
    public ApiResponse(String message, T data, boolean success, int status) {
        this.message = message;
        this.data = data;
        this.success = success;
        this.status = status;
        this.timestamp = LocalDateTime.now();
    }

    /**
     * Create success response
     */
    public static <T> ApiResponse<T> success(String message, T data) {
        return ApiResponse.<T>builder()
                .success(true)
                .message(message)
                .data(data)
                .status(200)
                .timestamp(LocalDateTime.now())
                .build();
    }

    /**
     * Create success response without data
     */
    public static <T> ApiResponse<T> success(String message) {
        return ApiResponse.<T>builder()
                .success(true)
                .message(message)
                .status(200)
                .timestamp(LocalDateTime.now())
                .build();
    }

    /**
     * Create error response
     */
    public static <T> ApiResponse<T> error(String error, String message, int status) {
        return ApiResponse.<T>builder()
                .success(false)
                .error(error)
                .message(message)
                .status(status)
                .timestamp(LocalDateTime.now())
                .build();
    }

    /**
     * Create error response (default 400)
     */
    public static <T> ApiResponse<T> error(String error, String message) {
        return error(error, message, 400);
    }
}
