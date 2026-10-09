package com.example.camard.AI.dto;

import com.example.camard.AI.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for authentication response containing JWT token and user info
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuthResponse {

    /**
     * JWT access token
     */
    private String token;

    /**
     * Token type (usually "Bearer")
     */
    @Builder.Default
    private String tokenType = "Bearer";

    /**
     * User ID
     */
    private Long userId;

    /**
     * User email
     */
    private String email;

    /**
     * User full name
     */
    private String fullName;

    /**
     * User role
     */
    private Role role;

    /**
     * Success message
     */
    private String message;
}
