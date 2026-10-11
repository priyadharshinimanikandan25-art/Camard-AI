# Phase 5: Real-Time Notifications via SSE — Implementation Plan

## Summary

Implement Server-Sent Events (SSE) for real-time notifications on the Camard AI platform. Users will receive live notifications when incidents are created, acknowledged, resolved, or when camera status changes. The backend will use Spring's `SseEmitter` to push notifications to connected clients, and the frontend will establish SSE connections and display notifications via toast and a notification bell.

**Key Decisions:**
- **SSE over WebSocket:** SSE is simpler for one-way push notifications and integrates cleanly with HTTP/JWT. WebSocket is reserved for bi-directional streaming or dashboard updates in future phases.
- **Event-driven architecture:** Spring ApplicationEvents decouple notification creation from incident/camera state changes, allowing clean separation of concerns.
- **Stateless SSE registry:** Store `SseEmitter` instances per user in memory (OK for single instance; for production with load balancing, switch to Redis).
- **Frontend: React Context + hooks:** Manage SSE connection state globally; provide `useNotifications` for components.

---

## Backend Implementation

### 1. Create Event Classes
Define custom Spring ApplicationEvents for notification triggers.

**Decision:** Create dedicated event classes for each notification scenario (IncidentCreated, IncidentAcknowledged, IncidentResolved, CameraStatusChanged). This keeps events focused and makes listening logic explicit.

- [ ] 1a. Create `com.example.camard.AI.event.IncidentCreatedEvent` extends `ApplicationEvent`
      Files: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\ai_rat\src\main\java\com\example\camard\AI\event\IncidentCreatedEvent.java`
      - Fields: `incidentId`, `cameraId`, `organizationId`, `riskLevel`, `detectedObject`, `timestamp`
      - Used when a new incident is detected
      Verify: Code compiles without errors.

- [ ] 1b. Create `com.example.camard.AI.event.IncidentAcknowledgedEvent` extends `ApplicationEvent`
      Files: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\ai_rat\src\main\java\com\example\camard\AI\event\IncidentAcknowledgedEvent.java`
      - Fields: `incidentId`, `organizationId`, `acknowledgedBy`
      Verify: Code compiles.

- [ ] 1c. Create `com.example.camard.AI.event.IncidentResolvedEvent` extends `ApplicationEvent`
      Files: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\ai_rat\src\main\java\com\example\camard\AI\event\IncidentResolvedEvent.java`
      - Fields: `incidentId`, `organizationId`, `resolvedBy`
      Verify: Code compiles.

- [ ] 1d. Create `com.example.camard.AI.event.CameraStatusChangedEvent` extends `ApplicationEvent`
      Files: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\ai_rat\src\main\java\com\example\camard\AI\event\CameraStatusChangedEvent.java`
      - Fields: `cameraId`, `organizationId`, `newStatus`, `previousStatus`
      Verify: Code compiles.

### 2. Create SseEmitterRegistry Component
Manage SSE emitter instances and broadcast messages to connected clients.

**Decision:** Single in-memory map per user. Thread-safe using `ConcurrentHashMap`. For production, this would be replaced with Redis for horizontal scaling.

