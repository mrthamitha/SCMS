# SCMS — End-to-End Test Plan & QA Report

**Owner:** Hiruni (Integration Lead + QA)  
**Target Branch:** `develop`  
**Ports:** Frontend `http://localhost:3000` | Backend `http://localhost:5000`

---

## 1. Automated / Local Verification Executed on `develop`

| Check | Command | Result | Notes |
| :--- | :--- | :--- | :--- |
| Frontend Dependencies | `cd frontend && npm install` | PASS | 187 packages audited, 0 vulnerabilities |
| Frontend TypeScript Check | `cd frontend && npm run lint` (`tsc --noEmit`) | PASS | Zero TypeScript errors |
| Frontend Production Build | `cd frontend && npm run build` (`vite build`) | PASS | Built `dist/` in 294ms |
| Backend Dependencies | `cd backend && npm install` | PASS | 131 packages audited |
| Backend Module & Route Load | `node -e "require(...)"` on `auth.middleware`, `auth.routes`, `users.routes`, `complaints.routes`, `admin.routes` | PASS | Verified `requireRole` export & all routers mount cleanly |
| MySQL DB & Live HTTP E2E | `01..05` SQL + API flows | BLOCKED (Local Env) | No MySQL/XAMPP server installed in test environment; pending Nisal (`tracking` / `04_status_history.sql`), Sachintha (`engine` / `staff`), and Dahami (`services/api.ts`) merges |

---

## 2. Student Flow (E2E)

| ID | Test Case | Steps / Endpoint | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| **E2E-STU-01** | Student Registration | `POST /api/auth/register` with `{ fullName, email, password }` (password >= 8 chars) | `201 Created`, `{ success: true, user }` with `role: "USER"` | Ready to run |
| **E2E-STU-02** | Duplicate Email Guard | Repeat `POST /api/auth/register` with same email | `409 Conflict`, `"Email is already registered."` | Ready to run |
| **E2E-STU-03** | Student Login + Shape | `POST /api/auth/login` with valid credentials | `200 OK`, `{ success: true, data: { token, user } }`; token stored in `localStorage["scms_token"]` | Ready to run |
| **E2E-STU-04** | Login Rate Limiter | Send 6 failed `POST /api/auth/login` requests within 15 min | 6th request returns `429 Too Many Requests` | Ready to run |
| **E2E-STU-05** | Logged User Profile | `GET /api/users/me` with `Authorization: Bearer <token>` | `200 OK`, returns active user profile; missing token returns `401` | Ready to run |
| **E2E-STU-06** | Submit Complaint + Upload | `POST /api/complaints` (`multipart/form-data` with title, description, location, attachment <= 5MB image/PDF) | `201 Created`; engine auto-fills category/priority/department; auto-assigned to least-loaded staff; `SUBMITTED` history recorded | Partial (Engine + History pending) |
| **E2E-STU-07** | My Complaints & Detail | `GET /api/complaints/my` → `GET /api/complaints/:id` → `GET /api/complaints/:id/history` | Student sees own complaints formatted as `SCMS-2026-XXXX` and full timeline | Partial (`/history` pending Nisal) |
| **E2E-STU-08** | Verify & Close / Reopen | `PUT /api/complaints/:id/verify` (by original submitter only) or `PUT /api/complaints/:id/reopen` | Verify sets `VERIFIED_CLOSED`; non-owner gets `403`; Reopen sets `IN_PROGRESS` with note | Pending Nisal |

---

## 3. Staff Flow (E2E)

| ID | Test Case | Steps / Endpoint | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| **E2E-STF-01** | Staff Login | `POST /api/auth/login` with `STAFF` account | `200 OK`, redirects to Department Queue page | Ready to run |
| **E2E-STF-02** | Assigned Queue | `GET /api/staff/assigned` with staff Bearer token | Returns complaints assigned to logged-in staff member | Pending Sachintha |
| **E2E-STF-03** | Resolve Complaint | `PUT /api/staff/complaints/:id/resolve` with `resolution_note` | Status updates to `RESOLVED`, resolution note saved, `status_history` entry created | Pending Sachintha |
| **E2E-STF-04** | Auto-Assign Balancing | Submit 2 complaints for same department with 2 active staff members | Assigned to active staff member with fewest open complaints | Pending Sachintha |

---

## 4. Admin Flow (E2E)

| ID | Test Case | Steps / Endpoint | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| **E2E-ADM-01** | RBAC Guard on Admin Routes | Call `POST /api/departments`, `GET /api/admin/complaints`, `GET /api/admin/reports` using a `USER` token | `403 Forbidden` (`"You do not have permission to access this resource."`) | Ready to run |
| **E2E-ADM-02** | Unauthenticated Guard | Call `GET /api/departments` without Bearer token | `401 Unauthorized` | Ready to run |
| **E2E-ADM-03** | List & Create Department | `GET /api/departments` and `POST /api/departments` with `ADMIN` token | `200` list of active departments; `201` on create; `400` if `name` omitted | Ready to run |
| **E2E-ADM-04** | Admin Complaints View | `GET /api/admin/complaints` with `ADMIN` token | `200 OK`, returns all complaints with joined `department` name | Ready to run |
| **E2E-ADM-05** | Admin Reports Summary | `GET /api/admin/reports` with `ADMIN` token | `200 OK`, returns counts (`totalComplaints`, `submitted`, `assigned`, `inProgress`, `resolved`, `closed`) and `byDepartment` | Ready to run |

---

## 5. Integration & UI Edge Cases

| ID | Test Case | Expected Result |
| :--- | :--- | :--- |
| **E2E-INT-01** | Smart Engine Keyword Analysis | `POST /api/engine/analyze` with `{ "text": "wifi slow" }` returns `Network` + `HIGH` |
| **E2E-INT-02** | Engine Fallback Resilience | If engine is unavailable during `POST /api/complaints`, defaults `category="General"`, `priority="MEDIUM"` are used without `500` crash |
| **E2E-INT-03** | Upload Validation | Files > 5MB or non-image/PDF formats are rejected with `400` |
| **E2E-INT-04** | Frontend Mapping & Fallback | DB statuses map cleanly (`ASSIGNED` ↔ `Assigned`, `IN_PROGRESS` ↔ `In Progress` / `Reopened`, `RESOLVED` ↔ `Verify Fix`, `VERIFIED_CLOSED` ↔ `Verified & Closed`); IDs display as `SCMS-2026-0001`; `mockData.ts` fallback triggers if API unreachable |
