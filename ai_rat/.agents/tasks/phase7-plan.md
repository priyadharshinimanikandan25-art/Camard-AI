# Phase 7 Implementation Plan: Analytics

## Project Context

**Backend (Spring Boot)**: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\ai_rat`
- Port: 8080
- Package: `com.example.camard.AI`
- Database: H2 (in-memory for now)
- Existing patterns: ApiResponse DTO wrapper, @PreAuthorize role checks, @Transactional(readOnly=true) for queries, org-scoped queries

**Frontend (React)**: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\camard-ai-frontend`
- Port: 5173
- Build: Vite
- Chart library: chart.js + react-chartjs-2 (already installed; recharts NOT present)
- Existing patterns: axios with apiClient, lazy routes, toast notifications, ProtectedRoute with roles

**Key Codebase Findings**:
- Incident table: fields are `id`, `camera_id`, `organization_id`, `incident_type` (CROWDING, etc.), `severity` (ENUM), `risk_level` (ENUM), `crowd_count` (nullable int), `confidence` (nullable double), `status` (NEW/ACKNOWLEDGED/RESOLVED), `detected_at` (datetime)
- Camera table: fields are `id`, `organization_id`, `camera_name`, `status` (ENUM: ONLINE/OFFLINE), `last_active` (datetime)
- Org-scoped queries required: all analytics endpoints must filter by `organization_id` from authenticated user
- DetectionServiceImpl uses `@Query(nativeQuery=true)` patterns; IncidentRepository has multi-tenant queries
- SecurityConfig permits `/api/v1/detections/**` publicly; all other endpoints require JWT + role check
- Frontend uses chart.js (not recharts); will use Chart.js for all visualizations

## Implementation Decisions

1. **Chart Library**: Use chart.js + react-chartjs-2 (already installed) instead of recharts. Avoids new dependency and aligns with existing frontend patterns.

2. **DTO Pattern**: Follow UserDTO pattern: Lombok @Data @Builder @NoArgsConstructor @AllArgsConstructor with JavaDoc comments.

3. **SQL Aggregation**: Use @Query(nativeQuery=true) with COUNT, SUM, AVG, GROUP BY for performance. Org-scoped via WHERE organization_id = :orgId.

4. **API Endpoints**: All at `/api/v1/analytics/*` with @PreAuthorize("hasAnyRole('VIEWER','ANALYST','MANAGER','ADMIN')") to match scope definition.

5. **Response Wrapper**: Use ApiResponse<T> for all endpoints, consistent with existing pattern.

6. **Frontend State**: Use useState for chart data, fetched via apiClient; no Redux needed per existing pattern.

7. **Time-Range Filter**: Optional query params `startDate` and `endDate` (ISO 8601 strings); default to last 30 days if not provided.

8. **Data Grouping**: Optional query param `groupBy` (DAY, WEEK, MONTH); default to DAY.

9. **Database**: No Flyway migration needed; H2 with Hibernate ddl-auto=create-drop will auto-create tables. For production, customer will handle migration.

## Implementation Order

### PHASE 1: Backend Analytics API (all files, no frontend changes)
Implementer: wf-coder (Backend agent)

#### Step 1: Create Analytics DTOs
Files to create:
- `src/main/java/com/example/camard/AI/dto/analytics/IncidentTrendDTO.java`
- `src/main/java/com/example/camard/AI/dto/analytics/CrowdMetricsDTO.java`
- `src/main/java/com/example/camard/AI/dto/analytics/CameraStatusDTO.java`
- `src/main/java/com/example/camard/AI/dto/analytics/SeverityBreakdownDTO.java`
- `src/main/java/com/example/camard/AI/dto/analytics/DetectionAccuracyDTO.java`
- `src/main/java/com/example/camard/AI/dto/analytics/OrganizationMetricsDTO.java`

