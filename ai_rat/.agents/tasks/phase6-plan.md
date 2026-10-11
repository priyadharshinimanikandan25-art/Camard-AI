# Phase 6 Implementation Plan: AI Integration (Crowd Detection)

## Summary

Implement crowd detection integration across backend, frontend, and AI service. Backend exposes `/api/detections/crowd` endpoint to receive crowd detection events from AI service. These create or update Incident records with type CROWDING and trigger real-time notifications. Frontend displays crowd detection dashboard with live status, severity filtering, and integration with existing notification system.

## Key Design Decisions

1. **IncidentType**: Use existing `CROWDING` enum value (already defined in IncidentType enum).
2. **Severity mapping**: LOW/MEDIUM/HIGH from request → LOW/MEDIUM/HIGH RiskLevel; CRITICAL not used in detection request.
3. **Duplicate detection window**: 5 minutes (NEW or ACKNOWLEDGED incidents within 5 min of same camera = duplicate; update instead of create).
4. **Response wrapper**: Use existing `ApiResponse<T>` generic wrapper used throughout project.
5. **Frontend file format**: Use .jsx (project uses .jsx not .tsx).
6. **Event reuse**: Reuse existing `IncidentCreatedEvent` and `CameraStatusChangedEvent` classes — do NOT create duplicates.
7. **AI service integration**: Call backend POST endpoint with retry logic on detection; write log to detection_log.txt.

---

# Implementation Plan

## Backend Tasks

- [ ] 1. Create DetectionRequest DTO.
      Fields: `cameraId` (Long, @NotNull), `crowdCount` (Integer, @NotNull @Min(0)), `severity` (String, @NotNull, pattern=[LOW|MEDIUM|HIGH]), `confidence` (Float, @Min(0) @Max(100)), `detectedAt` (LocalDateTime, optional), `metadata` (String, optional).
      Use @NotNull, @Min, @Max from jakarta.validation.
      Files: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI/ai_rat/src/main/java/com/example/camard/AI/dto/DetectionRequest.java`
      Verify: `mvn clean compile -DskipTests` succeeds with zero errors.

- [ ] 2. Create DetectionResponse DTO.
      Fields: `success` (boolean), `incidentId` (Long, nullable), `message` (String).
      Add @Builder, @Data, @NoArgsConstructor, @AllArgsConstructor with lombok.
      Files: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI/ai_rat/src/main/java/com/example/camard/AI/dto/DetectionResponse.java`
      Verify: `mvn clean compile -DskipTests` succeeds.

- [ ] 3. Add fields to Incident entity if not already present (check first).
      Add only if missing:
      - `crowdCount` (Integer, nullable, @Column(nullable=true) private Integer crowdCount;)
      - `confidence` (Float, nullable, @Column(nullable=true) private Float confidence;)
      - `detectionMetadata` (String, nullable, @Column(columnDefinition="TEXT", nullable=true) private String detectionMetadata;)
      - `triggeredBy` (String, default="MANUAL", @Column(length=50) @Builder.Default private String triggeredBy = "MANUAL";)
      Do NOT add if any already exist. The entity already has a composite index on (organization_id, camera_id, status, created_at) — no new index needed.
      Files: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI/ai_rat/src/main/java/com/example/camard/AI/entity/Incident.java`
      Verify: `mvn clean compile -DskipTests` succeeds.

- [ ] 4. Add query method to IncidentRepository.
      Add method: `List<Incident> findByCamera_IdAndStatusInAndDetectedAtAfter(Long cameraId, List<IncidentStatus> statuses, LocalDateTime after);`
      Use Spring Data JPA naming convention to auto-generate query (queries Camera by ID, filters by status IN list, and detectedAt >= after).
      Files: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI/ai_rat/src/main/java/com/example/camard/AI/repository/IncidentRepository.java`
      Verify: `mvn clean compile -DskipTests` succeeds.

