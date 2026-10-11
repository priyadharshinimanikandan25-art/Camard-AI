package com.example.camard.AI.dto.auth;

import com.example.camard.AI.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for registration response
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RegisterResponse {

    private Long userId;

    private String fullName;

    private String email;

    private String phoneNumber;

    private String organizationName;

    private Role role;

    private String message;
}
