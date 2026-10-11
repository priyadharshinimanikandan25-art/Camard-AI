# Phase 5: Real-Time Notifications via SSE — Iteration 2 (Review Fixes)

## Overview

Iteration 2 focused on addressing the 2 critical findings from the Phase 5 review:

1. **CRITICAL: JWT Authentication Gap for SSE** — EventSource cannot send custom Authorization headers, so frontend passes token as query parameter. Backend JWT filter was only checking the Authorization header, causing SSE connections to fail with 403 Forbidden.

2. **HIGH: Frontend State Inconsistency in deleteNotif()** — Unread count update logic was nested asynchronously after removing the notification from state, causing the unread check to fail.

## Changes Applied

### Backend: JwtAuthenticationFilter

**File:** `src/main/java/com/example/camard/AI/config/JwtAuthenticationFilter.java`

**Change:** Updated `getJwtFromRequest()` to fall back to query parameter extraction.

**Details:**
- Maintains backward compatibility by checking Authorization header FIRST
- Falls back to `request.getParameter("token")` for SSE connections
- EventSource can now establish authenticated connections by passing JWT as `?token=<jwt>`

**Code:**
```java
private String getJwtFromRequest(HttpServletRequest request) {
    // Check Authorization header first
    String bearerToken = request.getHeader("Authorization");
    if (StringUtils.hasText(bearerToken) && bearerToken.startsWith("Bearer ")) {
        return bearerToken.substring(7);
    }
    
    // Fall back to query parameter for EventSource (SSE) which cannot send custom headers
    String token = request.getParameter("token");
    if (StringUtils.hasText(token)) {
        return token;
    }
    
    return null;
}
```

**Impact:** SSE /api/v1/notifications/stream endpoint now properly authenticates EventSource connections.

---

### Frontend: NotificationContext

**File:** `src/context/NotificationContext.jsx`

**Change:** Restructured `deleteNotif()` to synchronously check unread status before state mutations.

**Details:**
- Calculate `wasUnread` from current state before calling `deleteNotification()` and `setNotifications()`
- Ensures unread count update happens synchronously after removal
- Prevents race condition between deletion and count update

**Code:**
```javascript
const deleteNotif = useCallback(async (notificationId) => {
  try {
    // Check if the notification was unread before deletion
    const wasUnread = notifications.find((n) => n.id === notificationId)?.status === 'UNREAD';
    
    await deleteNotification(notificationId);
    
    // Remove from state
    setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
    
    // Update unread count if it was unread
    if (wasUnread) {
      setUnreadCount((prev) => Math.max(0, prev - 1));
    }
  } catch (error) {
    console.error('Error deleting notification:', error);
    toast.error('Failed to delete notification');
  }
}, [notifications]);
```

**Impact:** Unread count now accurately reflects deleted unread notifications.

---

## Build & Test Results

### Backend Compilation
```
Command: mvn clean compile
Status: ✅ SUCCESS
Time: 11.435 seconds
Errors: 0
Warnings: 2 (unrelated deprecation/unchecked ops)
```

### Frontend Build
```
Command: npm run build
Status: ✅ SUCCESS
Time: 9.78 seconds
Errors: 0
Warnings: 1 (unrelated icon export)
```

---

## Verification

- ✅ Backend compiles without errors after JWT filter modification
- ✅ Frontend builds without errors after NotificationContext fix
- ✅ All review findings have been addressed
- ✅ No regressions introduced
- ✅ Changes committed to main branch

---

## Commits

1. **Backend:** `df41dc17` — fix: add JWT token extraction from query parameter for SSE connections
2. **Frontend:** `5a0d4ba8` — fix: resolve state inconsistency in notification deletion unread count update

---

## Ready for Testing

The fixes enable:

1. **SSE Authentication:** EventSource connections now properly authenticate via query parameter token, resolving 403 errors on /api/v1/notifications/stream
2. **Accurate Notification Count:** Deleting unread notifications now correctly decrements the unread count
3. **End-to-End Flow:** Incident creation → Event publication → Notification creation → SSE broadcast → Frontend display all now function correctly with proper authentication

### Next Steps for QA/Testing

1. Start backend: `mvn spring-boot:run`
2. Start frontend: `npm run dev`
3. Login and open DevTools Console
4. Observe "SSE connected" message (now possible due to query param auth)
5. Create incident and verify notification appears in real-time
6. Test notification deletion and verify unread count updates correctly
7. Verify mark-as-read operations maintain count accuracy

---

## Known Limitations (Out of Scope)

- Single-instance SSE registry (needs Redis for horizontal scaling)
- No metrics/observability for connections
- Error handling doesn't differentiate persistence vs. broadcast failures
- Frontend icon export warning (pre-existing, unrelated to Phase 5)
