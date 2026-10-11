# Phase 4 Implementation Plan: Frontend Integration with Backend APIs

**Objective:** Connect the React frontend to the locked Spring Boot backend APIs (Phases 1-3).  
**Frontend Location:** `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\camard-ai-frontend`  
**Backend Location:** `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\ai_rat`

---

## Project Context Summary

### Frontend Stack
- **React:** 19.0.0 (functional components with hooks)
- **Routing:** React Router DOM 6.26.0
- **State Management:** React Context API (existing AuthContext in place)
- **HTTP Client:** Axios 1.7.2
- **UI Framework:** Tailwind CSS 3.4.6 (dark theme)
- **Build Tool:** Vite 5.3.4
- **UI Library:** Lucide React, react-icons, Framer Motion, react-hot-toast

### Key Existing Infrastructure
- **AuthContext:** Located at `src/context/AuthContext.jsx` — manages user, token, loading, login/logout; stores in localStorage
- **ProtectedRoute:** Located at `src/components/ProtectedRoute.jsx` — guards pages by JWT token and role
- **cameraService:** Located at `src/services/cameraService.js` — basic camera CRUD without auth headers
- **Vite Proxy:** `http://localhost:8080/api` proxied to avoid CORS in dev
- **Pages Already Exist:** Login, Register, CameraManagement, Incidents, Dashboards (admin, manager, operator, viewer, security officer), Reports, Notifications, Analytics, Settings
- **Most Pages Are Stubs:** Only Login, Register, and CameraManagement are functional; others show placeholder UI

### Backend API Reference (Locked)
All endpoints except auth require `Authorization: Bearer <token>` header.

**Auth (public):**
- `POST /api/auth/register` → `{success, data: {token, tokenType, userId, email, fullName, role}}`
- `POST /api/auth/login` → `{success, data: {token, tokenType, userId, email, fullName, role}}`

**Protected:**
- `GET /api/users/me` → current user profile
- `GET /api/cameras`, `POST /api/cameras`, `GET /api/cameras/{id}`, `PUT /api/cameras/{id}/status?status=ACTIVE|INACTIVE|MAINTENANCE`
- `GET /api/incidents`, `POST /api/incidents`, `POST /api/incidents/{id}/acknowledge?notes=`, `POST /api/incidents/{id}/resolve?resolutionNotes=`
- `GET /api/organizations`, `GET /api/organizations/{id}`

---

## Architectural Decisions

### 1. API Service Layer
**Decision:** Replace axios direct calls with a centralized API service layer using Axios with JWT interceptor.  
**Rationale:** The existing `cameraService.js` bypasses auth headers. A centralized service with interceptors handles JWT injection, token refresh capability, and consistent error handling across all API calls.

**Service Structure:**
- `src/services/api.js` — Axios instance with request/response interceptors
- `src/services/authService.js` — Auth endpoints (/login, /register)
- `src/services/cameraService.js` — Camera endpoints (refactored to use API instance)
- `src/services/incidentService.js` — Incident endpoints
- `src/services/organizationService.js` — Organization endpoints
- `src/services/userService.js` — User profile endpoints

Error handling: 401 → logout, 403 → show "Access Denied" modal, 5xx → toast error with retry option.

### 2. State Management
**Decision:** Extend existing React Context (AuthContext) for global user/token state; use local component state with React hooks for page-level data.  
**Rationale:** The project already has AuthContext working. Adding a separate context for camera/incident data would over-engineer; pages load data on mount and component state is sufficient for Phase 4.

### 3. Protected Routes
**Decision:** Keep ProtectedRoute as-is; it checks token and allowedRoles. No changes needed.

### 4. Component Patterns
- **Modal Forms:** Use existing patterns from CameraManagement (add/edit modals with validation)
- **Tables:** Implement responsive tables with filtering, sorting, search
- **Status Badges:** Use Tailwind color classes (green/red/yellow)
- **Loading States:** Spinner component or skeleton loaders
- **Error Handling:** Toast notifications via react-hot-toast (already configured)

---

## Implementation Plan

### Phase 4.1: API Service Layer Foundation

- [ ] 1. Create centralized Axios instance with JWT interceptor.
      Files: `src/services/api.js`
      Details:
        - Axios instance with base URL for `/api`
        - Request interceptor: Attach `Authorization: Bearer <token>` from localStorage
        - Response interceptor: Handle 401 (logout + redirect), 403 (show modal), 5xx (show toast)
        - Export instance for use in all service files
      Verify: `npm run build` succeeds with no errors.