- [ ] 5. Create DetectionService interface.
      Method signature: `DetectionResponse processDetection(DetectionRequest request) throws RuntimeException;`
      Javadoc: "Processes crowd detection from AI service. Creates new incident or updates existing duplicate within 5-minute window. Returns response with incident ID if created/updated."
      Files: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI/ai_rat/src/main/java/com/example/camard/AI/service/DetectionService.java`
      Verify: `mvn clean compile -DskipTests` succeeds.

- [ ] 6. Create DetectionServiceImpl.
      Implementation of `processDetection(DetectionRequest request)`:
      a. Fetch Camera by request.cameraId; throw RuntimeException("Camera not found: " + cameraId) if missing.
      b. Query IncidentRepository.findByCamera_IdAndStatusInAndDetectedAtAfter(cameraId, [NEW, ACKNOWLEDGED], now() - 5 minutes).
      c. If result list is NOT empty: update first result: set crowdCount, confidence, detectionMetadata, triggeredBy="CROWD_DETECTION", updatedAt=now(); save and skip to step f.
      d. If result list IS empty: create new Incident:
         - camera = looked-up Camera
         - organization = camera.getOrganization()
         - incidentType = IncidentType.CROWDING
         - severity = map request.severity (LOW→LOW, MEDIUM→MEDIUM, HIGH→HIGH using Severity enum, not RiskLevel)
         - riskLevel = map request.severity to RiskLevel (LOW→LOW, MEDIUM→MEDIUM, HIGH→CRITICAL)
         - crowdCount = request.crowdCount
         - confidence = request.confidence
         - detectionMetadata = request.metadata
         - triggeredBy = "CROWD_DETECTION"
         - detectedAt = request.detectedAt != null ? request.detectedAt : LocalDateTime.now()
         - status = IncidentStatus.NEW
         - description = String.format("Crowd detected: %d people, confidence: %.2f%%", crowdCount, confidence)
         - Save to repository.
      e. Update camera.status to ONLINE if not already ONLINE (compare with CameraStatus.ONLINE).
      f. Publish IncidentCreatedEvent (reuse from Phase 5 — IncidentCreatedEvent(this, incident.getId(), incident.getCamera().getId(), incident.getOrganization().getId(), incident.getRiskLevel(), "CROWDING", incident.getDetectedAt())).
      g. If camera.status WAS NOT ONLINE (check before step e), publish CameraStatusChangedEvent(this, camera.getId(), camera.getOrganization().getId(), CameraStatus.ONLINE, previousStatus).
      h. Return DetectionResponse(success=true, incidentId=incident.getId(), message="Incident " + (created ? "created" : "updated")).
      Dependencies: Inject IncidentRepository, CameraRepository, ApplicationEventPublisher. Use @Service, @RequiredArgsConstructor, @Transactional, @Slf4j.
      Files: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI/ai_rat/src/main/java/com/example/camard/AI/service/impl/DetectionServiceImpl.java`
      Verify: `mvn clean compile -DskipTests` succeeds.

