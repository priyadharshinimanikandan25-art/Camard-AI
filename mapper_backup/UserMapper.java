package com.example.camard.AI.mapper;

import com.example.camard.AI.dto.RegisterRequest;
import com.example.camard.AI.dto.UserDTO;
import com.example.camard.AI.entity.User;
import com.example.camard.AI.enums.UserStatus;
import org.springframework.stereotype.Component;

/**
 * Mapper class for User entity and DTOs
 */
@Component
public class UserMapper {

    /**
     * Convert User entity to UserDTO
     *
     * @param user the user entity
     * @return UserDTO
     */
    public UserDTO toDTO(User user) {
        if (user == null) {
            return null;
        }

        return UserDTO.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .phoneNumber(user.getPhoneNumber())
                .role(user.getRole())
                .status(user.getStatus())
                .createdAt(user.getCreatedAt())
                .updatedAt(user.getUpdatedAt())
                .build();
    }

    /**
     * Convert RegisterRequest to User entity
     *
     * @param request the registration request
     * @param encodedPassword the BCrypt encoded password
     * @return User entity
     */
    public User toEntity(RegisterRequest request, String encodedPassword) {
        if (request == null) {
            return null;
        }

        return User.builder()
                .fullName(request.getFullName())
                .email(request.getEmail())
                .password(encodedPassword)
                .phoneNumber(request.getPhoneNumber())
                .role(request.getRole())
                .status(UserStatus.ACTIVE)
                .build();
    }

    /**
     * Update User entity from UserDTO
     *
     * @param user the existing user entity
     * @param dto the DTO with updated data
     */
    public void updateEntityFromDTO(User user, UserDTO dto) {
        if (user == null || dto == null) {
            return;
        }

        if (dto.getFullName() != null) {
            user.setFullName(dto.getFullName());
        }
        if (dto.getPhoneNumber() != null) {
            user.setPhoneNumber(dto.getPhoneNumber());
        }
        if (dto.getRole() != null) {
            user.setRole(dto.getRole());
        }
        if (dto.getStatus() != null) {
            user.setStatus(dto.getStatus());
        }
    }
}
