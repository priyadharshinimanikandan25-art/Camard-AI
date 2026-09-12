package com.example.camard.AI.controller;

import com.example.camard.AI.dto.CameraDTO;
import com.example.camard.AI.enums.CameraStatus;
import com.example.camard.AI.response.ApiResponse;
import com.example.camard.AI.service.CameraService;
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
 * REST Controller for camera management
 */
@RestController
@RequestMapping("/api/cameras")
@RequiredArgsConstructor
@SecurityRequirement(name = "Bearer Authentication")
@Tag(name = "Camera Management", description = "Camera management APIs")
public class CameraController {

    private final CameraService cameraService;

    /**
     * Register a new camera (Admin only)
     */
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Register a new camera")
    public ResponseEntity<ApiResponse<CameraDTO>> registerCamera(@Valid @RequestBody CameraDTO cameraDTO) {
        CameraDTO camera = cameraService.registerCamera(cameraDTO);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Camera registered successfully", camera));
    }

    /**
     * Get all cameras
     */
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'SECURITY')")
    @Operation(summary = "Get all cameras")
    public ResponseEntity<ApiResponse<List<CameraDTO>>> getAllCameras() {
        List<CameraDTO> cameras = cameraService.getAllCameras();
        return ResponseEntity.ok(ApiResponse.success(cameras));
    }

    /**
     * Get camera by ID
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECURITY')")
    @Operation(summary = "Get camera by ID")
    public ResponseEntity<ApiResponse<CameraDTO>> getCameraById(@PathVariable Long id) {
        CameraDTO camera = cameraService.getCameraById(id);
        return ResponseEntity.ok(ApiResponse.success(camera));
    }

    /**
     * Update camera (Admin only)
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update camera")
    public ResponseEntity<ApiResponse<CameraDTO>> updateCamera(
            @PathVariable Long id,
            @Valid @RequestBody CameraDTO cameraDTO) {
        CameraDTO camera = cameraService.updateCamera(id, cameraDTO);
        return ResponseEntity.ok(ApiResponse.success("Camera updated successfully", camera));
    }

    /**
     * Delete camera (Admin only)
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete camera")
    public ResponseEntity<ApiResponse<Void>> deleteCamera(@PathVariable Long id) {
        cameraService.deleteCamera(id);
        return ResponseEntity.ok(ApiResponse.success("Camera deleted successfully"));
    }

    /**
     * Get cameras by status
     */
    @GetMapping("/status/{status}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECURITY')")
    @Operation(summary = "Get cameras by status")
    public ResponseEntity<ApiResponse<List<CameraDTO>>> getCamerasByStatus(@PathVariable CameraStatus status) {
        List<CameraDTO> cameras = cameraService.getCamerasByStatus(status);
        return ResponseEntity.ok(ApiResponse.success(cameras));
    }

    /**
     * Get cameras by building
     */
    @GetMapping("/building/{building}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECURITY')")
    @Operation(summary = "Get cameras by building")
    public ResponseEntity<ApiResponse<List<CameraDTO>>> getCamerasByBuilding(@PathVariable String building) {
        List<CameraDTO> cameras = cameraService.getCamerasByBuilding(building);
        return ResponseEntity.ok(ApiResponse.success(cameras));
    }

    /**
     * Get cameras by department
     */
    @GetMapping("/department/{department}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECURITY', 'HOD')")
    @Operation(summary = "Get cameras by department")
    public ResponseEntity<ApiResponse<List<CameraDTO>>> getCamerasByDepartment(@PathVariable String department) {
        List<CameraDTO> cameras = cameraService.getCamerasByDepartment(department);
        return ResponseEntity.ok(ApiResponse.success(cameras));
    }
}