**IncidentTrendDTO** fields:
```java
@Data @Builder @NoArgsConstructor @AllArgsConstructor
private String timestamp;        // ISO date or date-string based on groupBy
private long incidentCount;      // COUNT(*)
private long highSeverityCount;  // COUNT where severity='HIGH'
private double avgConfidence;    // AVG(confidence)
```

**CrowdMetricsDTO** fields:
```java
@Data @Builder @NoArgsConstructor @AllArgsConstructor
private long totalCrowdIncidents;      // COUNT(crowd_count IS NOT NULL)
private int maxCrowdCount;             // MAX(crowd_count)
private int minCrowdCount;             // MIN(crowd_count)
private double avgCrowdCount;          // AVG(crowd_count)
private double avgCrowdConfidence;     // AVG(crowd_confidence)
private String peakTimeOfDay;          // HOUR with max incidents (e.g., "14:00")
```

**CameraStatusDTO** fields:
```java
@Data @Builder @NoArgsConstructor @AllArgsConstructor
private Long cameraId;
private String cameraName;
private String status;           // ONLINE or OFFLINE (enum as string)
private LocalDateTime lastActive;
private long incidentsInPeriod;   // COUNT(incidents) for this camera in period
```

**SeverityBreakdownDTO** fields:
```java
@Data @Builder @NoArgsConstructor @AllArgsConstructor
private long highCount;     // COUNT where severity='HIGH' or risk_level='CRITICAL'
private long mediumCount;   // COUNT where severity='MEDIUM' or risk_level='MEDIUM'
private long lowCount;      // COUNT where severity='LOW' or risk_level='LOW'
private long totalCount;
private double highPercentage;
private double mediumPercentage;
private double lowPercentage;
```

**DetectionAccuracyDTO** fields:
```java
@Data @Builder @NoArgsConstructor @AllArgsConstructor
private long crowdDetectionCount;      // triggered_by='CROWD_DETECTION'
private long manualDetectionCount;     // triggered_by='MANUAL'
private double crowdDetectionAccuracy; // (resolved count / total count) for crowd
private String averageDetectionTime;   // average time from detected_at to resolved_at
```

**OrganizationMetricsDTO** fields:
```java
@Data @Builder @NoArgsConstructor @AllArgsConstructor
private Long organizationId;
private String organizationName;
private long totalIncidents;
private long onlineCameras;
private long offlineCameras;
private double avgIncidentsPerDay;
private String mostActiveCamera;
private LocalDateTime lastIncidentAt;
```

Verification: 
- Run: `mvn clean compile` in `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\ai_rat`
- Expected: Build succeeds, no compilation errors

---

#### Step 2: Add Query Methods to IncidentRepository
Files to modify:
- `src/main/java/com/example/camard/AI/repository/IncidentRepository.java`

Add these @Query methods (nativeQuery=true, org-scoped):