- [ ] 2. Create authService.js for auth API calls.
      Files: `src/services/authService.js`
      Details:
        - `login(email, password)` → calls `POST /api/auth/login`, returns data
        - `register(fullName, email, password, phoneNumber, role)` → calls `POST /api/auth/register`, returns data
        - Both use the centralized API instance
      Verify: `npm run build` succeeds.

- [ ] 3. Update cameraService.js to use centralized API instance and inject JWT.
      Files: `src/services/cameraService.js` (replace existing)
      Details:
        - Replace all axios calls with centralized instance
        - Keep function signatures (getAllCameras, getCameraById, createCamera, etc.)
        - Add new method: `updateCameraStatus(id, status)` for status endpoints
      Verify: `npm run build` succeeds.

- [ ] 4. Create incidentService.js for incident API calls.
      Files: `src/services/incidentService.js`
      Details:
        - `getIncidents()` → `GET /api/incidents`
        - `createIncident(data)` → `POST /api/incidents`
        - `acknowledgeIncident(id, notes)` → `POST /api/incidents/{id}/acknowledge?notes={notes}`
        - `resolveIncident(id, resolutionNotes)` → `POST /api/incidents/{id}/resolve?resolutionNotes={resolutionNotes}`
        - All use centralized API instance
      Verify: `npm run build` succeeds.

- [ ] 5. Create organizationService.js for organization API calls.
      Files: `src/services/organizationService.js`
      Details:
        - `getOrganizations()` → `GET /api/organizations`
        - `getOrganizationById(id)` → `GET /api/organizations/{id}`
        - All use centralized API instance
      Verify: `npm run build` succeeds.

- [ ] 6. Create userService.js for user profile endpoint.
      Files: `src/services/userService.js`
      Details:
        - `getCurrentUser()` → `GET /api/users/me`
        - Use centralized API instance
      Verify: `npm run build` succeeds.

### Phase 4.2: Update Login & Register Pages

- [ ] 7. Update Login.jsx to use authService.
      Files: `src/pages/auth/Login.jsx`
      Details:
        - Replace inline axios call with `authService.login(email, password)`
        - Keep existing toast notifications and navigation logic
        - No UI changes; only API service layer swap
      Verify: `npm run build` succeeds; manual test: npm run dev, navigate to /login, enter credentials, verify redirect to dashboard.

- [ ] 8. Update Register.jsx to use authService.
      Files: `src/pages/auth/Register.jsx`
      Details:
        - Replace inline axios call with `authService.register(...)`
        - Keep existing validation and UI
      Verify: `npm run build` succeeds; manual test on /register.

### Phase 4.3: Implement Incident Management Pages

- [ ] 9. Create comprehensive Incidents.jsx page.
      Files: `src/pages/Incidents.jsx` (replace stub)
      Details:
        - Fetch incidents on mount using `incidentService.getIncidents()`
        - Display table with columns: ID, description, status, createdAt, actions
        - Filter by status (NEW, ACKNOWLEDGED, RESOLVED)
        - Search by description
        - Add modal for creating new incident (button visible to OPERATOR, MANAGER, ADMIN)
        - Add modal for acknowledging incident (input for notes)
        - Add modal for resolving incident (input for resolutionNotes)
        - Status badges: NEW (blue), ACKNOWLEDGED (yellow), RESOLVED (green)
        - Loading spinner while fetching
        - Error toast on API failure
        - Role-based visibility (VIEWER can only view, OPERATOR/MANAGER can acknowledge, ADMIN can resolve)
      Verify: `npm run dev` on :3000, navigate to /incidents, verify table loads, test create/acknowledge/resolve modals with valid JWT.

- [ ] 10. Create IncidentDetail.jsx page for single incident view.
       Files: `src/pages/incidents/IncidentDetail.jsx` (new)
       Details:
         - Route: `/incidents/:id`
         - Fetch incident by ID using `incidentService.getIncidentById(id)` (add this method to service)
         - Display full incident details (description, attachments, timeline)
         - Show buttons to acknowledge/resolve based on status and role
         - Back button to /incidents
       Verify: `npm run build` succeeds; route added to App.jsx.

### Phase 4.4: Enhance Camera Management Page

- [ ] 11. Update CameraManagement.jsx to use refactored cameraService with JWT.
       Files: `src/services/cameraManagement.jsx` (no changes needed if service layer handles JWT)
       Details:
         - Verify that getAllCameras, createCamera, updateCamera, deleteCamera all inject JWT via service layer
         - Test create/edit/delete operations in dev
       Verify: `npm run dev`, navigate to /cameras, verify CRUD operations work with JWT token.

