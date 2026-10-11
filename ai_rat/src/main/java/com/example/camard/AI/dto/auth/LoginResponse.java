package com.example.camard.AI.dto.auth;

import com.example.camard.AI.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for login response
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LoginResponse {

    private String token;

    private String tokenType;

    private Long userId;

    private String email;

    private String fullName;

    private Role role;

    private Long organizationId;

    private String organizationName;

    private String phoneNumber;

    private String department;
}