```java
// Incident trends with grouping (supports DAY, WEEK, MONTH grouping)
@Query(value = 
    "SELECT DATE_TRUNC(':groupBy', i.detected_at) as timestamp, " +
    "       COUNT(*) as incident_count, " +
    "       COUNT(CASE WHEN i.severity IN ('HIGH', 'CRITICAL') THEN 1 END) as high_severity, " +
    "       AVG(CAST(i.confidence AS FLOAT)) as avg_confidence " +
    "FROM incidents i " +
    "WHERE i.organization_id = :orgId " +
    "  AND i.detected_at >= :startDate " +
    "  AND i.detected_at < :endDate " +
    "GROUP BY DATE_TRUNC(':groupBy', i.detected_at) " +
    "ORDER BY timestamp ASC",
    nativeQuery = true)
List<Map<String, Object>> findIncidentTrends(
    @Param("orgId") Long organizationId,
    @Param("startDate") LocalDateTime startDate,
    @Param("endDate") LocalDateTime endDate,
    @Param("groupBy") String groupBy);

// Crowd metrics
@Query(value =
    "SELECT COUNT(*) as total_crowd, " +
    "       MAX(CAST(i.crowd_count AS INTEGER)) as max_crowd, " +
    "       MIN(CAST(i.crowd_count AS INTEGER)) as min_crowd, " +
    "       AVG(CAST(i.crowd_count AS INTEGER)) as avg_crowd, " +
    "       AVG(i.crowd_confidence) as avg_crowd_conf " +
    "FROM incidents i " +
    "WHERE i.organization_id = :orgId " +
    "  AND i.crowd_count IS NOT NULL " +
    "  AND i.detected_at >= :startDate " +
    "  AND i.detected_at < :endDate",
    nativeQuery = true)
Map<String, Object> getCrowdMetrics(
    @Param("orgId") Long organizationId,
    @Param("startDate") LocalDateTime startDate,
    @Param("endDate") LocalDateTime endDate);

// Severity breakdown
@Query(value =
    "SELECT COUNT(*) as total_count, " +
    "       COUNT(CASE WHEN i.severity IN ('HIGH', 'CRITICAL') THEN 1 END) as high_count, " +
    "       COUNT(CASE WHEN i.severity = 'MEDIUM' THEN 1 END) as medium_count, " +
    "       COUNT(CASE WHEN i.severity IN ('LOW', 'INFO') THEN 1 END) as low_count " +
    "FROM incidents i " +
    "WHERE i.organization_id = :orgId " +
    "  AND i.detected_at >= :startDate " +
    "  AND i.detected_at < :endDate",
    nativeQuery = true)
Map<String, Object> getSeverityBreakdown(
    @Param("orgId") Long organizationId,
    @Param("startDate") LocalDateTime startDate,
    @Param("endDate") LocalDateTime endDate);

// Detection accuracy (manual vs crowd-triggered)
@Query(value =
    "SELECT COUNT(CASE WHEN i.triggered_by = 'CROWD_DETECTION' THEN 1 END) as crowd_count, " +
    "       COUNT(CASE WHEN i.triggered_by = 'MANUAL' THEN 1 END) as manual_count, " +
    "       COUNT(i.id) as total_count, " +
    "       AVG(EXTRACT(EPOCH FROM (i.resolved_at - i.detected_at))/3600.0) as avg_resolution_hours " +
    "FROM incidents i " +
    "WHERE i.organization_id = :orgId " +
    "  AND i.status = 'RESOLVED' " +
    "  AND i.detected_at >= :startDate " +
    "  AND i.detected_at < :endDate",
    nativeQuery = true)
Map<String, Object> getDetectionAccuracy(
    @Param("orgId") Long organizationId,
    @Param("startDate") LocalDateTime startDate,
    @Param("endDate") LocalDateTime endDate);
```

Verification:
- Run: `mvn clean compile` in `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\ai_rat`
- Expected: Build succeeds

---

#### Step 3: Add Query Methods to CameraRepository
Files to modify:
- `src/main/java/com/example/camard/AI/repository/CameraRepository.java`

Add these methods:

```java
// Org-scoped: find cameras by organization
List<Camera> findByOrganizationId(Long organizationId);

// Org-scoped: find cameras by org and status
List<Camera> findByOrganizationIdAndStatus(Long organizationId, CameraStatus status);

// Count cameras by org and status
long countByOrganizationIdAndStatus(Long organizationId, CameraStatus status);

// For analytics: get incident count per camera
@Query(value =
    "SELECT c.id, c.camera_name, c.status, c.last_active, COUNT(i.id) as incident_count " +
    "FROM cameras c " +
    "LEFT JOIN incidents i ON c.id = i.camera_id " +
    "  AND i.detected_at >= :startDate " +
    "  AND i.detected_at < :endDate " +
    "WHERE c.organization_id = :orgId " +
    "GROUP BY c.id, c.camera_name, c.status, c.last_active",
    nativeQuery = true)
List<Map<String, Object>> findCameraStatsForOrganization(
    @Param("orgId") Long organizationId,
    @Param("startDate") LocalDateTime startDate,
    @Param("endDate") LocalDateTime endDate);
```

