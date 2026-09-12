package com.example.camard.AI.service;

import com.example.camard.AI.dto.AuthResponse;
import com.example.camard.AI.dto.LoginRequest;
import com.example.camard.AI.dto.RegisterRequest;

/**
 * Service interface for authentication operations
 */
public interface AuthService {

    /**
     * Register a new user
     *
     * @param request registration request
     * @return authentication response with JWT token
     */
    AuthResponse register(RegisterRequest request);

    /**
     * Authenticate user login
     *
     * @param request login request
     * @return authentication response with JWT token
     */
    AuthResponse login(LoginRequest request);
}