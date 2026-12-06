# SCMS — Deployment Plan (Render + Vercel)

**Prepared by:** Hiruni (Integration Lead + QA)

---

## Architecture Overview

| Layer | Platform | Root Directory | URL Pattern |
| :--- | :--- | :--- | :--- |
| **Database** | Managed MySQL (Aiven / Railway / TiDB Cloud) | `database/` | `<db-host>:<port>` |
| **Backend API** | Render (Web Service - Node.js) | `backend` | `https://scms-api.onrender.com` |
| **Frontend SPA** | Vercel (Vite + React) | `frontend` | `https://scms-cinec.vercel.app` |

> **Note:** Render does not offer native managed MySQL. Provision a free managed MySQL instance on **Aiven**, **Railway**, or **TiDB Cloud**, then import `01_users.sql` → `02_departments.sql` → `03_complaints.sql` → `04_status_history.sql` → `05_seed.sql`.

---

## 1. Backend Deployment (Render)

1. Connect the GitHub repository (`mrthamitha/SCMS`) to **Render** → **New Web Service**.
2. Configure service settings:
   - **Branch:** `main` (after final merge `develop` → `main`)
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start` (`node src/server.js`)
3. Add **Environment Variables** in Render:
   - `PORT` = `5000` *(Render also injects `PORT` automatically)*
   - `DB_HOST` = `<managed-mysql-host>`
   - `DB_PORT` = `<managed-mysql-port>` *(update `db.js` to pass `port: process.env.DB_PORT || 3306` if non-3306)*
   - `DB_USER` = `<db-username>`
   - `DB_PASSWORD` = `<db-password>`
   - `DB_NAME` = `complaint_management`
   - `JWT_SECRET` = `<long-random-production-secret>`
   - `CLIENT_ORIGIN` = `https://scms-cinec.vercel.app`
4. **Pre-deploy code adjustments needed before production:**
   - Restrict `cors({ origin: process.env.CLIENT_ORIGIN || "*" })` in `backend/src/server.js`.
   - Ensure `uploads/` directory exists or use Render Persistent Disk / Cloudinary for uploaded complaint evidence (Render's default filesystem is ephemeral and wipes uploads on restart).

---

## 2. Frontend Deployment (Vercel)

1. Import the GitHub repository into **Vercel**.
2. Configure project settings:
   - **Branch:** `main`
   - **Root Directory:** `frontend`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add **Environment Variables** in Vercel:
   - `VITE_API_BASE_URL` = `https://scms-api.onrender.com/api`
4. **Pre-deploy code adjustment:**
   - In `frontend/src/services/api.ts` (once created by Dahami), read base URL via:
     ```ts
     const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
     ```
   - Add `vercel.json` in `frontend/` if client-side routing URLs are introduced later (`rewrites` to `/index.html`).

---

## 3. Post-Deploy Verification Checklist

1. `GET https://scms-api.onrender.com/` returns `{ "success": true, "message": "Complaint Management API is running" }`.
2. Register & login from Vercel URL → verify `POST /api/auth/login` succeeds with no CORS error.
3. Submit a complaint → verify auto-categorization, staff assignment, and DB persistence.
4. Staff resolve → Student verify & close → verify timeline updates.
5. Admin login → verify `/api/departments` and `/api/admin/reports` return live DB data.
