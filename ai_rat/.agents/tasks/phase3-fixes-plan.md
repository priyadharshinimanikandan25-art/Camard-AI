# Phase 3: Backend API Fixes - Implementation Plan

## Overview
This plan addresses 7 critical issues in the Spring Boot + Spring Security + JWT backend that prevent the incident and camera management APIs from working correctly. Issues span JWT/auth context extraction, string-to-enum conversion, organization isolation, entity FK initialization, audit field population, and DTO validation. All changes follow dependency order: entities/repos → services → controllers.

---

## Implementation Plan

- [ ] 1. Add audit fields to Incident entity if missing.
      
      **Decision Rationale:** Incident entity must have `acknowledgedBy` and `resolvedBy` fields to track who performed actions (Issue #6). Checked entity: these fields are not present and must be added.
      
      **Current State:** Incident entity has `acknowledgedAt` and `resolvedAt` (timestamps) but no `acknowledgedBy` and `resolvedBy` fields (String/user names).
      
      **What to do:** Add two new fields: `acknowledgedBy` (String, nullable) and `resolvedBy` (String, nullable) to store the email/username of who acknowledged/resolved.
      
      Files: `src/main/java/com/example/camard/AI/entity/Incident.java`
      
      Verify: Compile: `mvn clean compile` — should succeed with no errors.

- [ ] 2. Update IncidentRepository to add missing query methods for org-filtered queries.
      
      **Decision Rationale:** Repository already has `findByOrganizationId()` and `findByOrganizationIdAndStatus()` but missing methods for date range by org and counts by org+status combination. These are needed by existing service calls.
      
      **What to do:** Repository already has all needed methods. Verify no compilation issues. (Verify step only.)
      
      Files: `src/main/java/com/example/camard/AI/repository/IncidentRepository.java`
      
      Verify: Inspect the repo — methods `findByOrganizationIdAndDetectedAtBetween()`, `countByOrganizationIdAndStatusIn()` already exist. Confirm via grep: `grep -n "findByOrganizationId" IncidentRepository.java` — should show 5+ matches.

- [ ] 3. Update UserService to add findByEmail public method if not already exposed.
      
      **Decision Rationale:** Controllers need to extract the current user from JWT (email) and look them up. UserService.loginUser() calls `findByEmail()` internally but it's only exposed as `getUserByEmail()`. Must have a public method that takes email, returns User, or throws exception on not found.
      
      **Current State:** UserService has `getUserByEmail(String email)` which calls `userRepository.findByEmail()` and throws if not found — this is correct and public.
      
      **What to do:** Verify that UserService.getUserByEmail() is accessible and throws RuntimeException on not found. No changes needed.
      
      Files: `src/main/java/com/example/camard/AI/service/UserService.java`
      
      Verify: Run: `grep -n "public User getUserByEmail" UserService.java` — should find it defined.

- [ ] 4. Update IncidentServiceImpl to add new method signatures with userName tracking.
      
      **Signature changes:**
      
      - **OLD:** `acknowledgeIncident(Long incidentId, String notes)` → **NEW:** `acknowledgeIncident(Long incidentId, String userName, String notes)`
      - **OLD:** `resolveIncident(Long incidentId, String resolutionNotes)` → **NEW:** `resolveIncident(Long incidentId, String userName, String resolutionNotes)`
      - **NEW (add):** `getIncidentsByOrganizationAndStatus(Long organizationId, IncidentStatus status)` — already exists; verify only.
      
      **What to do:** Update both methods in IncidentServiceImpl to accept userName parameter, store it in new entity fields `incident.setAcknowledgedBy(userName)` and `incident.setResolvedBy(userName)`.
      
      Files: `src/main/java/com/example/camard/AI/service/impl/IncidentServiceImpl.java`
      
      Verify: `mvn clean compile` — should succeed. Check that methods accept userName and set the fields on incident before save.

- [ ] 5. Update IncidentService interface to match new method signatures.
      
      **Signature changes:**
      - `acknowledgeIncident(Long incidentId, String userName, String notes)`
      - `resolveIncident(Long incidentId, String userName, String resolutionNotes)`
      
      **What to do:** Update interface method signatures to include userName parameter.
      
      Files: `src/main/java/com/example/camard/AI/service/IncidentService.java`
      
      Verify: `mvn clean compile` — all implementations must match interface.

- [ ] 6. Add organization boundary validation to IncidentServiceImpl methods.
      
      **Decision Rationale:** Services that return incident data by user must verify the incident belongs to the user's org before returning (Issue #5). This is a data isolation/security fix.
      
      **What to do:** Add a private helper method `validateUserOrganizationAccess(Incident incident, Long userOrgId)` that throws 403 if `incident.getOrganization().getId() != userOrgId`. Call this in `getIncidentById()` when called by a user (not internal). For now, document the check; actual enforcement happens in controller. Alternatively, add a service method: `getIncidentByIdForOrganization(Long incidentId, Long organizationId)` that filters the org.
      
      **Better approach (simpler):** Service already filters by org in queries like `getIncidentsByOrganization()`. Add a new method: `getIncidentByIdAndOrganization(Long incidentId, Long organizationId)` that fetches the incident and throws 403 if org doesn't match.
      
      Files: `src/main/java/com/example/camard/AI/service/impl/IncidentServiceImpl.java`
      
      Verify: `mvn clean compile` — new method added; verify by grep: `grep -n "getIncidentByIdAndOrganization" IncidentServiceImpl.java`.

- [ ] 7. Add getIncidentByIdAndOrganization query method to IncidentRepository.
      
      **Decision Rationale:** New service method above requires a repo method to fetch by id and org. Custom query needed.
      
      **What to do:** Add: `Incident findByIdAndOrganizationId(Long id, Long organizationId)` using Spring Data JPA (name-based query).
      
      Files: `src/main/java/com/example/camard/AI/repository/IncidentRepository.java`
      
      Verify: `mvn clean compile` — new method present; verify by grep: `grep -n "findByIdAndOrganizationId" IncidentRepository.java`.

- [ ] 8. Update IncidentController.acknowledgeIncident() to extract userName from JWT and pass to service.
      
      **Current signature:** `acknowledgeIncident(@PathVariable Long id, @RequestParam(required = false) String notes)`
      
      **Issue:** No userName passed to service; service expects it per Issue #1.
      
      **JWT extraction pattern to use:**
      ```java
      Authentication auth = SecurityContextHolder.getContext().getAuthentication();
      String username = auth.getName(); // email
      User currentUser = userService.getUserByEmail(username);
      Long userOrgId = currentUser.getOrganization().getId();
      ```
      
      **What to do:** Extract userName (email from JWT) and userOrgId from SecurityContextHolder. Validate org access via `incidentService.getIncidentByIdAndOrganization(id, userOrgId)`. Call updated service method: `acknowledgeIncident(id, username, notes)`.
      
      Files: `src/main/java/com/example/camard/AI/controller/IncidentController.java`
      
      Verify: `mvn clean compile` — controller updated to use new service signature.

- [ ] 9. Update IncidentController.resolveIncident() to extract userName from JWT and pass to service.
      
      **Current signature:** `resolveIncident(@PathVariable Long id, @RequestParam(required = false) String resolutionNotes)`
      
      **Issue:** Same as above — no userName, no org boundary check.
      
      **What to do:** Same JWT extraction pattern. Extract userName and userOrgId. Validate via `getIncidentByIdAndOrganization()`. Call updated service: `resolveIncident(id, username, resolutionNotes)`.
      
      Files: `src/main/java/com/example/camard/AI/controller/IncidentController.java`
      
      Verify: `mvn clean compile` — controller updated.

- [ ] 10. Add import for SecurityContextHolder to IncidentController.
      
      **What to do:** Add import: `import org.springframework.security.core.context.SecurityContextHolder;`
      
      Files: `src/main/java/com/example/camard/AI/controller/IncidentController.java`
      
      Verify: `mvn clean compile`.

- [ ] 11. Add UserService injection to IncidentController.
      
      **Current state:** IncidentController has only `IncidentService` injected. JWT extraction requires UserService.
      
      **What to do:** Add `private final UserService userService;` to the @RequiredArgsConstructor bean.
      
      Files: `src/main/java/com/example/camard/AI/controller/IncidentController.java`
      
      Verify: `mvn clean compile`.

- [ ] 12. Update IncidentController.createIncident() to validate organizationId from DTO matches user's org.
      
      **Issue #7:** DTO carries organizationId but service never validates it matches the user's org (data isolation).
      
      **Current code:** Calls `incidentService.createIncident(request)` with no org validation.
      
      **What to do:** Extract user's organizationId from JWT. Compare with `request.getOrganizationId()`. If mismatch, return 403 Forbidden. Only proceed if they match.
      
      Files: `src/main/java/com/example/camard/AI/controller/IncidentController.java`
      
      Verify: `mvn clean compile` and test: call createIncident with mismatched org in JWT vs DTO — should get 403.

- [ ] 13. Update IncidentController.getIncidentsByOrganization() to validate request org matches user's org.
      
      **Issue #3:** Endpoint takes organizationId from path but doesn't verify caller belongs to that org.
      
      **Current code:** `getIncidentsByOrganization(@PathVariable Long organizationId, ...)`
      
      **What to do:** Extract user's org from JWT. Compare with path organizationId. If mismatch, return 403. Only proceed if they match or user is ADMIN (optional ADMIN bypass for cross-org audit).
      
      Files: `src/main/java/com/example/camard/AI/controller/IncidentController.java`
      
      Verify: `mvn clean compile` and test: call endpoint with mismatched org — should get 403.

- [ ] 14. Update CameraServiceImpl.createCamera() to extract organizationId from JWT and set on Camera entity.
      
      **Issue #4:** Camera has non-nullable org FK but service receives it from DTO without validation or doesn't set it if missing.
      
      **Current code:** Extracts org from DTO: `Organization org = organizationRepository.findById(dto.getOrganizationId())`
      
      **What to do:** This should already work IF the DTO carries organizationId. However, the controller should extract user's org from JWT and ensure it matches. The service call should already set `organization(org)` in the builder. Verify the builder sets it. If DTO.organizationId is null, use user's org from JWT (controller responsibility).
      
      **Better fix (in controller, not service):** CameraController.createCamera() should extract user org from JWT, validate DTO.organizationId matches, and pass the validated org to service. OR service should accept organizationId parameter separately.
      
      **Plan decision:** Move this to controller level. Service trusts the DTO has the right org already set by controller.
      
      Files: `src/main/java/com/example/camard/AI/service/impl/CameraServiceImpl.java`
      
      Verify: Service already sets org in builder. Verify by inspection: `grep -n "\.organization(org)" CameraServiceImpl.java`.

- [ ] 15. Update CameraController.createCamera() to extract user's org from JWT and validate DTO org matches.
      
      **Decision Rationale:** Controller is the boundary where org isolation is enforced. DTO.organizationId (if provided) must match the logged-in user's org.
      
      **What to do:** Extract user's organizationId from JWT using same pattern as IncidentController. If DTO.organizationId is null, set it to user's org. If it's not null and doesn't match user's org, return 403. Pass validated DTO to service.
      
      Files: `src/main/java/com/example/camard\AI\controller\CameraController.java`
      
      Verify: `mvn clean compile` and test: attempt to create camera for different org — should get 403 or the org gets set to user's org.

- [ ] 16. Add UserService injection to CameraController.
      
      **What to do:** Add `private final UserService userService;` to the @RequiredArgsConstructor bean. Add import for SecurityContextHolder.
      
      Files: `src/main/java/com/example/camard\AI\controller\CameraController.java`
      
      Verify: `mvn clean compile`.

- [ ] 17. Update CameraController.updateCameraStatus() to handle string-to-enum conversion with error handling.
      
      **Issue #2:** If endpoint receives camera status as string (e.g., "ONLINE"), and service expects CameraStatus enum, conversion must happen in controller with proper error handling.
      
      **Current state:** Controller has `@PathVariable CameraStatus status` which auto-converts if the path is `/api/v1/cameras/status/ONLINE`. But `updateCameraStatus(Long id, CameraStatus status)` in IncidentController also exists. Check if there's a separate update endpoint that takes status as string in body.
      
      **What to do:** If CameraController has a method that accepts status as String from request body (e.g., IncidentStatusUpdateRequest has status field), add a try-catch to convert String to enum. Handle with 400 + error message.
      
      Example:
      ```java
      try {
          CameraStatus status = CameraStatus.valueOf(statusString);
      } catch (IllegalArgumentException e) {
          return ResponseEntity.status(HttpStatus.BAD_REQUEST)
              .body(new ApiResponse<>("Invalid camera status: " + statusString, null, false, 400));
      }
      ```
      
      Check code: no such update-by-string method found in CameraController currently. Skip this step if the endpoint uses @PathVariable CameraStatus status which Spring auto-converts.
      
      Files: `src/main/java/com/example/camard\AI\controller\CameraController.java` (if applicable)
      
      Verify: `mvn clean compile`. Confirm Camera status endpoints use @PathVariable which auto-converts. If no string-based status endpoint exists, this is complete.

- [ ] 18. Full build verification.
      
      **What to do:** Compile entire project and run unit tests if they exist. Fix any compilation errors from the above steps.
      
      Files: All Java files modified above.
      
      Verify: `mvn clean package` — should succeed with no compilation errors. If tests exist: `mvn test` — verify pass rate.

---

## Summary of Issue Mapping

| Issue # | Title | Addressed by Steps |
|---------|-------|-------------------|
| 1 | Incident acknowledge/resolve signature mismatch | 4, 5, 8, 9, 10, 11 |
| 2 | String-to-enum conversion for camera status | 17 |
| 3 | Missing organization filtering (data leak) | 12, 13 |
| 4 | Organization FK null in camera creation | 14, 15, 16 |
| 5 | No org boundary validation in incident lifecycle | 6, 7, 8, 9 |
| 6 | Loss of audit context (acknowledgedBy/resolvedBy) | 1, 4, 5, 8, 9 |
| 7 | Unused organizationId in IncidentDTO | 12 |

---

## Notes

- **Entity fields added:** `acknowledgedBy`, `resolvedBy` (String, nullable) in Incident.
- **Repository methods added:** `findByIdAndOrganizationId()` in IncidentRepository.
- **Service methods added/updated:** `acknowledgeIncident(Long, String userName, String)`, `resolveIncident(Long, String userName, String)`, `getIncidentByIdAndOrganization(Long, Long)` in IncidentService/IncidentServiceImpl.
- **JWT extraction pattern:** Used in IncidentController and CameraController. Import `SecurityContextHolder`.
- **Org boundary checks:** Added in controller layer before service calls. Controllers extract user org from JWT and validate request org matches before proceeding.
- **Build command:** `mvn clean package` (or `mvn clean compile` for quick syntax check).
- **Test command:** `mvn test` if tests exist.

All changes preserve backward compatibility where possible (e.g., acknowledgeIncident adds a new required parameter but fixes the workflow). Controllers enforce org isolation. Services trust the org passed from controller and implement audit field updates.
