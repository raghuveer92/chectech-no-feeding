# No Feeding Dashboard — Chectech Frontend Integration (T243)

Single-screen real-time No Feeding Dashboard built with React 18, TypeScript, Vite, TanStack Query, and Tailwind CSS. Directly integrated with Chectech Manufacturing Execution System APIs.

---

## 1. Environment Configuration & Setup

Create or verify `.env` in the root directory:

```env
# Backend Base URL
VITE_API_BASE_URL=http://182.72.236.143:8082

```

### Installation & Run

```bash
# 1. Install dependencies
npm install

# 2. Start Vite development server
npm run dev

# 3. Production build & preview
npm run build
npm run preview
```

The application will be accessible at `http://localhost:3000`.

### Run on the Windows backend server

The zip includes `dist`, so the Windows server only needs Node.js to run it. From **Command Prompt** in the extracted project directory:

```cmd
set "UPSTREAM_ORIGIN=http://127.0.0.1:8082"
start-dashboard.cmd
```

The launcher uses port 3100 by default. Change `UPSTREAM_ORIGIN` to the backend's actual local address and port. To choose another dashboard port, run `set "PORT=9000"` before `start-dashboard.cmd`.

To rebuild the frontend after changing its source, install a current Node.js LTS release and run:

```powershell
npm ci
npm run build
```

The production server listens on `0.0.0.0:3100` through the launcher, making it reachable through the Windows server's IP. It serves the built dashboard and forwards the dashboard's GET API requests to the configured backend. Both frontend and API requests use the same browser origin. Allow inbound TCP port 3100 in Windows Firewall (and the router/cloud security group if applicable). Keep the process running with Windows Task Scheduler or a Windows service after verifying it manually.

For public HTTPS access without Firebase Blaze, run Cloudflare Tunnel on the same Windows server and publish `http://127.0.0.1:3100` under a domain managed in Cloudflare. This requires a Cloudflare account and domain. The tunnel can also keep port 3100 closed to inbound internet traffic.

### Firebase Hosting

The production build uses `.env.production` to send API requests to the same origin as the dashboard. Firebase Hosting rewrites `/api/no-feeding/**` and `/orders/getAllProductionNumbers` to `functions/apiProxy`, which forwards GET requests to the Chectech backend. The function must be deployed before the updated Hosting configuration.

```bash
npm install --prefix functions
npm run build
firebase deploy --only functions --project chectech-no-feeding-20261021
firebase deploy --only hosting --project chectech-no-feeding-20261021
```

Cloud Functions deployment requires the Firebase project's Blaze plan. The browser-to-Firebase connection is HTTPS, while the function-to-backend connection remains HTTP until the backend supports HTTPS. Users sign in through the dashboard's `/users/login` flow; the proxy forwards the login request and protected requests use the returned session credential internally.

---

## 2. Architecture & Design Highlights

- **Single Screen Architecture:** Pure single-screen responsive layout without sidebars, routing, or nested pages. Fits vertically on desktop and tablet screens.
- **Production Order (PO) Filter:** The only filter on the screen. Dynamically loaded from `/orders/getAllProductionNumbers` with fallback derivation from queues. Selecting a PO updates all sections and automatically detects associated routing groups.
- **Authentication:** Users sign in with their Chectech username and password. The returned session credential is held in `sessionStorage` and attached internally to protected API requests. The header provides Login and Logout controls.
- **Auto-Refresh & Performance:** Background polling every 5 seconds powered by TanStack Query. In-flight requests are automatically cancelled via `AbortSignal` when the selected PO changes.
- **Client-Side Live Ticking:** NO_FEEDING workers display active timers that tick every 1000ms client-side from `unresolvedStartTime` without triggering repetitive API requests.
- **Double-Counting Prevention:** Active workers are deduplicated by `employeeId`/`sessionId`, ensuring accurate KPI totals across routing groups.

---

## 3. Backend API Integration Mapping

| Section | Backend Endpoint | Key Fields Displayed |
| :--- | :--- | :--- |
| **PO Dropdown** | `GET /orders/getAllProductionNumbers` | `value` |
| **Worker Status Table** | `GET /api/no-feeding/workers` | `employeeName`, `lineProcessName`, `processName`, `status`, `unresolvedStartTime`, `updatedAt` |
| **Shared Queue** | `GET /api/no-feeding/queues` | `routingGroupId`, `productionOrderNumber`, `availableBundles`, `lastUpdatedAt` |
| **Routing Group Summary** | `GET /api/no-feeding/routing-groups/{id}/summary` | `totalActiveWorkers`, `workingWorkers`, `partialWorkingWorkers`, `noFeedingWorkers`, `availableBundles`, `totalNoFeedingSeconds` |
| **Partial Allocations** | `GET /api/no-feeding/partial-allocations` | `employeeId`, `bundleNumber`, `routingGroupId`, `productionOrderNumber`, `startTime`, `endTime` |
| **Starvation History** | `GET /api/no-feeding/intervals` | `employeeId`, `sessionId`, `startTime`, `endTime`, `durationSeconds` |

---

## 4. Backend API Limitations Report

As mandated by feature specification `T243`:

1. **No Production Order filter on Intervals (`GET /api/no-feeding/intervals`):**
   - **Limitation:** The backend `/intervals` endpoint does not accept a `productionOrderNumber` query parameter, and the `NoFeedingIntervalResponse` DTO only contains `{ id, sessionId, employeeId, lineProcessId, startTime, endTime, durationSeconds }` without `productionOrderNumber`.
   - **Resolution:** When a PO is selected, the dashboard identifies active operators and sessions associated with that PO and filters interval records accordingly. A prominent notice and toggle button are provided so operators can inspect order-correlated intervals or all global records.
2. **Missing Routing Group Names / Metadata:**
   - **Limitation:** The `ProcessRoutingGroup` backend entity only contains numeric IDs (`routingGroupId`, `upstreamProcessRoutingGroupId`, `parallelLineProcessIds`).
   - **Resolution:** The UI gracefully formats groups as `Routing Group #<id>`.
3. **No Native WebSockets / SSE:**
   - **Limitation:** Real-time push notifications are not supported on the backend.
   - **Resolution:** High-efficiency HTTP polling with 5-second cadence and cancellation on parameter change.
