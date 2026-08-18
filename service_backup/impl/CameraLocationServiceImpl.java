package com.example.camard.AI.service.impl;

import com.example.camard.AI.dto.CameraLocationDTO;
import com.example.camard.AI.entity.CameraLocation;
import com.example.camard.AI.exception.ResourceNotFoundException;
import com.example.camard.AI.mapper.CameraLocationMapper;
import com.example.camard.AI.repository.CameraLocationRepository;
import com.example.camard.AI.service.CameraLocationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Implementation of CameraLocationService
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class CameraLocationServiceImpl implements CameraLocationService {

    private final CameraLocationRepository locationRepository;
    private final CameraLocationMapper locationMapper;

    @Override
    @Transactional
    public CameraLocationDTO createLocation(CameraLocationDTO locationDTO) {
        log.info("Creating new location in building: {}", locationDTO.getBuilding());
        CameraLocation location = locationMapper.toEntity(locationDTO);
        location = locationRepository.save(location);
        log.info("Location created successfully with ID: {}", location.getId());
        return locationMapper.toDTO(location);
    }

    @Override
    public List<CameraLocationDTO> getAllLocations() {
        log.info("Fetching all locations");
        return locationRepository.findAll().stream()
                .map(locationMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public CameraLocationDTO getLocationById(Long locationId) {
        log.info("Fetching location by ID: {}", locationId);
        CameraLocation location = locationRepository.findById(locationId)
                .orElseThrow(() -> new ResourceNotFoundException("Location", "id", locationId));
        return locationMapper.toDTO(location);
    }

    @Override
    @Transactional
    public CameraLocationDTO updateLocation(Long locationId, CameraLocationDTO locationDTO) {
        log.info("Updating location with ID: {}", locationId);
        CameraLocation location = locationRepository.findById(locationId)
                .orElseThrow(() -> new ResourceNotFoundException("Location", "id", locationId));

        locationMapper.updateEntityFromDTO(location, locationDTO);
        location = locationRepository.save(location);
        log.info("Location updated successfully");
        return locationMapper.toDTO(location);
    }

    @Override
    @Transactional
    public void deleteLocation(Long locationId) {
        log.info("Deleting location with ID: {}", locationId);
        CameraLocation location = locationRepository.findById(locationId)
                .orElseThrow(() -> new ResourceNotFoundException("Location", "id", locationId));
        locationRepository.delete(location);
        log.info("Location deleted successfully");
    }

    @Override
    public List<CameraLocationDTO> getLocationsByBuilding(String building) {
        log.info("Fetching locations by building: {}", building);
        return locationRepository.findByBuilding(building).stream()
                .map(locationMapper::toDTO)
                .collect(Collectors.toList());
    }
}