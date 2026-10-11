package com.example.camard.AI.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Simple REST Controller for testing API endpoints without dependencies
 * DISABLED: Use AuthController instead for database-backed authentication
 */
// @RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class SimpleAuthController {

    // In-memory user storage (email -> user data)
    private static final Map<String, Map<String, Object>> USERS = new ConcurrentHashMap<>();
    
    // Initialize with default users
    static {
        // Admin User
        Map<String, Object> adminUser = new HashMap<>();
        adminUser.put("userId", 1);
        adminUser.put("fullName", "Admin User");
        adminUser.put("email", "admin@camardai.com");
        adminUser.put("password", "Admin@123");
        adminUser.put("phoneNumber", "1234567890");
        adminUser.put("organizationName", "Camard AI");
        adminUser.put("department", "Administration");
        adminUser.put("role", "ADMIN");
        adminUser.put("status", "ACTIVE");
        adminUser.put("createdAt", System.currentTimeMillis());
        USERS.put("admin@camardai.com", adminUser);
        
        // Priya's User Account
        Map<String, Object> priyaUser = new HashMap<>();
        priyaUser.put("userId", 2);
        priyaUser.put("fullName", "Priya Dharshini");
        priyaUser.put("email", "priyadharshinimanikandan25@gmail.com");
        priyaUser.put("password", "Priy@123");
        priyaUser.put("phoneNumber", "9876543210");
        priyaUser.put("organizationName", "My Organization");
        priyaUser.put("department", "IT Department");
        priyaUser.put("role", "MANAGER");
        priyaUser.put("status", "ACTIVE");
        priyaUser.put("createdAt", System.currentTimeMillis());
        USERS.put("priyadharshinimanikandan25@gmail.com", priyaUser);
    }

    /**
     * Simple test endpoint
     */
    @GetMapping("/test")
    public ResponseEntity<Map<String, Object>> test() {
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Camard AI Backend is running!");
        response.put("timestamp", System.currentTimeMillis());
        return ResponseEntity.ok(response);
    }

    /**
     * Simple login endpoint - validates against registered users
     */
    @PostMapping("/auth/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody Map<String, Object> request) {
        Map<String, Object> response = new HashMap<>();
        
        String email = (String) request.get("email");
        String password = (String) request.get("password");
        
        // Validate input
        if (email == null || email.isEmpty() || password == null || password.isEmpty()) {
            response.put("success", false);
            response.put("message", "Email and password are required");
            return ResponseEntity.badRequest().body(response);
        }
        
        // Check if user exists
        Map<String, Object> user = USERS.get(email.toLowerCase().trim());
        
        if (user == null) {
            response.put("success", false);
            response.put("message", "Email not registered. Please create an account.");
            return ResponseEntity.ok(response);
        }
        
        // Validate password
        String storedPassword = (String) user.get("password");
        if (!password.equals(storedPassword)) {
            response.put("success", false);
            response.put("message", "Invalid password");
            return ResponseEntity.ok(response);
        }
        
        // Check if account is active
        String status = (String) user.get("status");
        if (!"ACTIVE".equals(status)) {
            response.put("success", false);
            response.put("message", "Account is inactive. Please contact administrator.");
            return ResponseEntity.ok(response);
        }
        
        // Login successful - return user data
        Map<String, Object> data = new HashMap<>();
        data.put("token", "jwt-token-" + System.currentTimeMillis());
        data.put("tokenType", "Bearer");
        data.put("userId", user.get("userId"));
        data.put("email", user.get("email"));
        data.put("fullName", user.get("fullName"));
        data.put("role", user.get("role"));
        data.put("organizationName", user.get("organizationName"));
        
        response.put("success", true);
        response.put("message", "Login successful");
        response.put("data", data);
        
        return ResponseEntity.ok(response);
    }

    /**
     * Simple registration endpoint - stores users in memory
     */
    @PostMapping("/auth/register")
    public ResponseEntity<Map<String, Object>> register(@RequestBody Map<String, Object> request) {
        Map<String, Object> response = new HashMap<>();
        
        String fullName = (String) request.get("fullName");
        String email = (String) request.get("email");
        String phoneNumber = (String) request.get("phoneNumber");
        String organizationName = (String) request.get("organizationName");
        String department = (String) request.get("department");
        String password = (String) request.get("password");
        String role = (String) request.get("role");
        
        // Validate required fields
        if (email == null || email.isEmpty()) {
            response.put("success", false);
            response.put("message", "Email is required");
            return ResponseEntity.badRequest().body(response);
        }
        
        if (password == null || password.isEmpty()) {
            response.put("success", false);
            response.put("message", "Password is required");
            return ResponseEntity.badRequest().body(response);
        }
        
        // Normalize email
        String normalizedEmail = email.toLowerCase().trim();
        
        // Check if email already exists
        if (USERS.containsKey(normalizedEmail)) {
            response.put("success", false);
            response.put("message", "Email already registered. Please login or use a different email.");
            return ResponseEntity.ok(response);
        }
        
        // Check if phone number already exists
        if (phoneNumber != null && !phoneNumber.isEmpty()) {
            boolean phoneExists = USERS.values().stream()
                .anyMatch(user -> phoneNumber.equals(user.get("phoneNumber")));
            
            if (phoneExists) {
                response.put("success", false);
                response.put("message", "Phone number already registered");
                return ResponseEntity.ok(response);
            }
        }
        
        // Create new user
        Map<String, Object> newUser = new HashMap<>();
        newUser.put("userId", System.currentTimeMillis()); // Generate unique ID
        newUser.put("fullName", fullName);
        newUser.put("email", normalizedEmail);
        newUser.put("password", password); // In production, hash this!
        newUser.put("phoneNumber", phoneNumber);
        newUser.put("organizationName", organizationName);
        newUser.put("department", department);
        newUser.put("role", role != null ? role.toUpperCase() : "VIEWER");
        newUser.put("status", "ACTIVE");
        newUser.put("createdAt", System.currentTimeMillis());
        
        // Store user
        USERS.put(normalizedEmail, newUser);
        
        // Return success response (without password)
        Map<String, Object> data = new HashMap<>();
        data.put("userId", newUser.get("userId"));
        data.put("fullName", fullName);
        data.put("email", normalizedEmail);
        data.put("phoneNumber", phoneNumber);
        data.put("organizationName", organizationName);
        data.put("role", newUser.get("role"));
        data.put("status", "ACTIVE");
        
        response.put("success", true);
        response.put("message", "Registration successful! Please login to continue.");
        response.put("data", data);
        
        return ResponseEntity.ok(response);
    }

    /**
     * Get cameras endpoint for testing (renamed to avoid conflict with CameraController)
     */
    @GetMapping("/simple-cameras")
    public ResponseEntity<Map<String, Object>> getSimpleCameras() {
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Simple cameras endpoint working (use /api/cameras for actual camera data)");
        response.put("data", new Object[0]); // Empty array for now
        return ResponseEntity.ok(response);
    }

    /**
     * Dashboard stats endpoint
     */
    @GetMapping("/simple-dashboard/stats")
    public ResponseEntity<Map<String, Object>> getSimpleDashboardStats() {
        Map<String, Object> response = new HashMap<>();
        Map<String, Object> stats = new HashMap<>();
        
        stats.put("totalCameras", 8);
        stats.put("activeCameras", 7);
        stats.put("todayIncidents", 3);
        stats.put("highRiskIncidents", 1);
        
        response.put("success", true);
        response.put("data", stats);
        return ResponseEntity.ok(response);
    }
    
    /**
     * Get all registered users (for testing - remove in production!)
     */
    @GetMapping("/users/all")
    public ResponseEntity<Map<String, Object>> getAllUsers() {
        Map<String, Object> response = new HashMap<>();
        
        // Return users without passwords
        Map<String, Map<String, Object>> sanitizedUsers = new HashMap<>();
        USERS.forEach((email, user) -> {
            Map<String, Object> safeUser = new HashMap<>(user);
            safeUser.remove("password"); // Remove password from response
            sanitizedUsers.put(email, safeUser);
        });
        
        response.put("success", true);
        response.put("message", "Total registered users: " + USERS.size());
        response.put("data", sanitizedUsers);
        return ResponseEntity.ok(response);
    }
}