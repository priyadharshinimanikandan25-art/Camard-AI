package com.example.camard.AI.repository;

import com.example.camard.AI.entity.Organization;
import com.example.camard.AI.enums.OrganizationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository for Organization entity
 * Provides database access for organization operations
 */
@Repository
public interface OrganizationRepository extends JpaRepository<Organization, Long> {

    /**
     * Find organization by name
     */
    Optional<Organization> findByOrganizationName(String organizationName);

    /**
     * Check if organization name exists
     */
    boolean existsByOrganizationName(String organizationName);

    /**
     * Find all active organizations
     */
    List<Organization> findByStatus(OrganizationStatus status);

    /**
     * Find organizations by type
     */
    List<Organization> findByOrganizationType(String organizationType);

    /**
     * Find organizations by partial name
     */
    @Query("SELECT o FROM Organization o WHERE LOWER(o.organizationName) LIKE LOWER(CONCAT('%', :name, '%')) ORDER BY o.organizationName ASC")
    List<Organization> searchByName(@Param("name") String name);

    /**
     * Find all active organizations sorted by name
     */
    @Query("SELECT o FROM Organization o WHERE o.status = 'ACTIVE' ORDER BY o.organizationName ASC")
    List<Organization> findAllActiveOrganizations();

    /**
     * Count organizations by status
     */
    Long countByStatus(OrganizationStatus status);
}
