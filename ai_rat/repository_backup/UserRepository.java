package com.example.camard.AI.repository;

import com.example.camard.AI.entity.User;
import com.example.camard.AI.enums.Role;
import com.example.camard.AI.enums.UserStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository interface for User entity
 * Provides database operations for user management
 */
@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    /**
     * Find a user by email address
     * Used for authentication and validation
     *
     * @param email the email address to search for
     * @return Optional containing the user if found
     */
    Optional<User> findByEmail(String email);

    /**
     * Check if a user exists with the given email
     * Used for duplicate email validation during registration
     *
     * @param email the email address to check
     * @return true if user exists, false otherwise
     */
    boolean existsByEmail(String email);

    /**
     * Find all users by role
     * Useful for role-based queries and reports
     *
     * @param role the role to filter by
     * @return list of users with the specified role
     */
    List<User> findByRole(Role role);

    /**
     * Find all users by status
     * Useful for managing active/inactive users
     *
     * @param status the status to filter by
     * @return list of users with the specified status
     */
    List<User> findByStatus(UserStatus status);

    /**
     * Find users by role and status
     * Useful for filtered user lists
     *
     * @param role the role to filter by
     * @param status the status to filter by
     * @return list of users matching both criteria
     */
    List<User> findByRoleAndStatus(Role role, UserStatus status);

    /**
     * Count users by role
     *
     * @param role the role to count
     * @return number of users with the specified role
     */
    long countByRole(Role role);

    /**
     * Count active users
     *
     * @param status the status to count
     * @return number of users with the specified status
     */
    long countByStatus(UserStatus status);
}