Verification:
- Run: `mvn clean compile`
- Expected: Build succeeds

---

#### Step 4: Create AnalyticsService Interface and Implementation
Files to create:
- `src/main/java/com/example/camard/AI/service/AnalyticsService.java`
- `src/main/java/com/example/camard/AI/service/impl/AnalyticsServiceImpl.java`

**AnalyticsService.java** interface:
```java
public interface AnalyticsService {
    
    List<IncidentTrendDTO> getIncidentTrends(Long orgId, LocalDateTime startDate, LocalDateTime endDate, String groupBy);
    
    CrowdMetricsDTO getCrowdMetrics(Long orgId, LocalDateTime startDate, LocalDateTime endDate);
    
    List<CameraStatusDTO> getCameraStatus(Long orgId, LocalDateTime startDate, LocalDateTime endDate);
    
    SeverityBreakdownDTO getSeverityBreakdown(Long orgId, LocalDateTime startDate, LocalDateTime endDate);
    
    DetectionAccuracyDTO getDetectionAccuracy(Long orgId, LocalDateTime startDate, LocalDateTime endDate);
    
    OrganizationMetricsDTO getOrganizationMetrics(Long orgId, LocalDateTime startDate, LocalDateTime endDate);
}
```

**AnalyticsServiceImpl.java**:
- Annotate with @Service @Slf4j @RequiredArgsConstructor
- Inject IncidentRepository, CameraRepository, OrganizationRepository, UserRepository
- Mark all methods with @Transactional(readOnly=true)
- Implement each method:
  - Call repository query methods
  - Map results to DTOs
  - Return aggregated data
  - Default date range: if startDate/endDate not provided, use last 30 days
  - Default groupBy: DAY if not provided

Key implementation details:
- Use LocalDateTime.now() for current time
- Parse groupBy: if "WEEK", use DATE_TRUNC('week',...); if "MONTH", use DATE_TRUNC('month',...); default "DAY"
- For CrowdMetricsDTO: query crowd metrics, extract peakTimeOfDay by running another query with EXTRACT(HOUR FROM detected_at) GROUP BY hour
- For CameraStatusDTO: loop through cameras, count incidents per camera in period
- For OrganizationMetricsDTO: aggregate all metrics, find mostActiveCamera (camera with most incidents)

Verification:
- Run: `mvn clean compile`
- Expected: Build succeeds

---

#### Step 5: Create AnalyticsController
Files to create:
- `src/main/java/com/example/camard/AI/controller/AnalyticsController.java`

Endpoints (all @PreAuthorize("hasAnyRole('VIEWER','ANALYST','MANAGER','ADMIN')")):

```java
@RestController
@RequestMapping("/api/v1/analytics")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*", maxAge = 3600)
public class AnalyticsController {
    
    private final AnalyticsService analyticsService;
    // Extract org ID from authenticated user via SecurityContextHolder or pass via controller
    
    @GetMapping("/trends")
    public ResponseEntity<ApiResponse<List<IncidentTrendDTO>>> getIncidentTrends(
        @RequestParam(required = false) String startDate,
        @RequestParam(required = false) String endDate,
        @RequestParam(defaultValue = "DAY") String groupBy) {
        // Parse dates, get org ID, call service, return ApiResponse
    }
    
    @GetMapping("/crowd-metrics")
    public ResponseEntity<ApiResponse<CrowdMetricsDTO>> getCrowdMetrics(
        @RequestParam(required = false) String startDate,
        @RequestParam(required = false) String endDate) {
        // Parse dates, get org ID, call service
    }
    
    @GetMapping("/camera-status")
    public ResponseEntity<ApiResponse<List<CameraStatusDTO>>> getCameraStatus(
        @RequestParam(required = false) String startDate,
        @RequestParam(required = false) String endDate) {
        // Call service
    }
    
    @GetMapping("/severity-breakdown")
    public ResponseEntity<ApiResponse<SeverityBreakdownDTO>> getSeverityBreakdown(
        @RequestParam(required = false) String startDate,
        @RequestParam(required = false) String endDate) {
        // Call service
    }
    
    @GetMapping("/accuracy")
    public ResponseEntity<ApiResponse<DetectionAccuracyDTO>> getDetectionAccuracy(
        @RequestParam(required = false) String startDate,
        @RequestParam(required = false) String endDate) {
        // Call service
    }
    
    @GetMapping("/summary")
    public ResponseEntity<ApiResponse<OrganizationMetricsDTO>> getOrganizationSummary(
        @RequestParam(required = false) String startDate,
        @RequestParam(required = false) String endDate) {
        // Call service, return summary metrics
    }
}
```