- [ ] 7. Create DetectionController.
      Base path: `/api/v1/detections` (use /v1 pattern consistent with existing CameraController at `/api/v1/cameras`).
      Endpoint 1: `POST /api/v1/detections/crowd`
        - No @PreAuthorize (public endpoint; called by AI service on localhost)
        - @RequestBody @Valid DetectionRequest request
        - Call detectionService.processDetection(request)
        - Return ResponseEntity.ok(new ApiResponse<>(response.getMessage(), response, true, 200))
        - Exception handlers: catch RuntimeException with message containing "Camera not found" → 404; other RuntimeException → 400
      Endpoint 2: `PUT /api/v1/cameras/{id}/offline` (can go here or in CameraController; placing in DetectionController as it's detection-related)
        - @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'SECURITY_OFFICER')")
        - @PathVariable Long id
        - Fetch camera by id; if missing, return 404 with ApiResponse error
        - Get previous status before update
        - Update camera.status = CameraStatus.OFFLINE
        - Save camera
        - Publish CameraStatusChangedEvent(this, id, camera.getOrganization().getId(), CameraStatus.OFFLINE, previousStatus)
        - Return 200 with ApiResponse("Camera marked offline", null, true, 200)
      Dependencies: Inject DetectionService, CameraService, ApplicationEventPublisher. Use @RestController, @RequestMapping, @RequiredArgsConstructor, @Slf4j, @CrossOrigin(origins="*").
      Files: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI/ai_rat/src/main/java/com/example/camard/AI/controller/DetectionController.java`
      Verify: `mvn clean compile -DskipTests` succeeds. No compilation errors.

- [ ] 8. Update SecurityConfig to permit DetectionController endpoints.
      In `filterChain()` method, in the `.authorizeHttpRequests()` block, add:
      `.requestMatchers("/api/v1/detections/**").permitAll()`
      before the `.anyRequest().authenticated()` line.
      This allows `/api/v1/detections/crowd` to be called without authentication (called by AI service).
      The PUT `/api/v1/cameras/{id}/offline` is in the same path but uses @PreAuthorize at method level, so it will still require auth; the permitAll() allows the request to reach the controller, then @PreAuthorize enforces role check.
      Files: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI/ai_rat/src/main/java/com/example/camard/AI/config/SecurityConfig.java`
      Verify: `mvn clean compile -DskipTests` succeeds.

- [ ] 9. Rebuild and test backend.
      Run `mvn clean package -DskipTests` in `c:\Users\PRIYA DHARSHINI\Downloads\camard AI/ai_rat`.
      Verify: Build succeeds, no compilation errors. No test failures if tests are run (skip for now per -DskipTests).

---

## Frontend Tasks

- [ ] 10. Create CrowdDetectionDashboard page component.
       File: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI/camard-ai-frontend/src/pages/CrowdDetectionDashboard.jsx`
       Component structure:
       - Import: React hooks (useState, useEffect, useContext), react-router-dom (useNavigate), AuthContext, NotificationContext
       - Import UI: react-hot-toast for toast notifications; use Tailwind classes (dark theme) matching existing dashboard pages (RealtimeDashboard.jsx pattern)
       - Import services: Create or use existing incidentService functions to fetch incidents filtered by triggeredBy="CROWD_DETECTION"
       - State variables: incidents, filteredIncidents, cameras, loading, severityFilter (HIGH/MEDIUM/LOW/ALL), selectedCamera (for drill-down)
       - On mount: fetchIncidents() and fetchCameras()
       - fetchIncidents: Call API GET /api/v1/incidents filtered by organizationId (from AuthContext.user). Alternatively, add query param ?triggeredBy=CROWD_DETECTION if API supports filtering. If not, filter client-side by checking incident.triggeredBy === "CROWD_DETECTION" or incident.detectionMetadata present.
       - Render:
         * Header: "Crowd Detection Dashboard" with refresh button
         * Severity filter buttons: Show counts for HIGH, MEDIUM, LOW, ALL
         * Camera cards grid (3 columns, responsive):
           - Card per camera showing:
             - Camera name
             - Status: Green dot (ONLINE) or Red dot (OFFLINE)
             - Latest crowd count from most recent incident: "Last: {crowdCount} people"
             - Severity badge (HIGH/MEDIUM/LOW from riskLevel)
             - Timestamp of last detection (incident.detectedAt formatted)
             - Click card → navigate to Incidents page filtered by this camera and triggeredBy=CROWD_DETECTION
         * Incidents timeline (below cards):
           - Show last hour of incidents in chronological order
           - Each row: camera name, crowd count, severity, timestamp, click → incident detail
       - Listen to NotificationContext: When new notification arrives with type CROWD_DETECTION or severity HIGH/CRITICAL, add to incidents list in real-time (update state)
       - Styling: Use Tailwind dark mode (dark:bg-gray-800, dark:text-white, etc.) and color code severity (red for HIGH, orange for MEDIUM, green for LOW)
       Files: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI/camard-ai-frontend/src/pages/CrowdDetectionDashboard.jsx`
       Verify: Component renders without errors. Can be imported in App.jsx and viewed.

