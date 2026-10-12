package com.example.camard.AI.service;

import com.example.camard.AI.dto.auth.LoginRequest;
import com.example.camard.AI.dto.auth.LoginResponse;
import com.example.camard.AI.dto.auth.RegisterRequest;
import com.example.camard.AI.dto.auth.RegisterResponse;
import com.example.camard.AI.entity.Organization;
import com.example.camard.AI.entity.User;
import com.example.camard.AI.enums.OrganizationStatus;
import com.example.camard.AI.enums.Role;
import com.example.camard.AI.enums.UserStatus;
import com.example.camard.AI.repository.OrganizationRepository;
import com.example.camard.AI.repository.UserRepository;
import com.example.camard.AI.util.JwtTokenProvider;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

/**
 * Service for user authentication and management
 * Handles registration, login, and user operations
 */
@Slf4j
@Service
@Transactional
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private OrganizationRepository organizationRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    /**
     * Register a new user
     * - Creates organization if it doesn't exist
     * - Sets user role to VIEWER by default
     * - BCrypt hashes the password
     */
    public RegisterResponse registerUser(RegisterRequest request) {
        log.info("Registering new user: {}", request.getEmail());

        // Validate passwords match
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new BadCredentialsException("Passwords do not match");
        }

        // Check if email already exists
        if (userRepository.existsByEmail(request.getEmail())) {
            log.warn("Email already registered: {}", request.getEmail());
            throw new RuntimeException("Email already registered");
        }

        // Find or create organization
        Optional<Organization> existingOrg = organizationRepository
                .findByOrganizationName(request.getOrganizationName());

        Organization organization;
        if (existingOrg.isPresent()) {
            organization = existingOrg.get();
            log.info("Organization found: {}", organization.getId());
        } else {
            organization = Organization.builder()
                    .organizationName(request.getOrganizationName())
                    .status(OrganizationStatus.ACTIVE)
                    .build();
            organization = organizationRepository.save(organization);
            log.info("New organization created: {}", organization.getId());
        }

        // Create new user with role from request or default to VIEWER
        Role userRole = Role.VIEWER; // default
        try {
            if (request.getRole() != null && !request.getRole().isBlank()) {
                userRole = Role.valueOf(request.getRole().toUpperCase());
            }
        } catch (IllegalArgumentException e) {
            log.warn("Invalid role provided: {}, defaulting to VIEWER", request.getRole());
        }

        User user = User.builder()
                .fullName(request.getFullName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .phoneNumber(request.getPhoneNumber())
                .department(request.getDepartment())
                .organization(organization)
                .role(userRole)
                .status(UserStatus.ACTIVE)
                .build();

        user = userRepository.save(user);
        log.info("User registered successfully: {}", user.getId());

        return RegisterResponse.builder()
                .userId(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .phoneNumber(user.getPhoneNumber())
                .organizationName(organization.getOrganizationName())
                .role(user.getRole())
                .message("Registration successful! You can now login.")
                .build();
    }

    /**
     * Login user with email and password
     * - Validates credentials
     * - Returns JWT token
     */
    public LoginResponse loginUser(LoginRequest request) {
        log.info("Login attempt for user: {}", request.getEmail());

        // Find user by email
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> {
                    log.warn("User not found: {}", request.getEmail());
                    return new BadCredentialsException("Invalid email or password");
                });

        // Verify password
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            log.warn("Invalid password for user: {}", request.getEmail());
            throw new BadCredentialsException("Invalid email or password");
        }

        // Check user status
        if (user.getStatus() != UserStatus.ACTIVE) {
            log.warn("User account inactive: {}", request.getEmail());
            throw new RuntimeException("User account is not active");
        }

        // Generate JWT token with organization ID and role
        String token = jwtTokenProvider.generateToken(request.getEmail(), user.getOrganization().getId(), user.getRole().name());
        log.info("Login successful for user: {}", request.getEmail());
        log.info("User role from database: {} (type: {})", user.getRole(), user.getRole().getClass().getSimpleName());
        log.info("User role name: {}", user.getRole().name());

        LoginResponse response = LoginResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .userId(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .role(user.getRole())
                .organizationId(user.getOrganization().getId())
                .organizationName(user.getOrganization().getOrganizationName())
                .phoneNumber(user.getPhoneNumber())
                .department(user.getDepartment())
                .build();

        log.info("LoginResponse being returned: role={}, roleType={}", response.getRole(), response.getRole() != null ? response.getRole().getClass().getSimpleName() : "null");
        
        return response;
    }

    /**
     * Get user by email
     */
    public User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    /**
     * Get user by ID
     */
    public User getUserById(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    /**
     * Update user role (admin only)
     */
    public User updateUserRole(Long userId, Role newRole) {
        log.info("Updating user {} role to {}", userId, newRole);
        User user = getUserById(userId);
        user.setRole(newRole);
        return userRepository.save(user);
    }

    /**
     * Update user status (admin only)
     */
    public User updateUserStatus(Long userId, UserStatus newStatus) {
        log.info("Updating user {} status to {}", userId, newStatus);
        User user = getUserById(userId);
        user.setStatus(newStatus);
        return userRepository.save(user);
    }

    /**
     * Change user password
     */
    public void changePassword(Long userId, String oldPassword, String newPassword) {
        log.info("Changing password for user: {}", userId);
        User user = getUserById(userId);

        if (!passwordEncoder.matches(oldPassword, user.getPassword())) {
            throw new BadCredentialsException("Current password is incorrect");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        log.info("Password changed successfully for user: {}", userId);
    }
}
