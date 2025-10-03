# attendance-project

## Overview
Smart Attendance + Health Monitoring prototype.
- Backend: Node.js + Express + SQLite
- Frontend: static HTML/CSS/JS served by backend
- Python scripts: webcam face register & login (using face_recognition + OpenCV)
- ESP32 sample to send heartbeat data

## Requirements
- Node.js (18+)
- Python 3.8+
- pip packages: face_recognition, opencv-python, numpy, requests
  - Note: face_recognition requires dlib; on Windows/Linux you may need build tools or use prebuilt wheels.

## Setup - Backend
1. Open terminal:
```
cd attendance-project/backend
npm install
node db.js
export JWT_SECRET=replace_with_secure_secret
export ESP32_SECRET=esp32secret
# optionally configure SMTP env vars for email alerts
node server.js
```
Backend will run on http://localhost:3000

## Register + Face
1. Open http://localhost:3000 in browser and register a student (one-time).
2. Run Python to capture face:
```
cd attendance-project
python3 -m pip install face_recognition opencv-python numpy requests pillow
python python/python_register_face.py
```
3. To login via webcam and mark attendance:
```
python python/python_face_login.py
```

## ESP32
- Edit sensors/esp32_heartbeat.ino with your WiFi and server IP.
- Set same ESP32 secret in backend env `ESP32_SECRET`.

## Notes
- This is a local prototype. For production: use HTTPS, stronger liveness checks, and a hosted DB.

## Deployment notes (Vercel and persistence)

Important: Vercel and many serverless hosts use ephemeral filesystems for deployments. That means any file written at runtime inside the container (for example an on-disk SQLite database file like `attendance.db`) will not be persisted across deployments or cold start instances. If you deployed this project to Vercel and saw the database reset / data disappear, this is expected behavior for an on-disk SQLite file on serverless platforms.

Recommended fixes:

- Use a managed, external database instead of SQLite on disk. Examples:
  - PostgreSQL (recommended): Supabase, Neon, Heroku Postgres, Railway, or any managed provider.
  - MySQL: PlanetScale, ClearDB, or managed provider.
  - If you need SQLite for prototyping, deploy to a VM or container where you control persistent disk (DigitalOcean droplet, AWS EC2, Azure VM, or a Docker container on a VPS).

- Update backend to use environment-driven DB connection. Example using Postgres and `knex` or `pg`:
  - Add `DATABASE_URL` env var in your deployment.
  - Replace sqlite queries with Postgres-compatible queries or use a small ORM/knex for portability.

Quick migration path (recommended):

1. Provision a free Postgres (Supabase/Railway/Neon).
2. Update `backend` to accept a `DATABASE_URL` env var. If you want, I can add a small patch that moves DB logic from SQLite to a very small `knex` setup and a migration SQL file.
3. Update Vercel environment variables to include `DATABASE_URL` and `JWT_SECRET`, `ESP32_SECRET`, and SMTP config.

Alternate quick option (not recommended for production):

- Host the backend on a VPS or container where the filesystem is persistent and continue using SQLite.

If you'd like, I can:

- Create a small migration to switch the project to Postgres with `knex` and a migration script.
- Or create a short guide with the exact Vercel configuration and SQL migration commands to preserve your existing data.


### Quick Vercel note

You can deploy the frontend to Vercel and use the repository's `api/` serverless endpoints. If you do so, set these env vars in the Vercel project settings:
- `DATABASE_URL` (Postgres) — required for serverless persistence
- `JWT_SECRET`
- `ESP32_SECRET`

If you prefer to keep the Express server and SQLite, host the backend on Render/Heroku and set `window.API_BASE` in `frontend/config-global.js` to the backend's URL.

## Migrating existing SQLite data to Postgres (optional)

If you have existing `backend/attendance.db` and want persistent storage on Vercel serverless, migrate the data to Postgres:

1. Install backend dependencies locally:
```powershell
cd backend
npm install
```
2. Set your Postgres connection string as `DATABASE_URL` (example for Supabase):
```powershell
# temporary for the session
$env:DATABASE_URL = 'postgres://user:pass@host:5432/dbname'
```
3. Run the migration script (it creates Postgres tables and copies rows):
```powershell
npm run migrate:pg
```
4. Verify the data in Postgres (psql or your provider dashboard).

5. On Vercel, set the same `DATABASE_URL` and other secrets, then deploy — the `api/` serverless functions will use Postgres.


To clear all registrations run
node clear_registrations.js