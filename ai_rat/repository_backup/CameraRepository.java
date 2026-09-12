package com.example.camard.AI.repository;

import com.example.camard.AI.entity.Camera;
import com.example.camard.AI.entity.CameraLocation;
import com.example.camard.AI.enums.CameraStatus;
import com.example.camard.AI.enums.CameraType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository interface for Camera entity
 * Provides database operations for camera management
 */
@Repository
public interface CameraRepository extends JpaRepository<Camera, Long> {

    /**
     * Find a camera by its name
     *
     * @param cameraName the name of the camera
     * @return Optional containing the camera if found
     */
    Optional<Camera> findByCameraName(String cameraName);

    /**
     * Find all cameras by type
     *
     * @param cameraType the type of camera
     * @return list of cameras of the specified type
     */
    List<Camera> findByCameraType(CameraType cameraType);

    /**
     * Find all cameras by status
     *
     * @param status the status of the camera
     * @return list of cameras with the specified status
     */
    List<Camera> findByStatus(CameraStatus status);

    /**
     * Find all cameras at a specific location
     *
     * @param location the camera location
     * @return list of cameras at the specified location
     */
    List<Camera> findByLocation(CameraLocation location);

    /**
     * Find cameras by location ID
     *
     * @param locationId the ID of the location
     * @return list of cameras at the location
     */
    @Query("SELECT c FROM Camera c WHERE c.location.id = :locationId")
    List<Camera> findByLocationId(@Param("locationId") Long locationId);

    /**
     * Find all cameras by organization name
     *
     * @param organizationName the organization name
     * @return list of cameras belonging to the organization
     */
    List<Camera> findByOrganizationName(String organizationName);

    /**
     * Find cameras by type and status
     *
     * @param cameraType the type of camera
     * @param status the status of the camera
     * @return list of cameras matching both criteria
     */
    List<Camera> findByCameraTypeAndStatus(CameraType cameraType, CameraStatus status);

    /**
     * Count cameras by status
     *
     * @param status the status to count
     * @return number of cameras with the specified status
     */
    long countByStatus(CameraStatus status);

    /**
     * Count cameras by type
     *
     * @param cameraType the type to count
     * @return number of cameras of the specified type
     */
    long countByCameraType(CameraType cameraType);

    /**
     * Check if a camera name already exists
     *
     * @param cameraName the camera name to check
     * @return true if camera name exists, false otherwise
     */
    boolean existsByCameraName(String cameraName);

    /**
     * Find all active cameras
     *
     * @return list of active cameras
     */
    @Query("SELECT c FROM Camera c WHERE c.status = 'ACTIVE'")
    List<Camera> findAllActiveCameras();

    /**
     * Get cameras by building
     *
     * @param building the building name
     * @return list of cameras in the building
     */
    @Query("SELECT c FROM Camera c WHERE c.location.building = :building")
    List<Camera> findByBuilding(@Param("building") String building);

    /**
     * Get cameras by department
     *
     * @param department the department name
     * @return list of cameras in the department
     */
    @Query("SELECT c FROM Camera c WHERE c.location.department = :department")
    List<Camera> findByDepartment(@Param("department") String department);
}
