# Smart Complaint Management System (SCMS)

CINEC Campus Smart Complaint Management System — full-stack web application built with **React + TypeScript + Vite + Tailwind CSS** (frontend), **Node.js + Express** (backend), and **MySQL** (database).

---

## Team Modules

| Member | Module | Primary Folder(s) |
| :--- | :--- | :--- |
| **Hiruni** | Integration Lead, QA & Admin Module | `backend/src/modules/admin/`, `docs/`, `README.md` |
| **Chamudi** | Auth & Seed Data | `backend/src/modules/auth/`, `backend/src/modules/users/`, `database/05_seed.sql` |
| **Thamitha** | Complaints Backend Module | `backend/src/modules/complaints/`, `database/03_complaints.sql` |
| **Sachintha** | Smart Engine & Staff APIs | `backend/src/modules/engine/`, `backend/src/modules/staff/` |
| **Nisal** | Tracking & History | `backend/src/modules/tracking/`, `database/04_status_history.sql` |
| **Dahami** | Frontend UI & API Connection | `frontend/src/` |

---

## Prerequisites

- **Node.js** (v18+ or v22+) and **npm**
- **XAMPP** (Apache + MySQL / MariaDB) or standalone **MySQL 8+**

---

## 1. Database Setup (XAMPP / MySQL)

1. Open **XAMPP Control Panel** and start **Apache** and **MySQL**.
2. Open **phpMyAdmin** at `http://localhost/phpmyadmin` (or use the MySQL CLI).
3. Run the SQL files in `database/` in the exact order below:
   1. `database/00_reset_db.sql` *(drops & recreates `complaint_management` cleanly)*
   2. `database/01_users.sql`
   3. `database/02_departments.sql`
   4. `database/03_complaints.sql`
   5. `database/04_status_history.sql` *(Note: skip until Nisal's tracking SQL is merged; the current file is a placeholder)*
   6. `database/05_seed.sql` *(seeds 3 demo users, 4 departments, and 3 sample complaints)*

### MySQL CLI alternative (from repo root)

```bash
mysql -u root < database/00_reset_db.sql
mysql -u root < database/01_users.sql
mysql -u root < database/02_departments.sql
mysql -u root < database/03_complaints.sql
# Run 04_status_history.sql once implemented:
# mysql -u root < database/04_status_history.sql
mysql -u root < database/05_seed.sql
```

### Seeded Demo Accounts (`database/05_seed.sql`)

- **Student (`USER`)**: `student@scms.com`
- **Staff (`STAFF`)**: `staff@scms.com`
- **Admin (`ADMIN`)**: `admin@scms.com`

*(Passwords in `05_seed.sql` are bcrypt-hashed; you can also register a fresh `USER` account via `POST /api/auth/register`.)*

---

## 2. Backend Setup

```bash
cd backend
npm install
```

Create `backend/.env` from `backend/.env.example`:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=complaint_management
JWT_SECRET=change_this_to_a_strong_secret
```

> **Important:** `JWT_SECRET` is required by `auth.service.js` and `auth.middleware.js`. Leave `DB_PASSWORD=` empty if using default XAMPP MySQL settings.

Start the backend server (runs on `http://localhost:5000`):

```bash
npm run dev
```

Or without nodemon:

```bash
npm start
```

---

## 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:3000`.

Useful frontend scripts:
- `npm run lint` — TypeScript check (`tsc --noEmit`)
- `npm run build` — Production build (`vite build`)

---

## 4. Shared Conventions

### Status Mapping

| Frontend Display | Database Value |
| :--- | :--- |
| Assigned | `ASSIGNED` |
| In Progress | `IN_PROGRESS` |
| Verify Fix | `RESOLVED` |
| Verified & Closed | `VERIFIED_CLOSED` |
| Reopened | `IN_PROGRESS` *(with note)* |

### Complaint ID & Auth Token

- **ID Format:** DB `INT AUTO_INCREMENT` → formatted in frontend as `SCMS-2026-0001` via `"SCMS-2026-" + String(id).padStart(4, "0")`.
- **Auth Token:** Stored in `localStorage["scms_token"]` and sent via `Authorization: Bearer <token>`.

---

## 5. Git Branch & PR Rules

- Every member works on their own branch: `<name>/<module>`
- Before opening a PR, sync with `develop`:
  ```bash
  git pull origin develop
  ```
- Open small PRs targeting `develop` (not `main`).
- Coordinate changes to shared files (`frontend/src/App.tsx`, `package.json`, `backend/src/server.js`) with the team.

---

## 6. Documentation

- [API Contract](docs/api-contract.md)
- [End-to-End Test Plan & QA Report](docs/e2e-test-plan.md)
- [Bug Log (GitHub Issues)](docs/bug-log.md)
- [Deployment Plan (Render + Vercel)](docs/deployment-plan.md)
- [Project Plan](docs/project-plan.md)
- [Requirements](docs/requirements.md)
