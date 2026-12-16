SCMS — Smart Complaint Management System
A full-stack web application built for CINEC Campus to simplify and streamline the complaint submission, management, tracking, and resolution process within an educational institution.

Developed as a group project for a module assignment — BSc (Hons) Software Engineering.

Features
Multi-Role Access — Students, Staff, and Admins with role-based dashboards
Complaint Submission — Submit complaints with photo evidence (file upload)
Automatic Categorization — Engine auto-assigns category, priority, and department
Auto Staff Assignment — Least-loaded staff member is assigned automatically
Department Queue — Staff view and manage complaints routed to their department
Resolution Workflow — Staff resolve with notes; submitters confirm the fix
Complaint Closure — A complaint closes only after the submitter verifies the resolution (re-open supported)
Full Timeline — Every status change is recorded in an audit trail (status_history)
Ticket IDs — Human-friendly format: SCMS-2026-0001
Tech Stack
Layer	Technology
Frontend	React.js, TypeScript, Vite
Backend	Node.js, Express.js
Database	MySQL (XAMPP)
Auth	JWT (JSON Web Tokens), bcrypt
Uploads	Multer
Project Structure
text

SCMS/
├── backend/
│   ├── src/
│   │   ├── config/         # DB connection
│   │   ├── middleware/     # JWT auth middleware
│   │   ├── modules/
│   │   │   ├── auth/       # Register / login
│   │   │   ├── complaints/ # Complaint CRUD + upload
│   │   │   ├── engine/     # Auto categorize / prioritize / assign
│   │   │   ├── staff/      # Staff queue + resolve
│   │   │   ├── tracking/   # Timeline + verify & close
│   │   │   ├── users/      # User management
│   │   │   └── admin/      # Admin operations
│   │   └── server.js
│   └── .env.example
├── frontend/
│   └── src/
│       ├── components/     # Pages (Dashboard, Queue, Track, Submit...)
│       ├── services/       # API client (api.ts)
│       ├── data/           # Mock data fallback
│       └── types.ts
└── database/
    ├── 00_reset_db.sql
    ├── 01_users.sql
    ├── 02_departments.sql
    ├── 03_complaints.sql
    ├── 04_status_history.sql
    └── 05_seed.sql
Getting Started
Prerequisites
Node.js (LTS)
XAMPP — MySQL running
Git
1. Clone
Bash

git clone https://github.com/mrthamitha/SCMS.git
cd SCMS
git checkout develop
2. Database
Start MySQL in XAMPP, then:

Bash

mysql -u root < database/00_reset_db.sql
mysql -u root < database/01_users.sql
mysql -u root < database/02_departments.sql
mysql -u root < database/03_complaints.sql
mysql -u root < database/04_status_history.sql
mysql -u root < database/05_seed.sql
3. Backend
Bash

cd backend
cp .env.example .env
Edit .env and set a JWT_SECRET with at least 32 characters:

env

PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=complaint_management
JWT_SECRET=change_this_to_a_long_random_string_min_32_chars
Bash

npm install
npm run dev
Backend runs at http://localhost:5000

4. Frontend
Bash

cd frontend
npm install
npm run dev
Frontend runs at http://localhost:3000

API Overview
Method	Endpoint	Description
POST	/api/auth/register	Register (fullName, registrationNo, email, faculty, accountType, password)
POST	/api/auth/login	Login — accepts identifier (email or reg. no) + password
POST	/api/complaints	Submit complaint (multipart, optional attachment)
GET	/api/complaints/my	My complaints
GET	/api/complaints/:id	Complaint detail
GET	/api/staff/assigned	Staff queue (STAFF/ADMIN)
PUT	/api/staff/complaints/:id/resolve	Resolve with note (STAFF/ADMIN)
GET	/api/tracking/:id	Timeline / status history
Auth header: Authorization: Bearer <token>

Team
Member	Contribution
Thamitha (Team Lead)	Integration, complaints module, DB schema, repo & PR management
Chamudi	Authentication module, security, seed data
Sachintha	Auto-assignment engine, staff APIs
Nisal	Status history, tracking & verification APIs
Dahami	Frontend development, API integration
Hiruni	Testing, merges, documentation
License
This project was developed for educational purposes at CINEC Campus.