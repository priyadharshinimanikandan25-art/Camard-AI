package com.example.camard.AI.controller;

import com.example.camard.AI.dto.CameraLocationDTO;
import com.example.camard.AI.response.ApiResponse;
import com.example.camard.AI.service.CameraLocationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * REST Controller for camera location management
 */
@RestController
@RequestMapping("/api/locations")
@RequiredArgsConstructor
@SecurityRequirement(name = "Bearer Authentication")
@Tag(name = "Camera Location", description = "Camera location management APIs")
public class CameraLocationController {

    private final CameraLocationService locationService;

    /**
     * Create a new location (Admin only)
     */
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create a new camera location")
    public ResponseEntity<ApiResponse<CameraLocationDTO>> createLocation(@Valid @RequestBody CameraLocationDTO locationDTO) {
        CameraLocationDTO location = locationService.createLocation(locationDTO);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Location created successfully", location));
    }

    /**
     * Get all locations
     */
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'SECURITY')")
    @Operation(summary = "Get all camera locations")
    public ResponseEntity<ApiResponse<List<CameraLocationDTO>>> getAllLocations() {
        List<CameraLocationDTO> locations = locationService.getAllLocations();
        return ResponseEntity.ok(ApiResponse.success(locations));
    }

    /**
     * Get location by ID
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECURITY')")
    @Operation(summary = "Get location by ID")
    public ResponseEntity<ApiResponse<CameraLocationDTO>> getLocationById(@PathVariable Long id) {
        CameraLocationDTO location = locationService.getLocationById(id);
        return ResponseEntity.ok(ApiResponse.success(location));
    }

    /**
     * Update location (Admin only)
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update location")
    public ResponseEntity<ApiResponse<CameraLocationDTO>> updateLocation(
            @PathVariable Long id,
            @Valid @RequestBody CameraLocationDTO locationDTO) {
        CameraLocationDTO location = locationService.updateLocation(id, locationDTO);
        return ResponseEntity.ok(ApiResponse.success("Location updated successfully", location));
    }

    /**
     * Delete location (Admin only)
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete location")
    public ResponseEntity<ApiResponse<Void>> deleteLocation(@PathVariable Long id) {
        locationService.deleteLocation(id);
        return ResponseEntity.ok(ApiResponse.success("Location deleted successfully"));
    }

    /**
     * Get locations by building
     */
    @GetMapping("/building/{building}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECURITY')")
    @Operation(summary = "Get locations by building")
    public ResponseEntity<ApiResponse<List<CameraLocationDTO>>> getLocationsByBuilding(@PathVariable String building) {
        List<CameraLocationDTO> locations = locationService.getLocationsByBuilding(building);
        return ResponseEntity.ok(ApiResponse.success(locations));
    }
}