Details:
- Extract org ID from JWT token via SecurityContextHolder.getContext().getAuthentication().getPrincipal() (UserDetails or custom Principal with orgId)
- OR: modify User entity/UserDetails to include orgId, access via ((UserDetails) principal).orgId
- Parse ISO 8601 date strings: DateTimeFormatter.ISO_LOCAL_DATE_TIME
- Handle missing dates: default to (LocalDateTime.now().minusDays(30), LocalDateTime.now())
- Wrap all responses in ApiResponse<T> using constructor: new ApiResponse<>(message, data, true, 200)
- Add error handling: try-catch, return ApiResponse with success=false, appropriate HTTP status
- Log all requests and errors

Verification:
- Run: `mvn clean compile`
- Expected: Build succeeds

---

#### Step 6: Test Backend Analytics Endpoints (No implementation needed in plan; verify at coding step)
Run backend compilation and spot-check that:
- All DTO classes compile
- AnalyticsService compiles
- AnalyticsController compiles
- SecurityConfig still compiles
- IncidentRepository queries are syntactically valid

Verification:
- Run: `mvn clean package` (or `mvn clean compile` if Maven not available)
- Expected: Successful build with all classes present

---

### PHASE 2: Frontend Analytics Dashboards
Implementer: wf-coder (Frontend agent)

#### Step 7: Install recharts (DECISION OVERRIDE: Use chart.js instead)
**CORRECTION**: chart.js + react-chartjs-2 already installed. Do NOT install recharts. Use Chart.js for all visualizations.

---

#### Step 8: Create Analytics API Service
Files to create:
- `camard-ai-frontend/src/services/analyticsService.js`

```javascript
import apiClient from './api'

export const getIncidentTrends = async (startDate, endDate, groupBy = 'DAY') => {
  const response = await apiClient.get('/analytics/trends', {
    params: { startDate, endDate, groupBy }
  })
  return response.data
}

export const getCrowdMetrics = async (startDate, endDate) => {
  const response = await apiClient.get('/analytics/crowd-metrics', {
    params: { startDate, endDate }
  })
  return response.data
}

export const getCameraStatus = async (startDate, endDate) => {
  const response = await apiClient.get('/analytics/camera-status', {
    params: { startDate, endDate }
  })
  return response.data
}

export const getSeverityBreakdown = async (startDate, endDate) => {
  const response = await apiClient.get('/analytics/severity-breakdown', {
    params: { startDate, endDate }
  })
  return response.data
}

export const getDetectionAccuracy = async (startDate, endDate) => {
  const response = await apiClient.get('/analytics/accuracy', {
    params: { startDate, endDate }
  })
  return response.data
}

export const getOrganizationMetrics = async (startDate, endDate) => {
  const response = await apiClient.get('/analytics/summary', {
    params: { startDate, endDate }
  })
  return response.data
}
```

Verification:
- No build step needed; check file exists and has valid JavaScript syntax
- Frontend will import this service

---

#### Step 9: Create AnalyticsDashboard Component
Files to create:
- `camard-ai-frontend/src/pages/dashboards/AnalyticsDashboard.jsx`

