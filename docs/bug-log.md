# SCMS — Bug Log (GitHub Issues Tracker)

**Maintained by:** Hiruni (Integration Lead + QA)  
Use each entry below to file / track GitHub Issues in `mrthamitha/SCMS`.

---

## Issue #1 — [RESOLVED on `develop`] `requireRole` missing from `auth.middleware.js` causes backend crash
- **Severity:** Critical
- **Module / Owner:** Auth / Integration (`backend/src/middleware/auth.middleware.js`, `admin.routes.js`)
- **Description:** Commit `93d9afd` on `origin/develop` kept an older `auth.middleware.js` without `requireRole`, while `admin.routes.js` imported and called `requireRole("ADMIN")`, causing `TypeError: requireRole is not a function` on startup.
- **Resolution:** Restored `requireRole` from `origin/feature/poojya-auth-develop` onto `develop`.

## Issue #2 — [RESOLVED on `develop`] Login response shape & rate limiter dropped during earlier merge
- **Severity:** High
- **Module / Owner:** Auth (`backend/src/modules/auth/auth.controller.js`, `auth.routes.js`)
- **Description:** `origin/develop` (`93d9afd`) returned `{ token, user }` at the root instead of `{ success, message, data: { token, user } }`, and omitted `express-rate-limit` (`loginLimiter`) on `POST /api/auth/login`.
- **Resolution:** Restored `auth.controller.js` and `auth.routes.js` from `origin/feature/poojya-auth-develop` onto `develop`.

## Issue #3 — [OPEN / Branch Hygiene] Corrupted `auth.controller.js` on `origin/dehemi/frontend`
- **Severity:** High
- **Module / Owner:** Frontend Branch (`origin/dehemi/frontend`, commit `5b97934`)
- **Description:** Merge commit `5b97934` on `origin/dehemi/frontend` deleted lines 1–94 of `backend/src/modules/auth/auth.controller.js`, leaving an invalid file fragment. No frontend `src/` changes exist on that branch over `develop`.
- **Action:** Do NOT merge `origin/dehemi/frontend` into `develop`. Dahami should branch fresh from `develop` for `frontend/src/services/api.ts` integration.

## Issue #4 — [RESOLVED on `develop`] `JWT_SECRET` missing from `backend/.env.example`
- **Severity:** High
- **Module / Owner:** Backend Config (`backend/.env.example`)
- **Description:** `auth.service.js` and `auth.middleware.js` both fail (`500`) if `process.env.JWT_SECRET` is undefined, but `.env.example` did not include `JWT_SECRET`.
- **Resolution:** Added `JWT_SECRET=change_this_to_a_strong_secret` to `backend/.env.example`.

## Issue #5 — [OPEN] `complaints.routes.js` multer upload lacks file-type filter (images/PDF only)
- **Severity:** Medium
- **Module / Owner:** Complaints (`backend/src/modules/complaints/complaints.routes.js` — Thamitha)
- **Expected:** Only image files (`jpeg`, `jpg`, `png`, `webp`, etc.) and `pdf` files up to 5MB should be accepted.
- **Actual:** `multer({ dest: "uploads/", limits: { fileSize: 5 * 1024 * 1024 } })` has no `fileFilter`, allowing arbitrary file types.

## Issue #6 — [OPEN] Windows path separator in stored complaint `attachment` path
- **Severity:** Low
- **Module / Owner:** Complaints (`backend/src/modules/complaints/complaints.controller.js` — Thamitha)
- **Expected:** Store a normalized URL-friendly path (e.g. `/uploads/<filename>` or `<filename>`) so `<img src="http://localhost:5000/uploads/...">` works cross-platform.
- **Actual:** Saves `req.file.path`, which produces Windows backslashes (`uploads\...`) when running on Windows.

## Issue #7 — [OPEN] Missing `try/catch` in `getAdminComplaints` and `getAdminReports`
- **Severity:** Medium
- **Module / Owner:** Admin (`backend/src/modules/admin/admin.controller.js` — Hiruni)
- **Description:** `getAdminComplaints` and `getAdminReports` await service calls without `try/catch`, unlike `getDepartments` and `createDepartment` which return structured `{ success: false, message }` JSON on DB errors.

## Issue #8 — [OPEN / Sprint Blockers] Unimplemented Modules & Frontend API Integration
- **Severity:** Critical (Integration Blocker)
- **Owners:**
  - **Nisal:** `database/04_status_history.sql` (currently a 1-line placeholder; fails if executed in MySQL) & `backend/src/modules/tracking/` (`.gitkeep` only)
  - **Sachintha:** `backend/src/modules/engine/` & `backend/src/modules/staff/` (`.gitkeep` only)
  - **Thamitha:** Wire Smart Engine auto-fill + `status_history` `SUBMITTED` insert in `complaints.controller.js`
  - **Dahami:** Create `frontend/src/services/api.ts` and connect Login, Register, Dashboard, Queue, Submit, and Detail pages (currently using `localStorage` + `mockData.ts`)
