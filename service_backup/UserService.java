package com.example.camard.AI.service;

import com.example.camard.AI.dto.ChangePasswordRequest;
import com.example.camard.AI.dto.UpdateUserRequest;
import com.example.camard.AI.dto.UserDTO;

import java.util.List;

/**
 * Service interface for user operations
 */
public interface UserService {

    /**
     * Get all users
     */
    List<UserDTO> getAllUsers();

    /**
     * Get user by ID
     */
    UserDTO getUserById(Long userId);

    /**
     * Update user
     */
    UserDTO updateUser(Long userId, UpdateUserRequest request);

    /**
     * Delete user
     */
    void deleteUser(Long userId);

    /**
     * Change password
     */
    void changePassword(Long userId, ChangePasswordRequest request);

    /**
     * Get current authenticated user
     */
    UserDTO getCurrentUser();
}