- [ ] 12. Implement camera status update functionality.
       Files: `src/pages/cameras/CameraManagement.jsx`
       Details:
         - Add dropdown to status column to change ACTIVE/INACTIVE/MAINTENANCE
         - On change, call `cameraService.updateCameraStatus(id, newStatus)`
         - Show loading state and toast on success/error
       Verify: `npm run dev`, update camera status and confirm backend reflects change.

### Phase 4.5: Implement Dashboards (Role-Based Data)

- [ ] 13. Update AdminDashboard.jsx to load real data.
       Files: `src/pages/dashboards/AdminDashboard.jsx`
       Details:
         - Fetch total users count (add endpoint if needed; for now, mock or use /users/me for context)
         - Fetch total cameras using `cameraService.getAllCameras()`
         - Fetch total incidents using `incidentService.getIncidents()`
         - Display stats in cards
         - Display recent incidents table
         - Display camera status breakdown chart (ACTIVE, INACTIVE, MAINTENANCE)
         - Use placeholder mock data if endpoints unavailable; note in findings for later integration
       Verify: `npm run dev`, navigate to /dashboard/admin, verify cards show non-zero counts and charts render.

- [ ] 14. Update SecurityOfficerDashboard.jsx.
       Files: `src/pages/dashboards/SecurityOfficerDashboard.jsx`
       Details:
         - Fetch incidents (filtered to NEW status)
         - Fetch active cameras only
         - Show incident stats and recent incidents
         - Show dashboard cards for alerts, cameras online
       Verify: `npm run dev`, navigate to /dashboard/security officer.

- [ ] 15. Update ManagerDashboard.jsx.
       Files: `src/pages/dashboards/ManagerDashboard.jsx`
       Details:
         - Fetch camera stats (breakdown by status)
         - Fetch incident stats (breakdown by status)
         - Show summary cards and charts
       Verify: `npm run dev`, navigate to /dashboard/manager.

- [ ] 16. Update OperatorDashboard.jsx.
       Files: `src/pages/dashboards/OperatorDashboard.jsx`
       Details:
         - Fetch assigned cameras (mock: all cameras for now)
         - Fetch recent incidents to monitor
         - Simple layout with camera list and incident alerts
       Verify: `npm run dev`, navigate to /dashboard/operator.

- [ ] 17. Update ViewerDashboard.jsx.
       Files: `src/pages/dashboards/ViewerDashboard.jsx`
       Details:
         - Read-only dashboard
         - Fetch and display cameras and incidents (no edit buttons)
         - Show summary stats
       Verify: `npm run dev`, navigate to /dashboard/viewer, confirm no edit/create buttons visible.

### Phase 4.6: Build & Run Verification

- [ ] 18. Run build and test suite.
       Files: (all modified files above)
       Commands:
         - `npm run build` — must succeed with no errors
         - `npm run dev` — start dev server on :3000
       Verify: Build completes, dev server starts, no console errors.

- [ ] 19. Manual end-to-end test in dev.
       Details:
         - Start backend (Spring Boot on :8080)
         - Start frontend dev server (Vite on :3000)
         - Test login flow: /login → enter credentials → redirect to dashboard
         - Test camera list: navigate to /cameras → verify table loads with JWT header
         - Test incident list: navigate to /incidents → verify table loads
         - Test create incident: click Add, fill form, submit → verify POST with JWT
         - Test status update: change camera status → verify PUT with JWT
         - Test logout: click logout → redirect to /login, localStorage cleared
       Verify: All operations complete successfully with proper JWT headers and error handling.

---

## File Structure Overview

After Phase 4.4 completion:

```
camard-ai-frontend/src/
├── services/
│   ├── api.js                  (NEW - Axios instance with interceptors)
│   ├── authService.js          (NEW - Auth endpoints)
│   ├── cameraService.js        (UPDATED - Use centralized API)
│   ├── incidentService.js      (NEW - Incident endpoints)
│   ├── organizationService.js  (NEW - Organization endpoints)
│   └── userService.js          (NEW - User profile endpoint)
├── pages/
│   ├── auth/
│   │   ├── Login.jsx           (UPDATED - Use authService)
│   │   └── Register.jsx        (UPDATED - Use authService)
│   ├── cameras/
│   │   └── CameraManagement.jsx (UPDATED - Use JWT-aware cameraService)
│   ├── dashboards/
│   │   ├── AdminDashboard.jsx  (UPDATED - Load real data)
│   │   ├── SecurityOfficerDashboard.jsx (UPDATED)
│   │   ├── ManagerDashboard.jsx (UPDATED)
│   │   ├── OperatorDashboard.jsx (UPDATED)
│   │   └── ViewerDashboard.jsx (UPDATED)
│   ├── incidents/
│   │   ├── Incidents.jsx       (UPDATED - Full incident table & modals)
│   │   └── IncidentDetail.jsx  (NEW - Single incident view)
│   └── ... (other pages with stubs; not modified in Phase 4)
├── context/
│   └── AuthContext.jsx         (NO CHANGES - Already sufficient)
├── components/
│   └── ProtectedRoute.jsx      (NO CHANGES)
└── App.jsx                     (UPDATED - Add route for IncidentDetail)
```