- [ ] 11. Add CrowdDetectionDashboard route to App.jsx or router.
        Find App.jsx or router config (likely in root or under src/).
        Add route: `<Route path="/dashboards/crowd-detection" element={<CrowdDetectionDashboard />} />`
        Add navigation link in sidebar (if exists) or nav menu: Label "Crowd Detection", link to `/dashboards/crowd-detection`, place after "Live Monitoring" or similar.
        Files: Root app file (e.g., `c:\Users\PRIYA DHARSHINI\Downloads\camard AI/camard-ai-frontend/src/App.jsx`) + sidebar/nav component
        Verify: Route is accessible; page loads without errors (page may show "loading" if API call fails, which is expected if backend not running).

- [ ] 12. Update Incidents.jsx to display detection metadata.
        Open existing `c:\Users\PRIYA DHARSHINI\Downloads\camard AI/camard-ai-frontend/src/pages/Incidents.jsx`.
        In the incident detail view or row (find where incident properties are displayed), add:
        If incident.triggeredBy === "CROWD_DETECTION" or incident.detectionMetadata exists:
          Display text: "🤖 Crowd Detection — {incident.crowdCount} people, {incident.confidence}% confidence"
        Otherwise, show normal incident detail.
        Files: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI/camard-ai-frontend/src/pages/Incidents.jsx`
        Verify: Build runs without errors: `npm run build` in frontend directory.

- [ ] 13. Update NotificationContext.jsx to handle CROWD_DETECTION notifications.
        Open existing `c:\Users\PRIYA DHARSHINI\Downloads\camard AI/camard-ai-frontend/src/context/NotificationContext.jsx`.
        In `handleNewNotification` function where it checks `if (data.severity === 'HIGH' || data.severity === 'CRITICAL')`:
        Extend condition to also show toast for CROWD_DETECTION type: `if ((data.severity === 'HIGH' || data.severity === 'CRITICAL') || data.type === 'CROWD_DETECTION')`
        When showing toast for CROWD_DETECTION: Format message as "🚨 Crowd Detected at {cameraName}: {crowdCount} people" (extract from notification data)
        Add click handler: Toast click → navigate to Incidents page with query params `?camera={cameraId}&triggeredBy=CROWD_DETECTION`
        Files: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI/camard-ai-frontend/src/context/NotificationContext.jsx`
        Verify: No errors on save. Component compiles in build process.

- [ ] 14. Update existing camera components to show ONLINE/OFFLINE status indicator.
        Find existing camera list/card components (likely in `src/components/` or within Incidents/MultiCameraMonitoring).
        In each camera card/row, add status indicator:
        - Green dot when camera.status === "ONLINE"
        - Red dot when camera.status === "OFFLINE"
        - Label with status text
        When NotificationContext receives CameraStatusChangedEvent, update camera status in local state.
        Example: Listen to notification.type === "CAMERA_STATUS_CHANGED" and update cameras array by finding camera with matching id and updating status.
        Files: Affected camera component files (exact paths depend on current structure; check `src/components/` for camera-related components)
        Verify: Component re-renders when status changes. No console errors.

- [ ] 15. Test frontend build.
        Run `npm run build` in `c:\Users\PRIYA DHARSHINI\Downloads\camard AI/camard-ai-frontend`.
        Verify: Build succeeds with zero errors. No critical TypeScript or import issues.

---

## AI Service Tasks

