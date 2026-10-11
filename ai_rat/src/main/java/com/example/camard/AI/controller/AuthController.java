package com.example.camard.AI.controller;

import com.example.camard.AI.dto.ApiResponse;
import com.example.camard.AI.dto.auth.LoginRequest;
import com.example.camard.AI.dto.auth.LoginResponse;
import com.example.camard.AI.dto.auth.RegisterRequest;
import com.example.camard.AI.dto.auth.RegisterResponse;
import com.example.camard.AI.entity.User;
import com.example.camard.AI.service.CustomUserDetailsService;
import com.example.camard.AI.service.UserService;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

/**
 * Authentication Controller
 * Handles user registration, login, and authentication-related endpoints
 */
@Slf4j
@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*", maxAge = 3600)
public class AuthController {

    @Autowired
    private UserService userService;

    /**
     * Register a new user
     * POST /api/auth/register
     */
    @PostMapping("/register")
    public ResponseEntity<ApiResponse<RegisterResponse>> register(
            @Valid @RequestBody RegisterRequest request) {
        try {
            log.info("Registration request for email: {}", request.getEmail());
            RegisterResponse response = userService.registerUser(request);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("User registered successfully", response));
        } catch (RuntimeException e) {
            log.error("Registration error: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("REGISTRATION_ERROR", e.getMessage(), 400));
        } catch (Exception e) {
            log.error("Unexpected error during registration", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("SERVER_ERROR", "An unexpected error occurred", 500));
        }
    }

    /**
     * Login user
     * POST /api/auth/login
     */
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(
            @Valid @RequestBody LoginRequest request) {
        try {
            log.info("Login request for email: {}", request.getEmail());
            LoginResponse response = userService.loginUser(request);
            return ResponseEntity.ok(ApiResponse.success("Login successful", response));
        } catch (RuntimeException e) {
            log.error("Login error: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("INVALID_CREDENTIALS", e.getMessage(), 401));
        } catch (Exception e) {
            log.error("Unexpected error during login", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("SERVER_ERROR", "An unexpected error occurred", 500));
        }
    }

    /**
     * Get current authenticated user information
     * GET /api/auth/me
     */
    @GetMapping("/me")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<LoginResponse>> getCurrentUser() {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication == null || !authentication.isAuthenticated()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("UNAUTHORIZED", "User not authenticated", 401));
            }

            CustomUserDetailsService.CustomUserDetails userDetails =
                    (CustomUserDetailsService.CustomUserDetails) authentication.getPrincipal();

            User user = userService.getUserById(userDetails.getUserId());

            LoginResponse response = LoginResponse.builder()
                    .userId(user.getId())
                    .email(user.getEmail())
                    .fullName(user.getFullName())
                    .role(user.getRole())
                    .organizationId(user.getOrganization().getId())
                    .organizationName(user.getOrganization().getOrganizationName())
                    .phoneNumber(user.getPhoneNumber())
                    .department(user.getDepartment())
                    .build();

            return ResponseEntity.ok(ApiResponse.success("User details retrieved", response));
        } catch (Exception e) {
            log.error("Error retrieving current user", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("SERVER_ERROR", "An unexpected error occurred", 500));
        }
    }

    /**
     * Test endpoint
     * GET /api/test
     */
    @GetMapping("/test")
    public ResponseEntity<ApiResponse<Object>> test() {
        return ResponseEntity.ok(ApiResponse.success("Backend is running", null));
    }
}