---

## Build & Run Commands

**Prerequisites:**
- Backend running on `http://localhost:8080` with Phases 1–3 complete
- Node.js 18+ and npm installed

**Build:**
```bash
cd c:\Users\PRIYA DHARSHINI\Downloads\camard AI\camard-ai-frontend
npm install  # If dependencies not yet installed
npm run build
```

**Development:**
```bash
npm run dev
# Server on http://localhost:3000
# Proxy: /api → http://localhost:8080/api
```

**Production:**
```bash
npm run build
# Outputs to dist/; deploy as static site
```

---

## Testing Strategy

1. **Unit Testing (not in scope for Phase 4):** Jest/Vitest setup postponed.
2. **Manual Testing:**
   - Login/Register: Test auth flow, JWT storage, redirect
   - Protected Pages: Access without token → redirect to /login
   - API Integration: Cameras, Incidents, Organizations — verify data loads and mutations work
   - Role-Based UI: Verify VIEWER sees read-only, ADMIN/OPERATOR see all buttons
   - Error Handling: Test 401/403/5xx responses → verify toasts and redirects
3. **Build Verification:** `npm run build` must exit 0; no TypeScript errors (if TS added later).

---

## Known Limitations & Assumptions

1. **No TypeScript:** Current project is JSX. Plan assumes continued JS. If converting to TypeScript, add tsconfig.json and migrate files.
2. **Mock Data:** User/Camera/Incident counts may use mock data if endpoints unavailable; noted in implementation details.
3. **Real-Time Updates:** WebSocket integration for live incident/camera updates is NOT in Phase 4; Pages polling on mount only.
4. **Pagination:** Incident and camera lists not paginated; all results loaded at once (acceptable for Phase 4 demo scale).
5. **File Upload:** Camera photo/incident attachment upload not implemented; POST endpoints assume JSON only.
6. **Search:** Frontend-side filtering only; no backend search endpoints. Acceptable for <1000 records.
7. **No Token Refresh:** JWT refresh logic not implemented; assumes token lives for session duration. If 401 received, logout and re-login.

---

## Acceptance Criteria

Phase 4 is **complete** when:
1. ✅ All service files (api.js, authService.js, etc.) created and inject JWT headers
2. ✅ Login/Register pages use authService and successfully authenticate users
3. ✅ Camera management page loads, creates, edits, deletes cameras with JWT
4. ✅ Incident page loads, creates, acknowledges, resolves incidents with JWT
5. ✅ All dashboards load real data from backend APIs
6. ✅ Protected routes block unauthorized access; role-based UI works
7. ✅ Error handling (401, 403, 5xx) shows appropriate toasts/modals
8. ✅ `npm run build` succeeds with no errors
9. ✅ Dev server starts on :3000, frontend communicates with backend on :8080 via proxy
10. ✅ Manual end-to-end test passes: login → view dashboards → create/update/delete resources → logout

---

## Notes for Implementer

- **Do NOT modify backend code.** Phases 1–3 are locked.
- **JWT Token:** AuthContext stores in localStorage as `token`. Extract from response data after login/register as `token` field (not `accessToken`).
- **CORS:** Vite proxy in vite.config.js handles /api → localhost:8080, so no CORS headers needed in dev. In production, backend must configure CORS.
- **Error Messages:** Use `error.response?.data?.message` for backend error text; fall back to generic "Something went wrong" if unavailable.
- **Toast Notifications:** React-hot-toast already configured in App.jsx. Use `toast.success()`, `toast.error()` in pages.
- **Icons:** Use lucide-react or react-icons (already in package.json). Maintain visual consistency with Login page style.
- **Tailwind Theme:** Dark theme (gradient-dark, glassmorphism) already configured. Reference existing pages for class names.
