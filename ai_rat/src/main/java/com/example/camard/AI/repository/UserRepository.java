package com.example.camard.AI.repository;

import com.example.camard.AI.entity.User;
import com.example.camard.AI.enums.Role;
import com.example.camard.AI.enums.UserStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository for User entity
 * Provides database access for user operations
 */
@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    /**
     * Find user by email
     */
    Optional<User> findByEmail(String email);

    /**
     * Find user by email and check existence
     */
    boolean existsByEmail(String email);

    /**
     * Find all users in an organization
     */
    List<User> findByOrganizationId(Long organizationId);

    /**
     * Find all users with a specific role in an organization
     */
    List<User> findByOrganizationIdAndRole(Long organizationId, Role role);

    /**
     * Find all active users in an organization
     */
    List<User> findByOrganizationIdAndStatus(Long organizationId, UserStatus status);

    /**
     * Find all users with a specific role and status
     */
    List<User> findByRoleAndStatus(Role role, UserStatus status);

    /**
     * Find user by email and organization
     */
    Optional<User> findByEmailAndOrganizationId(String email, Long organizationId);

    /**
     * Count users by organization and role
     */
    Long countByOrganizationIdAndRole(Long organizationId, Role role);

    /**
     * Find all super admins
     */
    @Query("SELECT u FROM User u WHERE u.role = 'SUPER_ADMIN' AND u.status = 'ACTIVE'")
    List<User> findAllActiveSuperAdmins();

    /**
     * Find all admins for a specific organization
     */
    @Query("SELECT u FROM User u WHERE u.organization.id = :orgId AND u.role = 'ADMIN' AND u.status = 'ACTIVE'")
    List<User> findActiveAdminsForOrganization(@Param("orgId") Long organizationId);

    /**
     * Find users by partial name and organization
     */
    @Query("SELECT u FROM User u WHERE u.organization.id = :orgId AND (LOWER(u.fullName) LIKE LOWER(CONCAT('%', :name, '%')) OR LOWER(u.email) LIKE LOWER(CONCAT('%', :name, '%')))")
    List<User> searchUsers(@Param("orgId") Long organizationId, @Param("name") String name);
}
