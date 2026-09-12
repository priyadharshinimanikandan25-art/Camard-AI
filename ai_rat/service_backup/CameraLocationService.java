package com.example.camard.AI.service;

import com.example.camard.AI.dto.CameraLocationDTO;

import java.util.List;

/**
 * Service interface for camera location operations
 */
public interface CameraLocationService {

    /**
     * Create a new location
     */
    CameraLocationDTO createLocation(CameraLocationDTO locationDTO);

    /**
     * Get all locations
     */
    List<CameraLocationDTO> getAllLocations();

    /**
     * Get location by ID
     */
    CameraLocationDTO getLocationById(Long locationId);

    /**
     * Update location
     */
    CameraLocationDTO updateLocation(Long locationId, CameraLocationDTO locationDTO);

    /**
     * Delete location
     */
    void deleteLocation(Long locationId);

    /**
     * Get locations by building
     */
    List<CameraLocationDTO> getLocationsByBuilding(String building);
}