- [ ] 16. Update ai-service/app.py to add detection submission webhook.
        Add imports at top: `import requests, os, json, logging` and `from datetime import datetime, timedelta`.
        Add module-level config:
        ```
        BACKEND_URL = os.environ.get('BACKEND_URL', 'http://localhost:8080')
        CAMERA_ID = int(os.environ.get('CAMERA_ID', '1'))
        DETECTION_THRESHOLD = int(os.environ.get('DETECTION_THRESHOLD', '3'))
        LOG_FILE = 'detection_log.txt'
        ```
        Add function `post_detection_to_backend(crowd_count, severity, confidence, metadata=None)`:
        - Build payload: {"cameraId": CAMERA_ID, "crowdCount": crowd_count, "severity": severity, "confidence": confidence, "metadata": metadata}
        - Retry loop: max 3 attempts, 5-second delay between attempts
        - POST to `{BACKEND_URL}/api/v1/detections/crowd`
        - On success (200-299): Log to detection_log.txt "Detection submitted: {timestamp}, crowd_count={crowd_count}, severity={severity}, incidentId={response.json().get('data', {}).get('incidentId')}"
        - On failure: Log error "Detection submission failed (attempt N/3): {status_code}, {error_message}"
        - Return incidentId from response if success, None if all retries exhausted
        Add `POST /detect` endpoint:
        - Accept multipart form data: file upload (key="image") OR JSON with base64 (key="image")
        - Decode image using existing `decode_image()` function
        - Run YOLO crowd detection (reuse person detection logic from `/detect/violence`)
        - Count persons; calculate severity: count 3-5 → LOW, 6-10 → MEDIUM, 11+ → HIGH
        - If count >= DETECTION_THRESHOLD: Call post_detection_to_backend(count, severity, confidence)
        - Return JSON: {"detected": bool, "crowdCount": int, "severity": str, "confidence": float, "incidentId": long_or_null, "backendStatus": str (success/failed/skipped)}
        Update `/detect/violence` endpoint to also call post_detection_to_backend() if crowd detected (person_count > DETECTION_THRESHOLD)
        Files: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI/ai_rat/ai-service/app.py`
        Verify: Python syntax is correct. No import errors. Can test manually with curl (see step 17).

- [ ] 17. Test AI service integration manually (optional, for verification only).
        Start backend: `mvn spring-boot:run` in ai_rat directory (or use IDE)
        Start AI service: `python app.py` in ai-service directory
        Test POST /api/v1/detections/crowd: Use curl or Postman with JSON body:
        ```
        {
          "cameraId": 1,
          "crowdCount": 5,
          "severity": "MEDIUM",
          "confidence": 85.5,
          "detectedAt": "2026-10-11T10:30:00"
        }
        ```
        Verify: Response is 200 with {"success": true, "incidentId": <id>, "message": ...}
        Check database or logs for new Incident record with type=CROWDING, triggeredBy=CROWD_DETECTION
        Files: No files created; manual testing only.
        Verify: POST returns 200; incident created in DB.

---

## Documentation Tasks

- [ ] 18. Update ai-service/README.md.
        Add section "Crowd Detection Integration":
        - Endpoint: `POST /detect` — accepts image upload or base64 JSON, runs YOLO crowd detection, posts to backend if threshold met
        - Endpoint: `POST /api/v1/detections/crowd` (backend endpoint) — receives crowd detection from AI service, creates/updates incident
        - Environment variables: BACKEND_URL (default localhost:8080), CAMERA_ID (default 1), DETECTION_THRESHOLD (default 3 people)
        - Integration flow: AI service detects crowd → calls backend /api/v1/detections/crowd → backend creates incident → publishes event → frontend notified via SSE
        - Example curl for /detect: (provide sample multipart form-data call)
        Files: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI/ai_rat/ai-service/README.md`
        Verify: Markdown is valid; documentation is clear.

---

## Final Verification

- [ ] 19. Full build and integration test.
        Backend: Run `mvn clean package` in `c:\Users\PRIYA DHARSHINI\Downloads\camard AI/ai_rat`
        Verify: Build succeeds, all .class files generated, no errors.
        Frontend: Run `npm run build` in `c:\Users\PRIYA DHARSHINI\Downloads\camard AI/camard-ai-frontend`
        Verify: Build succeeds, dist/ directory populated, no errors.
        AI Service: Run `python -m py_compile app.py` in `c:\Users\PRIYA DHARSHINI\Downloads\camard AI/ai_rat/ai-service/app.py`
        Verify: No syntax errors.
        Result: All three components compile successfully. Phase 6 ready for runtime testing (backend + frontend + AI service integration).