- [ ] 2. Create `com.example.camard.AI.component.SseEmitterRegistry` @Component
      Files: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\ai_rat\src\main\java\com\example\camard\AI\component\SseEmitterRegistry.java`
      - Holds `ConcurrentHashMap<Long, SseEmitter>` mapping userId to active emitters
      - Method `register(userId, emitter)` — store the emitter; return success/failure
      - Method `unregister(userId)` — remove and close emitter on disconnect
      - Method `sendToUser(userId, eventDto)` — send SSE event to specific user; handle IOException (emitter timeout)
      - Method `sendToOrganization(organizationId, userIds, eventDto)` — broadcast to multiple users
      - Thread-safe error handling (log timeouts, invalid states)
      Verify: Run unit tests (if they exist); code compiles without warnings.

### 3. Create Notification Event Listener
Listen for incident/camera events and create notifications, then broadcast via SSE.

**Decision:** Single listener component that subscribes to all event types. Logs all fired events for debugging. Fetches organization users from database to determine recipients.

- [ ] 3. Create `com.example.camard.AI.listener.NotificationEventListener` @Component
      Files: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\ai_rat\src\main\java\com\example\camard\AI\listener\NotificationEventListener.java`
      - Inject: `NotificationService`, `SseEmitterRegistry`, `UserRepository`
      - Method `@EventListener public void onIncidentCreated(IncidentCreatedEvent event)`
        • Fetch all active users in the organization (users with matching organizationId)
        • For each user, call `NotificationService.createNotification(…)` with:
          - `incidentId`, `cameraId`, `organizationId`, `userId`
          - Title: e.g., "New Incident Detected"
          - Message: e.g., "${riskLevel} risk — ${detectedObject} on camera ${cameraName}"
        • Call `SseEmitterRegistry.sendToOrganization(organizationId, userIds, eventDto)` with a lightweight DTO (id, title, message, severity, type, timestamp)
        • Log at INFO level
      - Similar methods for onIncidentAcknowledged, onIncidentResolved, onCameraStatusChanged
      - Handle exceptions gracefully; log and continue (don't crash on SSE broadcast failure)
      Verify: Code compiles; can instantiate with mock dependencies.

### 4. Create SSE Endpoint in NotificationController
Add the SSE streaming endpoint.

**Decision:** Endpoint `GET /api/v1/notifications/stream` authenticated with JWT. Returns `text/event-stream` with proper headers. Uses `SseEmitter.send()` to push events. Client reconnects on close.

- [ ] 4. Add SSE endpoint to `com.example.camard.AI.controller.NotificationController`
      Files: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\ai_rat\src\main\java\com\example\camard\AI\controller\NotificationController.java`
      - Inject: `SseEmitterRegistry`, current authenticated `userId` (from `@AuthenticationPrincipal` or JWT service)
      - Endpoint: `@GetMapping("/stream")` returns `SseEmitter`
      - Response headers: `Content-Type: text/event-stream`, `Cache-Control: no-cache`, `X-Accel-Buffering: no`
      - Create new `SseEmitter(300000)` (5-min timeout)
      - Call `SseEmitterRegistry.register(userId, emitter)`
      - On completion/timeout: `SseEmitterRegistry.unregister(userId)`
      - Return emitter
      - @PreAuthorize: require authenticated user (any role)
      Verify: Backend compiles; test with curl -N or EventSource.js.

### 5. Add REST Endpoints for Notification Management
Enhance existing NotificationController with REST endpoints (already partially implemented; verify all present).

**Decision:** Endpoints already exist in NotificationController. Verify and supplement if needed:
- `GET /api/v1/notifications/user/{userId}` — all notifications
- `GET /api/v1/notifications/user/{userId}/unread` — unread only
- `GET /api/v1/notifications/{id}` — single notification
- `PUT /api/v1/notifications/{id}/mark-read` — mark as read
- `PUT /api/v1/notifications/user/{userId}/mark-all-read` — mark all read
- `DELETE /api/v1/notifications/{id}` — delete
- `GET /api/v1/notifications/user/{userId}/stats` — count unread

- [ ] 5. Verify NotificationController has all standard REST endpoints
      Files: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\ai_rat\src\main\java\com\example\camard\AI\controller\NotificationController.java`
      - If any are missing, add them following the existing pattern (ApiResponse wrapper, logs, error handling)
      Verify: Run `mvn clean compile`; check no compilation errors.

### 6. Fire Events from IncidentServiceImpl
Publish events when incidents are created, acknowledged, or resolved.

**Decision:** Inject `ApplicationEventPublisher` into IncidentServiceImpl. Call `publishEvent(…)` at the end of each lifecycle method. Place after state is persisted (so event listeners can read the updated entity).

- [ ] 6a. Modify `IncidentServiceImpl.createIncident(…)` to publish `IncidentCreatedEvent`
      Files: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\ai_rat\src\main\java\com\example\camard\AI\service\impl\IncidentServiceImpl.java`
      - Add field: `private final ApplicationEventPublisher eventPublisher`
      - After `incidentRepository.save(incident)`, publish event:
        ```java
        eventPublisher.publishEvent(new IncidentCreatedEvent(
          this,
          incident.getId(),
          incident.getCamera().getId(),
          incident.getOrganization().getId(),
          incident.getRiskLevel(),
          incident.getDetectedObject(),
          incident.getIncidentTime()
        ));
        ```
      Verify: Method compiles; no new dependencies needed (ApplicationEventPublisher is Spring core).

- [ ] 6b. Modify `IncidentServiceImpl.acknowledgeIncident(…)` to publish `IncidentAcknowledgedEvent`
      Files: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\ai_rat\src\main\java\com\example\camard\AI\service\impl\IncidentServiceImpl.java`
      - After `incidentRepository.save(incident)`, publish:
        ```java
        eventPublisher.publishEvent(new IncidentAcknowledgedEvent(
          this,
          incident.getId(),
          incident.getOrganization().getId(),
          userName
        ));
        ```
      Verify: Compiles.

- [ ] 6c. Modify `IncidentServiceImpl.resolveIncident(…)` to publish `IncidentResolvedEvent`
      Files: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\ai_rat\src\main\java\com\example\camard\AI\service\impl\IncidentServiceImpl.java`
      - After `incidentRepository.save(incident)`, publish:
        ```java
        eventPublisher.publishEvent(new IncidentResolvedEvent(
          this,
          incident.getId(),
          incident.getOrganization().getId(),
          userName
        ));
        ```
      Verify: Compiles.

### 7. Fire Events from CameraServiceImpl
Publish events when camera status changes.

**Decision:** Inject `ApplicationEventPublisher`. Publish when status transitions (e.g., OFFLINE → ONLINE).

- [ ] 7. Modify `CameraServiceImpl.updateCameraStatus(…)` or wherever status is updated to publish `CameraStatusChangedEvent`
      Files: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\ai_rat\src\main\java\com\example\camard\AI\service\impl\CameraServiceImpl.java`
      - Inject `ApplicationEventPublisher eventPublisher`
      - Find the method that updates camera status; after save, check if status changed
      - If changed, publish:
        ```java
        eventPublisher.publishEvent(new CameraStatusChangedEvent(
          this,
          camera.getId(),
          camera.getOrganization().getId(),
          camera.getStatus(),
          previousStatus
        ));
        ```
      - If no explicit `updateCameraStatus` method exists, add one
      Verify: Compiles.

### 8. Update SecurityConfig for SSE
Ensure CORS and authentication handle SSE properly.

**Decision:** The `/api/v1/notifications/stream` endpoint must be authenticated (protected by JWT filter) but CORS must allow it. Current SecurityConfig already has JWT filter and CORS; SSE should work as-is. Verify that:
1. SSE endpoint path is not in the permitAll list.
2. CORS allows text/event-stream (it should, since we're allowing `*` headers).
3. Response headers are set correctly (test in step 9).

- [ ] 8. Verify SecurityConfig allows authenticated access to `/api/v1/notifications/stream`
      Files: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\ai_rat\src\main\java\com\example\camard\AI\config\SecurityConfig.java`
      - Ensure `/api/v1/notifications/**` is NOT in permitAll (it should require authentication)
      - Ensure CORS config allows text/event-stream and SSE headers (GET, OPTIONS, Cache-Control headers)
      - No changes expected; verify existing config is correct
      Verify: Review lines ~100–110; confirm `// All other endpoints require authentication` applies to SSE.

### 9. Build and Test Backend
Compile, run backend, test SSE endpoint with curl or a test client.

- [ ] 9. Run full Maven build and unit tests for phase 5 changes
      Files: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\ai_rat`
      - Run `mvn clean compile` — confirm no errors
      - Run `mvn test` (if tests exist for notification components) — confirm tests pass
      - Start backend: `mvn spring-boot:run` or in IDE
      Verify: Backend starts without errors on port 8080. Logs show no exceptions on startup.

---

## Frontend Implementation

### 10. Create NotificationService
HTTP client wrapper for notification REST calls and SSE connection.

**Decision:** Single service file `notificationService.js` with functions for REST calls (REST) and SSE connection (connectSSE). Uses existing `apiClient` for authenticated requests. SSE uses EventSource with manual JWT header injection via query param (workaround for EventSource limitation).

- [ ] 10. Create `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\camard-ai-frontend\src\services\notificationService.js`
      - Export `async function getNotifications(userId)` — calls `GET /api/v1/notifications/user/{userId}`, returns data.data
      - Export `async function getUnreadNotifications(userId)` — calls `GET /api/v1/notifications/user/{userId}/unread`
      - Export `async function getUnreadCount(userId)` — calls `GET /api/v1/notifications/user/{userId}/stats`, returns data.data.unread
      - Export `async function markNotificationRead(notificationId)` — calls `PUT /api/v1/notifications/{notificationId}/mark-read`
      - Export `async function markAllRead(userId)` — calls `PUT /api/v1/notifications/user/{userId}/mark-all-read`
      - Export `async function deleteNotification(notificationId)` — calls `DELETE /api/v1/notifications/{notificationId}`
      - Export `function connectSSE(userId, onMessage, onError)` — creates EventSource to `/api/v1/notifications/stream?userId=${userId}`, listens to events:
        • `eventSource.onmessage = (event) => onMessage(JSON.parse(event.data))`
        • `eventSource.onerror = (error) => onError(error)`
        • Returns `{ eventSource, disconnect: () => eventSource.close() }`
      - Use try-catch for REST calls; re-throw errors for caller handling
      Verify: File exists, no syntax errors (`node -c notificationService.js` if available, or build check).

### 11. Create NotificationContext Provider
Global state for notifications, unread count, and SSE connection.

**Decision:** React Context with hooks. State: `notifications`, `unreadCount`, `isConnected`. Provider automatically connects/disconnects SSE on mount/unmount and when userId changes. Exposes actions: `fetchNotifications`, `markRead`, `markAllRead`, etc.

- [ ] 11. Create `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\camard-ai-frontend\src\context\NotificationContext.jsx`
      - Create `NotificationContext = createContext()`
      - Create `NotificationProvider` component:
        • State: `notifications` (array), `unreadCount` (number), `isConnected` (bool)
        • Props: `children`
        • Inject `user` from `useContext(AuthContext)` (userId, token)
        • Effect: On mount / userId change:
          - Fetch initial notifications: `await notificationService.getNotifications(user.id)`
          - Connect SSE: `notificationService.connectSSE(user.id, (message) => { setNotifications([…], setUnreadCount(…) }, onError)`
          - Cleanup: disconnect on unmount
        • Actions (methods in context):
          - `fetchNotifications()` — refresh list
          - `markNotificationRead(id)` — call service, update state
          - `markAllRead()` — call service, set unread to 0
          - `addNotification(notification)` — add to top of list (called by SSE message handler)
        • Value: `{ notifications, unreadCount, isConnected, fetchNotifications, markNotificationRead, markAllRead }`
        • Return provider
      - Export `useNotifications()` hook that calls `useContext(NotificationContext)` with error check
      Verify: File exists, no syntax errors. (Optional: linting with eslint if configured).

### 12. Create NotificationBell Component
Bell icon with unread count badge and dropdown.

**Decision:** Small, inline component. Icon: lucide-react `Bell` icon. Badge: circular count. Dropdown: list of recent notifications with "View All" link. Click outside closes dropdown.

- [ ] 12. Create `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\camard-ai-frontend\src\components\NotificationBell.jsx`
      - Import: `useNotifications`, `useState` for dropdown open/close, `Bell` icon from lucide-react, toast for feedback
      - Component state: `isOpen` (bool)
      - Render:
        • Container: position relative
        • Button: Bell icon + badge (unread count, red background, white text, position absolute top-right)
        • On click: toggle `isOpen`
        • Dropdown (if `isOpen`):
          - Position absolute, shadow, white background, z-index 50
          - Show 5 most recent notifications (from `notifications.slice(0, 5)`)
          - Each notification: title + snippet of message, gray text
          - On click: `markNotificationRead(id)`, close dropdown
          - "View All" link at bottom → navigate to `/notifications`
        • On blur / outside click: close dropdown
      Verify: Component renders without errors; bell icon visible; badge shows count.

### 13. Create NotificationCenter Page
Full paginated list of notifications with filtering and bulk actions.

**Decision:** Dedicated page `/notifications`. Show all notifications in a table/list. Filters: unread/read, date range (optional for phase 5). Bulk actions: "Mark all read", "Delete all". Pagination: 10 per page.

- [ ] 13. Create `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\camard-ai-frontend\src\pages\NotificationCenter.jsx`
      - Import: `useNotifications`, `useState` for filters/pagination, date formatting, table/list layout components
      - Component state: `page` (number), `filter` ("all", "unread", "read"), `dateFrom` (optional)
      - Effects: On mount, call `fetchNotifications()`
      - Render:
        • Header: "Notifications" title + filter buttons (All, Unread, Read)
        • Action buttons: "Mark All Read", "Delete All"
        • Table or list:
          - Columns: Checkbox (bulk select), Title, Message snippet, Type, Severity badge, Date, Actions (Mark read/unread, Delete)
          - Show notifications filtered by current filter
          - Pagination: show 10 items, "Previous"/"Next" buttons
        • Empty state: "No notifications" message if list is empty
      - On "Mark All Read": call `markAllRead()`, show toast, refresh
      - On individual delete: call `deleteNotification(id)`, update list
      - On filter change: re-fetch notifications with new filter
      Verify: Page renders without errors; navigation works; filtering displays correctly.

### 14. Create useNotifications Custom Hook
Utility hook for easier consumption in components.

**Decision:** Simple hook that wraps `useContext(NotificationContext)` with error handling.

- [ ] 14. Create `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\camard-ai-frontend\src\hooks\useNotifications.js`
      - Export `function useNotifications()`
        • Call `const context = useContext(NotificationContext)`
        • Throw error if context is undefined (not inside NotificationProvider)
        • Return `context`
      Verify: File exists; hook can be imported and used.

### 15. Integrate NotificationBell into Layout/Header
Add the bell component to the existing navbar/header.

**Decision:** Read existing header component (likely in `components` or `layout`), insert bell before profile menu.

- [ ] 15a. Identify existing header/navbar component
      Files: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\camard-ai-frontend\src\components\` or `src\layout\`
      - Search for layout component that renders top navbar
      Verify: Found component file.

- [ ] 15b. Update header component to include NotificationBell
      Files: (header component path, e.g., `Header.jsx` or `Navbar.jsx`)
      - Import `NotificationBell` from `components/NotificationBell`
      - Add `<NotificationBell />` in the header, positioned before profile dropdown or menu
      - Ensure proper spacing and alignment
      Verify: Header still renders; bell appears in navbar.

### 16. Add Toast Notifications for HIGH Severity Events
Toast popup for critical incidents.

**Decision:** In NotificationContext's SSE message handler, if severity is HIGH or CRITICAL, show toast using `react-hot-toast`. Low/Medium: only show in bell dropdown, no toast.

- [ ] 16. Update NotificationContext to show toast for high-severity notifications
      Files: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\camard-ai-frontend\src\context\NotificationContext.jsx`
      - Import `toast` from `react-hot-toast`
      - In SSE message handler: check `message.severity`
      - If HIGH or CRITICAL: call `toast.error(message.title)` or `toast(message.title, { icon: '🚨' })`
      - If MEDIUM or LOW: silently add to state
      Verify: Backend sends notification with severity, toast appears for HIGH/CRITICAL.

### 17. Configure Auto-Reconnect for SSE
Exponential backoff strategy for SSE reconnection.

**Decision:** Wrap `connectSSE` in a reconnect function. On error or close, wait 2^n seconds (capped at 30s), then reconnect. Update `isConnected` state.

- [ ] 17. Create reconnect logic in NotificationContext
      Files: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\camard-ai-frontend\src\context\NotificationContext.jsx`
      - State: `reconnectAttempt` (number)
      - Effect: On SSE close/error:
        • Calculate delay: `Math.min(1000 * Math.pow(2, reconnectAttempt), 30000)`
        • Set timeout to reconnect
        • Increment `reconnectAttempt`
      - On successful connection: reset `reconnectAttempt` to 0, set `isConnected` to true
      - On error: set `isConnected` to false, log attempt
      Verify: SSE reconnects after network interruption; exponential backoff observed in logs.

### 18. Build and Test Frontend
Compile frontend, run dev server, test SSE connection and notifications.

- [ ] 18. Run frontend build and dev server
      Files: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\camard-ai-frontend`
      - Run `npm install` (if dependencies changed)
      - Run `npm run dev` — starts Vite dev server on `http://localhost:5173`
      - Open browser to dev server
      Verify: Frontend builds without errors; no console errors. Bell icon visible in header.

---

## Database & Schema

### 19. Verify Notification Entity & Schema
Confirm Notification table exists and has required fields.

**Decision:** The Notification entity already exists with all required fields (id, title, message, type, severity, status, organizationId, userId, incidentId, cameraId, createdAt, readAt). Hibernate auto-DDL will create the table on next build (if not exists). No migration needed for H2 in-memory; for PostgreSQL, a Flyway script would be recommended for production.

- [ ] 19. Verify Notification entity has all required fields
      Files: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\ai_rat\src\main\java\com\example\camard\AI\entity\Notification.java`
      - Expected fields: id, title, message, notificationType (enum), severity (enum), status (enum), organizationId (FK), userId (FK), incidentId (FK), cameraId (FK), createdAt (timestamp), readAt (timestamp)
      - Indexes: user_id, organization_id, incident_id, created_at
      Verify: All fields present; no migrations needed; table will be auto-created.

---

## Integration & Testing

### 20. End-to-End Test: Incident → Notification → SSE → Frontend
Manually test the full flow.

**Decision:** Create a test incident via the IncidentController, verify a notification is created, connect to SSE endpoint, and observe the event in the browser console.

- [ ] 20. Manual E2E test of incident notification flow
      Files: Test using Postman/curl (backend) and browser console (frontend)
      Steps:
      1. Start backend: `mvn spring-boot:run` on port 8080
      2. Start frontend: `npm run dev` on port 5173
      3. Login to frontend with a test user
      4. Open browser DevTools, Console tab
      5. Observe: "SSE Connected" message should appear
      6. In another terminal/Postman, create an incident: `POST /api/v1/incidents` with sample data
      7. Observe in browser: Bell icon shows unread count = 1; notification appears in dropdown
      8. Observe in SSE console: event object printed
      9. Click notification → marked as read; bell count decreases
      Verify: All steps work; no errors in console; SSE event received within 1 second.

### 21. Load Test (Optional)
Verify SseEmitterRegistry handles multiple concurrent users.

**Decision:** Optional for phase 5; note for production. If multiple users connect and send notifications, registry should not leak memory or crash.

- [ ] 21. Optional load test of SSE emitters
      Files: Test script or manual testing with 5+ browser windows
      Steps:
      1. Open 5 browser tabs, each logged in as different user
      2. All should connect to SSE
      3. Create incident that triggers broadcast to all 5 users
      4. Verify all 5 receive the notification
      5. Close 2 browsers; unregister should clean up emitters
      6. Monitor memory in IDE; should not grow unbounded
      Verify: No memory leaks; all users receive events; no errors in backend logs.

---

## Database Migration (Production)

### 22. Create Flyway Migration Script (Optional, Production Only)
For PostgreSQL production, create a versioned migration to ensure Notification table exists.

**Decision:** For phase 5 development with H2, skip this. For production deployment to PostgreSQL, add a Flyway script. Document the filename and SQL here for reference.

- [ ] 22. (SKIP for Phase 5) Create Flyway migration script for production
      Files: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\ai_rat\src\main\resources\db\migration\V5__create_notification_table.sql`
      - Script content (do not create yet):
        ```sql
        CREATE TABLE IF NOT EXISTS notifications (
          id BIGSERIAL PRIMARY KEY,
          title VARCHAR(255) NOT NULL,
          message TEXT,
          notification_type VARCHAR(20) NOT NULL DEFAULT 'ALERT',
          severity VARCHAR(20),
          status VARCHAR(20) NOT NULL DEFAULT 'UNREAD',
          organization_id BIGINT NOT NULL REFERENCES organizations(id),
          user_id BIGINT NOT NULL REFERENCES users(id),
          incident_id BIGINT REFERENCES incidents(id),
          camera_id BIGINT REFERENCES cameras(id),
          created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          read_at TIMESTAMP
        );
        CREATE INDEX IF NOT EXISTS idx_notification_user ON notifications(user_id);
        CREATE INDEX IF NOT EXISTS idx_notification_organization ON notifications(organization_id);
        CREATE INDEX IF NOT EXISTS idx_notification_incident ON notifications(incident_id);
        CREATE INDEX IF NOT EXISTS idx_notification_created ON notifications(created_at);
        ```
      Verify: (Not executed in phase 5; document for production.)

---

## Summary of File Changes

### Backend Files to Create:
1. `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\ai_rat\src\main\java\com\example\camard\AI\event\IncidentCreatedEvent.java`
2. `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\ai_rat\src\main\java\com\example\camard\AI\event\IncidentAcknowledgedEvent.java`
3. `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\ai_rat\src\main\java\com\example\camard\AI\event\IncidentResolvedEvent.java`
4. `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\ai_rat\src\main\java\com\example\camard\AI\event\CameraStatusChangedEvent.java`
5. `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\ai_rat\src\main\java\com\example\camard\AI\component\SseEmitterRegistry.java`
6. `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\ai_rat\src\main\java\com\example\camard\AI\listener\NotificationEventListener.java`

### Backend Files to Modify:
1. `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\ai_rat\src\main\java\com\example\camard\AI\controller\NotificationController.java` — add SSE endpoint
2. `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\ai_rat\src\main\java\com\example\camard\AI\service\impl\IncidentServiceImpl.java` — fire events
3. `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\ai_rat\src\main\java\com\example\camard\AI\service\impl\CameraServiceImpl.java` — fire events

### Frontend Files to Create:
1. `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\camard-ai-frontend\src\services\notificationService.js`
2. `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\camard-ai-frontend\src\context\NotificationContext.jsx`
3. `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\camard-ai-frontend\src\components\NotificationBell.jsx`
4. `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\camard-ai-frontend\src\pages\NotificationCenter.jsx`
5. `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\camard-ai-frontend\src\hooks\useNotifications.js`

### Frontend Files to Modify:
1. Header/Navbar component (TBD: identify exact path) — add NotificationBell

---

## Dependency Overview

**Backend:**
- Spring Framework (already included): `ApplicationEventPublisher`, `SseEmitter`, `@EventListener`
- No new Maven dependencies required

**Frontend:**
- `react` (already included): `createContext`, `useContext`, `useState`, `useEffect`, `useRef`
- `axios` (already included): for REST calls via apiClient
- `react-hot-toast` (already included): for toast notifications
- `lucide-react` (already included): `Bell` icon

---

## Notes for Implementation Agent

1. **Event Firing Order:** Events must be fired AFTER the entity is saved to the database. This ensures event listeners can query the updated state.
2. **Thread Safety:** `SseEmitterRegistry` uses `ConcurrentHashMap`; ensure all access is synchronized.
3. **Error Handling:** SSE connections may timeout or close unexpectedly. Handle `IOException` gracefully in the registry and listener.
4. **CORS:** Verify that `text/event-stream` responses are not blocked by CORS. Current CORS config allows `*` headers, so it should work.
5. **Frontend SSE:** EventSource in browsers does not support custom headers directly. The backend should accept a query parameter OR the JWT should be in a cookie (already in localStorage; browser sends as-is in EventSource requests if cookies are enabled). Test with the existing setup.
6. **Scalability:** The in-memory `SseEmitterRegistry` works for single-instance deployments. For multi-instance or serverless, switch to Redis or a message broker.