Features:
- Time range selector: date picker for startDate/endDate with presets (Last 7 Days, Last 30 Days, Last 90 Days, Custom)
- GroupBy selector dropdown: DAY, WEEK, MONTH
- Fetch analytics data on mount and when filters change
- Metric cards displaying: total incidents, high severity count, avg confidence, online cameras
- Line chart (Chart.js) showing incident trends over time
- Pie chart showing severity breakdown (HIGH, MEDIUM, LOW percentages)
- Bar chart showing incidents per camera
- Loading state, error handling, refresh button

State variables:
```javascript
const [startDate, setStartDate] = useState(...)  // 30 days ago by default
const [endDate, setEndDate] = useState(...)      // today
const [groupBy, setGroupBy] = useState('DAY')
const [metrics, setMetrics] = useState(null)
const [trends, setTrends] = useState([])
const [breakdown, setBreakdown] = useState(null)
const [cameraStats, setCameraStats] = useState([])
const [loading, setLoading] = useState(false)
const [error, setError] = useState(null)
```

useEffect to fetch data whenever filters change:
```javascript
useEffect(() => {
  const fetchAnalytics = async () => {
    try {
      setLoading(true)
      const [trendRes, summaryRes, breakdownRes, cameraRes] = await Promise.all([
        analyticsService.getIncidentTrends(startDate, endDate, groupBy),
        analyticsService.getOrganizationMetrics(startDate, endDate),
        analyticsService.getSeverityBreakdown(startDate, endDate),
        analyticsService.getCameraStatus(startDate, endDate)
      ])
      // Extract data from ApiResponse wrappers
      if (trendRes.success) setTrends(trendRes.data)
      if (summaryRes.success) setMetrics(summaryRes.data)
      if (breakdownRes.success) setBreakdown(breakdownRes.data)
      if (cameraRes.success) setCameraStats(cameraRes.data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }
  fetchAnalytics()
}, [startDate, endDate, groupBy])
```

Chart configurations:
- Trends line chart: x-axis = timestamp, y-axis = incident count
- Severity pie chart: segments = HIGH/MEDIUM/LOW with counts and percentages
- Camera bar chart: x-axis = camera name, y-axis = incident count

Verification:
- Check component renders without errors (no specific test command needed at this stage)

---

#### Step 10: Create IncidentReport Component
Files to create:
- `camard-ai-frontend/src/pages/reports/IncidentReport.jsx`

Features:
- Fetch all incidents for organization (paginated or all if count < 1000)
- Filters: date range, severity, status (NEW, ACKNOWLEDGED, RESOLVED), incident type, camera
- Sortable table columns: ID, Camera, Type, Severity, Status, Detected At, Acknowledged At, Resolved At
- CSV export button that downloads incident data
- Search bar for camera name or incident ID
- Pagination or infinite scroll

State:
```javascript
const [incidents, setIncidents] = useState([])
const [filteredIncidents, setFilteredIncidents] = useState([])
const [loading, setLoading] = useState(false)
const [filters, setFilters] = useState({
  severity: 'ALL',
  status: 'ALL',
  startDate: ...,
  endDate: ...
})
```

Verification:
- Component renders and can fetch incidents from backend

---

#### Step 11: Create PerformanceDashboard Component
Files to create:
- `camard-ai-frontend/src/pages/dashboards/PerformanceDashboard.jsx`

Features:
- Detection accuracy chart: bar chart showing accuracy percentage over time or by detection method (manual vs crowd)
- Camera uptime chart: horizontal bar showing ONLINE % vs OFFLINE % per camera
- Response time metric: average time from detection to resolution
- Fetch from getDetectionAccuracy and getCameraStatus endpoints
- Similar time range and groupBy filters as AnalyticsDashboard

Verification:
- Component renders with performance metrics

---

#### Step 12: Create exportUtils.js Utility
Files to create:
- `camard-ai-frontend/src/utils/exportUtils.js`

