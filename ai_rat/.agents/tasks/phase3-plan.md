# Phase 3 Implementation Plan: Backend API Completion

## Investigation Summary

### Current State Analysis
- **Project**: Spring Boot backend for Camard AI (security/incident management system)
- **Phases Completed**: Phase 1 (JWT Auth) and Phase 2 (Organization Management)
- **Current Issue**: Phase 3 controllers exist but service method signatures don't match controller expectations
- **Architecture**: RESTful API with multi-tenancy support (organizationId-based filtering)

### Controllers Examined
1. **IncidentController** (src/main/java/com/example/camard/AI/controller/IncidentController.java)
   - Endpoint: POST /api/v1/incidents/{id}/acknowledge
   - Endpoint: POST /api/v1/incidents/{id}/resolve
   - Endpoint: POST /api/v1/incidents/{id}/start-investigation
   - Endpoint: PUT /api/v1/incidents/{id}/status (with IncidentStatusUpdateRequest)

2. **CameraController** (src/main/java/com/example/camard/AI/controller/CameraController.java)
   - Endpoint: PUT /api/v1/cameras/{id}/status (passing CameraStatus enum)
   - Calls: getCamerasByOrganizationId(), testConnection(), getCamerasByLocationId()

### Services Examined
1. **IncidentService** (interface + impl)
2. **CameraService** (interface + impl)
3. **Repositories**: IncidentRepository, CameraRepository

### DTOs/Request/Response Objects
- **IncidentStatusUpdateRequest**: Request body for status updates
- **IncidentResponse**: Response DTO with full incident details
- **CameraDTO**: Transfer object for cameras
- **CameraTestResponse**: Response from connection test

---

## Issues Identified

### Issue 1: IncidentService Missing Method Signature
**Location**: src/main/java/com/example/camard/AI/service/IncidentService.java

**Current State**: 
- Method `acknowledgeIncident(Long incidentId, String notes)` exists (line 99)
- Method `resolveIncident(Long incidentId, String resolutionNotes)` exists (line 109)

**Controller Calls**:
- IncidentController calls `incidentService.acknowledgeIncident(id, notes)` at line 254
- IncidentController calls `incidentService.resolveIncident(id, resolutionNotes)` at line 321
- IncidentController calls `incidentService.updateIncidentStatus(id, request)` at line 218

**Status**: ✅ SIGNATURES ARE CORRECT - No changes needed

---

### Issue 2: CameraService Missing updateCameraStatus Signature
**Location**: 
- Interface: src/main/java/com/example/camard/AI/service/CameraService.java
- Implementation: src/main/java/com/example/camard/AI/service/impl/CameraServiceImpl.java (line 135)

**Current Signature**: 
```java
Camera updateCameraStatus(Long id, CameraStatus status)
```

**Controller Call** (CameraController.java - line 103):
```java
@RequestParam String status
Camera camera = cameraService.updateCameraStatus(id, status);
```

**Problem**: Controller passes String but service expects CameraStatus enum

**Fix Needed**: 
- Add overload: `Camera updateCameraStatus(Long id, String status)` in interface
- Implement conversion: String → CameraStatus enum in CameraServiceImpl

---

### Issue 3: CameraService Missing Methods
**Location**: src/main/java/com/example/camard/AI/service/CameraService.java

**Missing Methods Called by Controller**:
1. `testConnection(Long cameraId)` - Line in CameraController.java ~165
2. `getCamerasByOrganizationId(Long organizationId)` - Line in CameraController.java ~82
3. `getCamerasByLocationId(Long locationId)` - Line in CameraController.java ~192

**Fix Needed**: Add these 3 methods to CameraService interface (already implemented in impl)

---

### Issue 4: CameraRepository Missing Methods
**Location**: src/main/java/com/example/camard/AI/repository/CameraRepository.java

**Methods Called by CameraServiceImpl but Missing in Repository**:
1. `findByOrganizationId(Long organizationId)` - Used in CameraServiceImpl line 116
2. `findByLocationId(Long locationId)` - Used in CameraServiceImpl line 121

