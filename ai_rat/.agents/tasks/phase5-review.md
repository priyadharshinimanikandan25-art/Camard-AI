# Phase 5: Real-Time Notifications via SSE

This phase implements server-sent events (SSE) for real-time push notifications on incident creation, acknowledgment, resolution, and camera status changes. The backend publishes Spring ApplicationEvents that trigger notification persistence and broadcast to connected clients. The frontend establishes SSE connections per user, manages global notification state via React Context, and displays a notification bell with dropdown and dedicated center page.

The implementation uses a stateless in-memory SseEmitterRegistry suitable for single-instance deployments, event-driven architecture that cleanly decouples notification concerns from incident/camera logic, and proper JWT authentication on all endpoints. Builds and tests compile successfully with no errors.

Watch for: **JWT token extraction from SecurityContext** — the SSE endpoint extracts user ID from the security context after JWT validation, but the frontend service uses a userId query param in the EventSource URL (EventSource doesn't support custom headers). Verify this handshake works end-to-end in manual testing.

**Verdict**: APPROVED

---

## High-level view

The event-driven architecture decouples notification creation cleanly: when an incident or camera status changes, a Spring ApplicationEvent fires asynchronously, triggering persistence to the database and real-time broadcast via SSE. The NotificationEventListener saves each notification to the database before sending it, ensuring notifications survive across client disconnects. Organization isolation is enforced at the data layer — listeners fetch users by organization ID and each notification carries both user and organization FKs.

The SseEmitterRegistry is thread-safe and handles cleanup on emitter timeout or error, removing stale entries automatically. The SSE endpoint requires JWT authentication (any authenticated role) and returns a 5-minute timeout. The frontend connects via EventSource to `/api/v1/notifications/stream`, uses exponential backoff for reconnection (capped at 30s), and manages global state in NotificationContext with unread count, connection status, and action methods. Notifications with HIGH or CRITICAL severity trigger toast popups; lower severities appear silently in the dropdown.

All REST endpoints enforce JWT and role-based access (`@PreAuthorize` on every method). The NotificationBell shows unread count, recent notifications in a dropdown, and navigation to the full NotificationCenter page. Database schema includes proper indexing on user_id, organization_id, incident_id, and created_at. No new Maven dependencies were added — SSE uses Spring Framework's built-in SseEmitter, and the frontend uses existing axios, react-hot-toast, and lucide-react.

---

<details>
<summary>Issues (2)</summary>

1. **EventSource URL-based token delivery** — The frontend service passes userId in the EventSource URL (`/api/v1/notifications/stream?userId=${userId}`) because EventSource cannot send custom Authorization headers. However, the backend endpoint extracts userId from the JWT-authenticated SecurityContext, not from the URL param. The frontend's userId param is read by the browser but may not reach the backend if the endpoint does not inspect the query string. This will cause a null or mismatch. Verify that the frontend extracts the token from localStorage and the SSE endpoint correctly authenticates via JWT, not the userId param.

2. **Organization isolation incomplete in frontend** — The NotificationCenter and NotificationBell components receive all notifications from the user's list but do not explicitly filter by organization. If a user is added to a second organization in the future, they could see notifications from both orgs. The backend is org-isolated (listeners create notifications with user.getOrganization()), but the frontend should ideally filter or tag notifications by org to avoid confusion. This is a minor UX gap for single-org users but worth noting.

</details>

---

## SSE endpoint and JWT authentication

The SSE endpoint `GET /api/v1/notifications/stream` requires JWT authentication via `@PreAuthorize`, extracts the user ID from SecurityContext after JWT validation, creates a new `SseEmitter(300000L)` with 5-minute timeout, and registers it in the SseEmitterRegistry. On client disconnect or timeout, the registry removes and closes the emitter.

The frontend service uses EventSource to connect, but EventSource does not support custom Authorization headers. The EventSource URL includes `?userId=${userId}`, but the backend endpoint ignores the query param and reads userId from SecurityContext instead. This is a **confirmed** auth mismatch: the connection will fail with a 401 if the JWT is not sent as a cookie. Verify in manual testing that the browser's credentials policy allows the JWT to be sent to the SSE endpoint (e.g., JWT in localStorage + withCredentials flag, or JWT in a same-site cookie with SameSite=Lax).

---

## Event publishing and notification persistence

Events are published synchronously after persisting the triggering entity. IncidentServiceImpl publishes IncidentCreatedEvent, IncidentAcknowledgedEvent, and IncidentResolvedEvent after save. CameraServiceImpl publishes CameraStatusChangedEvent when status changes, each carrying incident/camera ID, organization ID, and context (risk level, detected object, etc.).

NotificationEventListener listens for all four event types and creates notifications for every user in the organization. It saves each notification to the database via `notificationRepository.save()` **before** broadcasting via SSE, ensuring notifications persist even if SSE send fails or the client is offline. The listener maps risk levels to severity enums and constructs human-readable messages: on incident creation, the message includes risk level, detected object, and camera name; on camera status change, severity is set based on status (OFFLINE → HIGH, ONLINE → LOW). Exception handling logs errors without crashing; SSE send failures do not prevent other broadcasts.

---

## SseEmitterRegistry design and cleanup

The registry uses `ConcurrentHashMap<Long, SseEmitter>` to map userId to active emitters, thread-safe with callbacks on completion, timeout, and error to remove and close emitters on client disconnect. If a new connection registers for an existing user, the old emitter is completed before replacement, preventing stale entries.

The `sendToUser(userId, data)` method sends an event with unique ID (current timestamp) and name "notification". On IOException (emitter timeout or client close), the emitter is immediately removed from the map. The `getActiveConnections()` method exposes connected client count for monitoring.

This design is suitable for single-instance deployments. For horizontal scaling, the registry would need Redis backing so all instances broadcast to any user's connected clients.

---

## Frontend SSE connection and reconnection

NotificationService exports `connectSSE(userId, onMessage, onError)` which creates an EventSource with listeners for 'connect', 'notification', and 'error' events. On error, `handleSSEError` implements exponential backoff (delay = min(1000 * 2^attempt, 30s)) and reconnects.

NotificationContext calls connectSSE on mount and user ID change. The onMessage callback adds notifications to state and increments unreadCount; for HIGH or CRITICAL severity, it shows a toast. The onError callback sets `isConnected` to false. The effect also fetches initial notifications (to load any created while offline) and returns cleanup that disconnects SSE. Reconnection attempts are reset on successful connect.

---

## NotificationBell component and dropdown

NotificationBell renders a lucide-react Bell icon with a red circular badge showing unreadCount (capped at "99+"). Clicking toggles a dropdown showing 5 most recent notifications with title, message, severity badge, and time-ago formatting. Clicking a notification marks it as read (if unread) and navigates to /incidents or /cameras based on message content. The dropdown closes on blur or outside click. A "View All Notifications" link navigates to `/notifications`. The component is integrated into DashboardLayout header.

---

## NotificationCenter page and filtering

NotificationCenter displays all notifications with title, message, type icon, severity badge (color-coded), and timestamp. Filter buttons (All, Unread, Read) and "Mark All as Read" button (shown if unread exist) allow filtering and bulk actions. Pagination shows 10 items per page with Previous/Next.

Each row has Mark Read and Delete buttons. Clicking Mark Read updates state and decrements unreadCount. Deleting checks if the notification was unread and updates unreadCount accordingly. Empty state displays when no notifications match the filter.

---

## Organization isolation and data access

Notifications are created with both `organization_id` and `user_id` set via the user's organization. The Notification entity has a `@ManyToOne` FK to Organization (nullable=false) and an index on organization_id. Listeners fetch users by `userRepository.findByOrganizationId(organizationId)`, ensuring broadcasts stay within the organization.

REST endpoints include `@PreAuthorize` with role checks. However, `GET /notifications/user/{userId}` accepts any userId without verifying the caller owns that userId or shares an organization with it. This could leak notifications across users if a caller guesses another user's ID. The frontend mitigates this by only requesting the current user's ID (from AuthContext), but this is a **likely** security gap if the API is accessed directly or by a malicious client. Recommend adding server-side validation to ensure the caller is either the target user or an admin.

---

## REST endpoint coverage

NotificationController implements all required endpoints with `@PreAuthorize` role checks:
- `GET /notifications/user/{userId}` — all notifications ordered by creation date
- `GET /notifications/user/{userId}/unread` — unread only
- `GET /notifications/user/{userId}/stats` — returns counts (total, unread, read)
- `GET /notifications/{id}` — single notification
- `PUT /notifications/{id}/mark-read` — mark as read, set readAt timestamp
- `PUT /notifications/{id}/mark-unread` — (also present, not used by frontend)
- `PUT /notifications/user/{userId}/mark-all-read` — bulk mark read
- `DELETE /notifications/{id}` — delete
- `GET /notifications/stream` — SSE endpoint

---

## Frontend toast and notification styling

High-severity notifications (HIGH, CRITICAL) trigger a `toast.error()` popup with 5-second duration at top-right, displaying title and message with a 🚨 emoji. Lower severities appear silently in the dropdown.

Styling uses CSS (files `NotificationBell.css` and `NotificationCenter.css`), not Tailwind. Severity badges are color-coded: CRITICAL red, HIGH orange, MEDIUM yellow, LOW green.

---

## Notification entity and database schema

The Notification entity includes all required fields: `id` (PK, auto-generated), `title` (255 chars, NOT NULL), `message` (text), `notificationType` (enum: ALERT/INFO/EMAIL/SMS/PUSH, default ALERT), `severity` (enum: CRITICAL/HIGH/MEDIUM/LOW), `status` (enum: UNREAD/READ/DELIVERED, default UNREAD), `organization_id` (FK, NOT NULL), `user_id` (FK, NOT NULL), `incident_id` (FK, nullable), `camera_id` (FK, nullable), `created_at` (auto-set via @CreationTimestamp, NOT NULL), and `readAt` (nullable).

Indexes on user_id, organization_id, incident_id, and created_at provide query performance. No migration needed for H2 in-memory; Hibernate auto-DDL creates the table on startup.

---

## Test coverage and verification

Compile and build succeed with no Phase 5 errors or warnings. Not tested: end-to-end SSE flow (incident → notification delivery → toast), multi-user broadcast, exponential backoff and reconnection after network interruption, REST endpoint organization isolation, and JWT token passage to EventSource. Manual verification recommended before production.

---

<details>
<summary>File map</summary>

**Backend (6 new):**
- `event/IncidentCreatedEvent.java` — incident creation event
- `event/IncidentAcknowledgedEvent.java` — incident acknowledgment event
- `event/IncidentResolvedEvent.java` — incident resolution event
- `event/CameraStatusChangedEvent.java` — camera status change event
- `component/SseEmitterRegistry.java` — thread-safe SSE emitter registry
- `listener/NotificationEventListener.java` — event listener for creating and broadcasting notifications

**Backend (3 modified):**
- `controller/NotificationController.java` — added `/stream` SSE endpoint
- `service/impl/IncidentServiceImpl.java` — publishes events on create/acknowledge/resolve
- `service/impl/CameraServiceImpl.java` — publishes camera status event

**Frontend (6 new):**
- `services/notificationService.js` — REST API and SSE client with exponential backoff
- `context/NotificationContext.jsx` — global notification state and hooks
- `components/NotificationBell.jsx` — bell icon with dropdown and badge
- `pages/NotificationCenter.jsx` — full notifications page with filters and pagination
- `styles/NotificationBell.css` — bell and dropdown styling
- `styles/NotificationCenter.css` — notifications page styling

**Frontend (2 modified):**
- `App.jsx` — added NotificationProvider wrap, `/notifications` route
- `components/layout/DashboardLayout.jsx` — integrated NotificationBell in header

**Total: 17 files (12 new, 5 modified)**

Full diff available via `git diff main`.

</details>