```javascript
/**
 * Download data as CSV file
 * @param {Array} data - Array of objects
 * @param {string} filename - Name of CSV file
 */
export const downloadCSV = (data, filename) => {
  if (!data || data.length === 0) {
    console.warn('No data to export')
    return
  }
  
  // Extract headers from first object
  const headers = Object.keys(data[0])
  
  // Create CSV content
  const csvContent = [
    headers.join(','),
    ...data.map(row =>
      headers.map(header => {
        const value = row[header]
        // Escape quotes and wrap in quotes if contains comma
        if (value && typeof value === 'string' && value.includes(',')) {
          return `"${value.replace(/"/g, '""')}"`
        }
        return value || ''
      }).join(',')
    )
  ].join('\n')
  
  // Create blob and download
  const blob = new Blob([csvContent], { type: 'text/csv' })
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${filename}.csv`
  link.click()
  window.URL.revokeObjectURL(url)
}
```

Verification:
- No build step; utility function is pure JavaScript

---

#### Step 13: Update App.jsx Routes
Files to modify:
- `camard-ai-frontend/src/App.jsx`

Add lazy imports:
```javascript
const AnalyticsDashboard = lazy(() => import('./pages/dashboards/AnalyticsDashboard'))
const IncidentReport = lazy(() => import('./pages/reports/IncidentReport'))
const PerformanceDashboard = lazy(() => import('./pages/dashboards/PerformanceDashboard'))
```

Add routes (inside <Routes>):
```jsx
<Route
  path="/dashboards/analytics"
  element={
    <ProtectedRoute allowedRoles={['VIEWER', 'ANALYST', 'MANAGER', 'ADMIN']}>
      <AnalyticsDashboard />
    </ProtectedRoute>
  }
/>

<Route
  path="/reports/incidents"
  element={
    <ProtectedRoute allowedRoles={['VIEWER', 'ANALYST', 'MANAGER', 'ADMIN']}>
      <IncidentReport />
    </ProtectedRoute>
  }
/>

<Route
  path="/dashboards/performance"
  element={
    <ProtectedRoute allowedRoles={['VIEWER', 'ANALYST', 'MANAGER', 'ADMIN']}>
      <PerformanceDashboard />
    </ProtectedRoute>
  }
/>
```

Verification:
- Frontend build succeeds: `npm run build` in `camard-ai-frontend`

---

#### Step 14: Add Navigation Links to Sidebar
Files to modify:
- `camard-ai-frontend/src/components/layout/Sidebar.jsx` (or Nav component if that's the pattern)

Add links:
```jsx
<Link to="/dashboards/analytics" className="nav-link">
  <FaChartBar /> Analytics
</Link>

<Link to="/reports/incidents" className="nav-link">
  <FaFileAlt /> Incident Reports
</Link>

<Link to="/dashboards/performance" className="nav-link">
  <FaGauge /> Performance
</Link>
```

Verify roles before displaying: Only show to VIEWER+ (all non-OPERATOR users).

Verification:
- Frontend build succeeds
- Navigation links render in UI

---

#### Step 15: Frontend Build & Verification
Run: `npm run build` in `camard-ai-frontend`
Expected: Build succeeds without errors

---

## Summary

**Total files to create**: 
- Backend: 6 DTOs, 1 interface, 1 service impl, 1 controller = 9 files
- Frontend: 1 service, 4 components, 1 utility = 6 files
- Repository modifications: 2 files

**Total files to modify**:
- Backend repository: 2 files (IncidentRepository, CameraRepository)
- Frontend: App.jsx, Sidebar/Nav component

**Dependencies**:
- Phase 1 (Backend) must complete before Phase 2 (Frontend) — frontend calls backend APIs
- Within Phase 1: DTOs → Repository → Service → Controller (dependency order)
- Within Phase 2: analyticsService → components → App routes → Navigation

**Estimated complexity**:
- Backend: Medium — SQL aggregations, org-scoped queries, date parsing
- Frontend: Medium — multiple components, chart.js integration, filters state management

---

Generated: 2026-10-11
Plan file: `c:\Users\PRIYA DHARSHINI\Downloads\camard AI\ai_rat\.agents\tasks\phase7-plan.md`
