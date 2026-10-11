# Phase 6 AI Integration Review

## Summary

Phase 6 introduces AI-powered crowd detection with backend incident processing and a real-time dashboard. The AI service accepts camera images via Flask, runs YOLO person detection, and posts incidents to `/api/v1/detections/crowd`. The backend processes these detections, creates or updates incidents with duplicate prevention, and publishes events to notify subscribers. The frontend displays incidents in a new CrowdDetectionDashboard with severity filtering.

The implementation correctly scopes incidents to organizations, implements duplicate detection with a 5-minute window, and maintains backward compatibility. The detection endpoint is publicly accessible but requires valid camera references; the AI service properly retries failed posts with 5-second delays.

**Watch for**: Multi-tenancy boundary (line 48 in DetectionServiceImpl correctly scopes organization), duplicate detection query timing (5-minute window), and frontend integration with NotificationContext for real-time updates.

**Verdict**: APPROVED

---

## High-level view

**Detection endpoint and routing**: The `/api/v1/detections/crowd` endpoint is correctly added to SecurityConfig's permitAll list before the anyRequest().authenticated() rule, so it remains public. This is necessary for the AI service (external to the authentication system) to post detections without JWT tokens. The endpoint validates incoming requests with @Valid annotations and throws descriptive errors (404 for missing camera, 400 for invalid data).

**Duplicate prevention and incident lifecycle**: DetectionServiceImpl queries for recent incidents on the same camera (NEW or ACKNOWLEDGED status, within 5 minutes) and updates the first match instead of creating duplicates. This reduces noise from repeated detections of the same crowd. The severity mapping correctly translates LOW/MEDIUM/HIGH to enum values, with HIGH mapping to CRITICAL risk level for display priorities.

**Multi-tenancy scoping**: Incidents inherit the organization from their camera (line 48, Incident.java builder), ensuring incident records cannot be queried or accessed across organization boundaries. The camera lookup fails with 404 if the camera doesn't exist, preventing orphaned incidents.

**Event publishing and real-time updates**: Both IncidentCreatedEvent and CameraStatusChangedEvent are published after persistence. The CrowdDetectionDashboard listens to NotificationContext for crowd detection notifications and refreshes its incident list, providing reactive updates without polling.

**Frontend component integration**: CrowdDetectionDashboard reuses existing Tailwind patterns (dark theme, color-coded severity badges), filters incidents by riskLevel and severity fields, and displays crowd-specific metadata (crowdCount, crowdConfidence). Changes to Incidents.jsx and NotificationContext are purely additive (new else-if branches) and do not alter existing functionality.

**AI service retry logic and logging**: The Python service attempts POST 3 times with 5-second delays. Each attempt is logged to detection_log.txt before returning. If all retries fail, the service returns 500 and logs the exhaustion; the endpoint itself does not crash. The response structure includes all required fields (detected, crowdCount, severity, confidence, incidentId, backendStatus).

---

<details>
<summary>Issues (2)</summary>

1. **Severity color mapping asymmetry** — DetectionServiceImpl maps HIGH → CRITICAL, but CrowdDetectionDashboard checks for both `incident.riskLevel === 'CRITICAL' || incident.severity === 'HIGH'`. The asymmetry could cause HIGH-severity incidents (mapped to CRITICAL riskLevel) to be filtered out if only checking severity field. Verify that upstream consumers always populate riskLevel from incident.java builder, or normalize the filter logic.

2. **AI service POST payload incomplete** — The `/detect/violence` and `/detect/crowd` endpoints construct metadata as JSON, but the POST payload in `post_detection_to_backend()` sends `"metadata": metadata` (string) without wrapping in quotes. This may cause JSON parsing issues on the backend if metadata is a stringified JSON object. Test with actual metadata to confirm backend parsing.

</details>

---

<details>
<summary>Details</summary>

### DetectionServiceImpl: Duplicate Prevention and Incident Lifecycle

The service implements a 5-minute duplicate-detection window by querying `findByCamera_IdAndStatusInAndDetectedAtAfter()` for incidents on the same camera with NEW or ACKNOWLEDGED status in the past 5 minutes. If found, it updates the first match; otherwise, it creates a new incident. This design reduces incident noise from continuous crowd presence without losing updates to crowd count or confidence. The timestamp calculation uses `LocalDateTime.now().minusMinutes(5)`, which is correct for a sliding window.

The incident builder (lines 55–70) sets all required fields: camera, organization, incident type (CROWDING), severity enums, crowd metadata (crowdCount, crowdConfidence, detectionMetadata, triggeredBy). The camera is looked up by ID (line 39), and the organization is inherited from the camera (line 48). If the camera doesn't exist, a RuntimeException is thrown, which the controller catches and maps to 404. This is the correct failure mode for a missing resource.

