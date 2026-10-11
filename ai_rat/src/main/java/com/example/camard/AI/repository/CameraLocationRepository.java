package com.example.camard.AI.repository;

import com.example.camard.AI.entity.CameraLocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository for CameraLocation entity
 * Provides database access for camera location operations
 */
@Repository
public interface CameraLocationRepository extends JpaRepository<CameraLocation, Long> {

    /**
     * Find all locations for an organization
     */
    List<CameraLocation> findByOrganizationId(Long organizationId);

    /**
     * Find location by building and organization
     */
    Optional<CameraLocation> findByBuildingAndOrganizationId(String building, Long organizationId);

    /**
     * Find all unique buildings in an organization
     */
    @Query("SELECT DISTINCT l.building FROM CameraLocation l WHERE l.organization.id = :orgId ORDER BY l.building ASC")
    List<String> findDistinctBuildingsByOrganization(@Param("orgId") Long organizationId);

    /**
     * Find all unique floors for a building in an organization
     */
    @Query("SELECT DISTINCT l.floor FROM CameraLocation l WHERE l.organization.id = :orgId AND l.building = :building ORDER BY l.floor ASC")
    List<String> findDistinctFloorsByBuildingAndOrganization(@Param("orgId") Long organizationId, @Param("building") String building);

    /**
     * Find all unique departments in an organization
     */
    @Query("SELECT DISTINCT l.department FROM CameraLocation l WHERE l.organization.id = :orgId AND l.department IS NOT NULL ORDER BY l.department ASC")
    List<String> findDistinctDepartmentsByOrganization(@Param("orgId") Long organizationId);

    /**
     * Find locations by building and floor
     */
    List<CameraLocation> findByBuildingAndFloorAndOrganizationId(String building, String floor, Long organizationId);

    /**
     * Search locations by partial room name or description
     */
    @Query("SELECT l FROM CameraLocation l WHERE l.organization.id = :orgId AND (LOWER(l.room) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(l.locationDescription) LIKE LOWER(CONCAT('%', :search, '%')))")
    List<CameraLocation> searchLocations(@Param("orgId") Long organizationId, @Param("search") String search);

    /**
     * Count locations by organization
     */
    Long countByOrganizationId(Long organizationId);

    /**
     * Find locations with cameras in an organization
     */
    @Query("SELECT DISTINCT l FROM CameraLocation l WHERE l.organization.id = :orgId AND l.cameras IS NOT EMPTY")
    List<CameraLocation> findLocationsWithCamerasByOrganization(@Param("orgId") Long organizationId);
}
