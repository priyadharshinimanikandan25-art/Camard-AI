package com.example.camard.AI.repository;

import com.example.camard.AI.entity.CameraLocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository interface for CameraLocation entity
 * Provides database operations for camera location management
 */
@Repository
public interface CameraLocationRepository extends JpaRepository<CameraLocation, Long> {

    /**
     * Find locations by building name
     *
     * @param building the building name to search for
     * @return list of locations in the specified building
     */
    List<CameraLocation> findByBuilding(String building);

    /**
     * Find locations by department
     *
     * @param department the department name to search for
     * @return list of locations in the specified department
     */
    List<CameraLocation> findByDepartment(String department);

    /**
     * Find a location by building and floor
     *
     * @param building the building name
     * @param floor the floor identifier
     * @return list of locations matching the criteria
     */
    List<CameraLocation> findByBuildingAndFloor(String building, String floor);

    /**
     * Find a specific location by building, floor, and room
     *
     * @param building the building name
     * @param floor the floor identifier
     * @param room the room identifier
     * @return Optional containing the location if found
     */
    Optional<CameraLocation> findByBuildingAndFloorAndRoom(String building, String floor, String room);

    /**
     * Find all locations with geo-coordinates
     *
     * @return list of locations that have latitude and longitude
     */
    @Query("SELECT l FROM CameraLocation l WHERE l.latitude IS NOT NULL AND l.longitude IS NOT NULL")
    List<CameraLocation> findAllWithGeoCoordinates();

    /**
     * Get all unique building names
     *
     * @return list of distinct building names
     */
    @Query("SELECT DISTINCT l.building FROM CameraLocation l ORDER BY l.building")
    List<String> findAllDistinctBuildings();

    /**
     * Get all unique department names
     *
     * @return list of distinct department names
     */
    @Query("SELECT DISTINCT l.department FROM CameraLocation l WHERE l.department IS NOT NULL ORDER BY l.department")
    List<String> findAllDistinctDepartments();
}