**Fix Needed**: Add these two query methods to repository interface with proper JPA derivation

---

### Issue 5: IncidentDTO Missing detectedAt Field
**Location**: src/main/java/com/example/camard/AI/dto/IncidentDTO.java

**Current Fields**: id, cameraId, organizationId, incidentType, description, detectedObject, riskLevel, riskScore, status, location, imageUrl, videoUrl, notes

**Missing Field**: `detectedAt` (LocalDateTime)

**Entity Reference**: Incident.java has `detectedAt` field at line 56
**DTO Usage**: IncidentServiceImpl createIncident() method uses `dto.getDetectedAt()` at line 41

**Fix Needed**: Add `LocalDateTime detectedAt` field with getter/setter

---

### Issue 6: Multi-Tenancy Filtering Not Complete
**Repositories with Org Support**:
- IncidentRepository: ✅ Has org-filtered methods
- CameraRepository: ✅ Has org-filtered methods  

**Services**: 
- IncidentServiceImpl: ✅ Uses org-filtered queries
- CameraServiceImpl: ✅ Uses org-filtered queries

**Status**: ✅ FILTERING IS IMPLEMENTED - No changes needed

---

### Issue 7: IncidentController References Missing Incident Fields
**Fields Referenced in mapIncidentToResponse()** (IncidentController.java ~300):
- ✅ `incident.getSeverity()` - Exists (line 57, Severity enum)
- ✅ `incident.getConfidence()` - Exists (line 61, Double field)
- ✅ `incident.getAssignedUser()` - Exists (line 87, many-to-one to User)
- ✅ `incident.getLlmSummary()` - Exists (line 91, TEXT field)

**Status**: ✅ ALL FIELDS EXIST - No changes needed

---

## Exact Changes Required

### Change 1: Add CameraRepository Methods
**File**: src/main/java/com/example/camard/AI/repository/CameraRepository.java
**Action**: Add two query method declarations
**Lines**: After line 26 (after existing methods)

```java
List<Camera> findByOrganizationId(Long organizationId);

List<Camera> findByLocationId(Long locationId);
```

**Reason**: CameraServiceImpl calls these methods but they don't exist in repository

---

### Change 2: Add CameraService Interface Methods
**File**: src/main/java/com/example/camard/AI/service/CameraService.java
**Action**: Add missing methods to interface
**Lines**: After line 35 (after updateCameraStatus)

```java
/**
 * Update camera status with String parameter (accepts ACTIVE, INACTIVE, MAINTENANCE, OFFLINE)
 * Controller passes String which must be converted to enum
 */
Camera updateCameraStatus(Long id, String status);

/**
 * Test camera connection (already implemented, just needs interface declaration)
 */
CameraTestResponse testConnection(Long cameraId);

/**
 * Get cameras by organization ID for multi-tenant isolation
 */
List<Camera> getCamerasByOrganizationId(Long organizationId);

/**
 * Get cameras by location ID
 */
List<Camera> getCamerasByLocationId(Long locationId);
```

**Reason**: These methods exist in impl but interface is missing declarations

---

### Change 3: Update CameraServiceImpl updateCameraStatus
**File**: src/main/java/com/example/camard/AI/service/impl/CameraServiceImpl.java
**Action**: Add overload method for String parameter with enum conversion
**Location**: After existing updateCameraStatus(Long id, CameraStatus status) at line ~135

```java
@Override
public Camera updateCameraStatus(Long id, String status) {
    try {
        CameraStatus cameraStatus = CameraStatus.valueOf(status.toUpperCase());
        return updateCameraStatus(id, cameraStatus);
    } catch (IllegalArgumentException e) {
        throw new RuntimeException("Invalid camera status: " + status);
    }
}
```

**Reason**: Controller passes String from query parameter, but service expects enum

---

### Change 4: Add detectedAt to IncidentDTO
**File**: src/main/java/com/example/camard/AI/dto/IncidentDTO.java
**Action**: Add field before line 27 (after other fields)

```java
private LocalDateTime detectedAt;
```

**Add import**:
```java
import java.time.LocalDateTime;
```