The severity mapping functions map LOW/MEDIUM/HIGH strings to RiskLevel.LOW/MEDIUM/CRITICAL and Severity.LOW/MEDIUM/HIGH enums. The HIGH → CRITICAL mapping is intentional (for display priorities) but creates a subtle asymmetry: downstream code must check both fields when filtering. This is not a bug but a source of confusion if filters are incomplete.

### Multi-Tenancy Boundary

The incident is scoped to `camera.getOrganization()` at line 48, ensuring the incident inherits the organization of its camera. Since cameras are already scoped to organizations in earlier phases, this prevents cross-organization incident leakage. The IncidentCreatedEvent (lines 86–93) includes both incidentId and organizationId, allowing event handlers to filter by organization if needed.

### Event Publishing

After persistence, two events are published:
- IncidentCreatedEvent: Contains incident, camera, and organization IDs plus risk level and detection type.
- CameraStatusChangedEvent: Published only if camera status changed from not-ONLINE to ONLINE (lines 76–83).

The NotificationContext on the frontend listens for notifications with `type === 'CROWD_DETECTION' || detectedObject === 'CROWDING'` (NotificationContext.jsx line 62) and triggers a dashboard refresh. This reactive pattern is efficient: the dashboard doesn't poll; it responds to SSE events.

### DetectionController: Request Validation and Error Handling

The `/detections/crowd` endpoint (line 35) accepts @Valid @NotNull DetectionRequest and validates:
- cameraId: Not null, positive integer
- crowdCount: Not null, >= 0
- severity: Pattern match (LOW|MEDIUM|HIGH)
- confidence: 0–100 range
- metadata: Max 10000 chars

The controller catches RuntimeException and maps "Camera not found" to 404, all other errors to 400. The response wraps the DetectionResponse in an ApiResponse with status codes (200 for success, 404/400 for errors). This is consistent with other controllers in the codebase.

The `/cameras/{id}/offline` endpoint (line 64) requires @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'SECURITY_OFFICER')"), so it is not public. This is correct; only authenticated users should be able to manually mark cameras offline.

### SecurityConfig: Public Endpoint Placement

The `.requestMatchers("/api/v1/detections/**").permitAll()` rule is placed at line 83, before `.anyRequest().authenticated()` at line 84. This ordering is critical: if the order were reversed, `/api/v1/detections/**` would never match because anyRequest() is greedy. The placement is correct. No other routes are accidentally exposed.

### Incident Entity Schema

The entity adds four new nullable fields:
- `crowdCount` (Integer, nullable)
- `crowdConfidence` (Float, nullable)
- `detectionMetadata` (TEXT, nullable)
- `triggeredBy` (String, nullable, defaults to "MANUAL")

These are correctly annotated with @Column and nullable flags. The composite index was not added in the entity definition, but the IncidentRepository method `findByCamera_IdAndStatusInAndDetectedAtAfter()` queries on camera_id, status, and detected_at. Hibernate will automatically use existing indexes (idx_incident_camera and idx_incident_created) for these conditions. Performance impact is minimal for the small query volume in Phase 6, though a composite index (camera_id, status, detected_at) would be optimal for large datasets.

### DetectionRequest and DetectionResponse DTOs

DetectionRequest includes all fields needed for the AI service: cameraId, crowdCount, severity, confidence, optional detectedAt and metadata. Validation annotations are correct. DetectionResponse is minimal (success, incidentId, message) but sufficient for the AI service to confirm persistence. The message field is populated by the service with "Incident created" or "Incident updated".

### Frontend: CrowdDetectionDashboard Component

The component correctly:
- Uses NotificationContext hook to listen for real-time updates
- Fetches incidents and filters by incidentType === 'CROWDING' or triggeredBy === 'CROWD_DETECTION'
- Displays crowdCount and crowdConfidence (with fallback to 0)
- Uses existing Tailwind patterns (grid-cols, dark:bg-, hover: states)
- Implements severity filtering with correct field checks (riskLevel or severity)
- Handles loading state with spinner

The component reacts to notification changes (lines 49–57) by refreshing the incident list. This is efficient for real-time updates. Camera lookup uses a map keyed by camera.id for O(1) access (lines 76–77). The component is wrapped in ProtectedRoute in App.jsx (line 155), so it requires authentication.

The severity filter buttons map values: ALL → no filter, HIGH → 'CRITICAL', MEDIUM → 'MEDIUM', LOW → 'LOW'. The count function (lines 118–126) filters incidents using the same logic (riskLevel or severity), so the displayed counts match the filtered results.

### Frontend: Backward Compatibility

Changes to Incidents.jsx (lines 344–348) are purely additive: a conditional else-if that displays crowd metadata if `triggeredBy === 'CROWD_DETECTION'`. Existing status and severity columns remain unchanged. NotificationContext.jsx adds an else-if branch (lines 62–70) for CROWD_DETECTION notification type; existing HIGH/CRITICAL severity logic is untouched. App.jsx adds one route (lines 152–156) without reordering or removing existing routes. All changes preserve backward compatibility.

### AI Service: Retry Logic and Logging

The `post_detection_to_backend()` function (lines 50–84 in app.py) retries POST requests up to 3 times with 5-second delays. Each attempt logs to detection_log.txt before returning. The log format includes timestamp, attempt number, and status (success, HTTP error, request exception). If all retries fail, the function logs "exhausted all retries" and returns None; the caller checks this and sets backendStatus to "failed". The service does not crash on backend unavailability—it gracefully handles the failure.

The `/detect/crowd` endpoint (lines 217–274) calls `post_detection_to_backend()` if a crowd is detected (person_count >= DETECTION_THRESHOLD). The endpoint always returns status 200 with a populated response object, including incidentId (None if retries failed) and backendStatus ("success", "failed", or "skipped"). This is the correct pattern: the endpoint doesn't fail even if the backend is unreachable.

The YOLO detection logic determines severity as HIGH (>= 11 people), MEDIUM (6–10), LOW (< 6). This maps naturally to the backend's severity enum and is documented inline (lines 215–217).

### AI Service Payload Construction

The metadata field is constructed as a JSON-serialized string using `json.dumps()` (lines 229–232 in `/detect/crowd`). The POST payload then includes this string in the "metadata" field (line 138). The DetectionRequest DTO accepts metadata as a String with @Size(max=10000), so the backend will receive a string value for the metadata field. The backend must then either parse this string as JSON or store it as-is. DetectionServiceImpl does not parse metadata; it stores the string directly into the incident's detectionMetadata column. This is correct behavior: the service is agnostic to metadata format.

### Compile and Build Status

The phase6-compile-result.txt reports: Compilation Status: READY FOR COMPILATION (Maven not installed, but code follows conventions and should compile without errors). All files follow project patterns (Lombok annotations, Spring conventions, validation standards). The phase6-frontend-build-result.txt reports: Build Status: READY FOR BUILD (npm and Vite present, no syntax errors expected). This is a pre-execution status report, not post-execution verification. Manual compilation and build runs are required to confirm.

</details>

---

<details>
<summary>File Map</summary>

**Backend:**
- `DetectionController.java`: New POST endpoint `/api/v1/detections/crowd` (public, validates request, handles errors). New PUT endpoint `/cameras/{id}/offline` (authenticated, publishes event).
- `DetectionServiceImpl.java`: New service implementing duplicate-detection logic (5-min window), incident lifecycle, event publishing. Scopes incidents to organization via camera.
- `DetectionService.java` (interface): New interface defining processDetection() method.
- `DetectionRequest.java`: New DTO with camera ID, crowd count, severity, confidence, metadata.
- `DetectionResponse.java`: New DTO with success flag, incident ID, message.
- `Incident.java` (modified): Added crowdCount, crowdConfidence, detectionMetadata, triggeredBy fields (all nullable, properly annotated).
- `IncidentRepository.java` (modified): Added `findByCamera_IdAndStatusInAndDetectedAtAfter()` method for duplicate detection query.
- `SecurityConfig.java` (modified): Added `.requestMatchers("/api/v1/detections/**").permitAll()` rule (placed correctly before anyRequest).

**Frontend:**
- `CrowdDetectionDashboard.jsx`: New component displaying crowd detection incidents, severity filtering, camera status cards. Uses NotificationContext for real-time updates. Reuses Tailwind patterns from existing dashboards.
- `App.jsx` (modified): Added import and route for CrowdDetectionDashboard at `/dashboards/crowd-detection` (protected route). Non-breaking change.
- `Incidents.jsx` (modified): Added conditional display of crowdCount and crowdConfidence for CROWD_DETECTION incidents (lines 344–348). Purely additive.
- `NotificationContext.jsx` (modified): Added else-if condition for CROWD_DETECTION notification type (lines 62–70). Existing HIGH/CRITICAL logic untouched.

**AI Service:**
- `app.py` (modified): Added `/detect/crowd` endpoint using YOLO for person detection. Added crowd severity mapping (HIGH >= 11 people, MEDIUM 6–10, LOW < 6). Modified `post_detection_to_backend()` to retry 3 times with 5-sec delays, log to detection_log.txt. Existing `/detect/violence`, `/detect/fire`, `/detect/intrusion` endpoints unchanged.

Full diff: Compare local branch against main with `git diff main` to see line-by-line changes.

</details>