**Reason**: IncidentServiceImpl reads `dto.getDetectedAt()` at line 41; Lombok @Data generates getter/setter

---

### Change 5: Verify Incident Entity Has All Required Fields
**File**: src/main/java/com/example/camard/AI/entity/Incident.java
**Status**: ✅ VERIFIED - All required fields exist:
- ✅ id (line 30)
- ✅ camera (line 33, ManyToOne FK)
- ✅ organization (line 37, ManyToOne FK)
- ✅ incidentType (line 41, Enum)
- ✅ detectedObject (line 45)
- ✅ riskLevel (line 49, Enum)
- ✅ riskScore (line 58, Double)
- ✅ severity (line 54, Severity enum with default MEDIUM)
- ✅ confidence (line 61, Double)
- ✅ description (line 44)
- ✅ status (line 65, Enum with default NEW)
- ✅ imageUrl (line 73)
- ✅ videoUrl (line 77)
- ✅ detectedAt (line 81, required field)
- ✅ acknowledgedAt (line 85)
- ✅ resolvedAt (line 89)
- ✅ assignedUser (line 92, ManyToOne to User)
- ✅ notes (line 96)
- ✅ llmSummary (line 99, TEXT field)
- ✅ createdAt (line 103, CreationTimestamp)
- ✅ updatedAt (line 106, UpdateTimestamp)

**Action**: None - all fields verified as present

---

## Build & Test Strategy

### Build Command
```bash
cd c:\Users\PRIYA DHARSHINI\Downloads\camard AI\ai_rat
mvn clean compile
```

### Test Command
```bash
mvn test
mvn verify
```

### Manual Testing (After Build Success)
1. Start backend on port 8080
2. Create incident via POST /api/v1/incidents
3. Test acknowledge: POST /api/v1/incidents/{id}/acknowledge?notes=test
4. Test resolve: POST /api/v1/incidents/{id}/resolve?resolutionNotes=test
5. Test camera status: PUT /api/v1/cameras/{id}/status?status=ACTIVE

---

## All Callers of Modified Methods

### updateCameraStatus Callers:
1. **CameraController.java** line ~103 (via queryParam String)

### updateCameraStatus New Overload Callers (will use):
1. CameraServiceImpl internal calls (converting String to enum)

### acknowledgeIncident Callers (signature correct):
1. IncidentController.java line 254

### resolveIncident Callers (signature correct):
1. IncidentController.java line 321

### testConnection Callers (needs interface declaration):
1. CameraController.java line ~165

### getCamerasByOrganizationId Callers (needs interface declaration):
1. CameraController.java line ~82

### getCamerasByLocationId Callers (needs interface declaration):
1. CameraController.java line ~192

---

## Summary of Changes

| Component | Change | Lines | Type | Priority |
|-----------|--------|-------|------|----------|
| CameraRepository | Add 2 query methods (findByOrganizationId, findByLocationId) | After line 26 | Method Addition | HIGH |
| CameraService | Add 4 interface methods | After line 35 | Method Addition | HIGH |
| CameraServiceImpl | Add updateCameraStatus(Long, String) overload | ~145 | Method Addition | HIGH |
| IncidentDTO | Add detectedAt field | Before line 27 | Field Addition | MEDIUM |
| Incident Entity | VERIFIED - all fields exist | N/A | Verification ✅ | N/A |

---

## Known Constraints

1. **Breaking Changes**: None - only adding new methods/fields, not removing
2. **Database Migration**: No schema changes for Phase 3 (all fields already exist in entities)
3. **Dependencies**: No new dependencies required
4. **Spring Security**: All endpoints have @PreAuthorize already configured
5. **Multi-Tenancy**: Organization filtering is already implemented in repos

---

## Next Steps for Implementation

1. Add methods to CameraRepository interface
2. Update CameraService interface (add 4 methods)
3. Add String overload in CameraServiceImpl for updateCameraStatus
4. Add detectedAt field to IncidentDTO
5. Verify Incident entity has severity, confidence, llmSummary, assignedUser fields
6. Run `mvn clean compile` to verify no errors
7. Run unit tests
8. Start backend and test APIs manually

