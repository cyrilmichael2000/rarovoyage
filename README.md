# RaroVoyage

A 3-service microservices prototype for Masters thesis (React frontend, Node/Express backend, PostgreSQL database) showcasing Docker Compose service orchestration.

## Services
- **Frontend**: React app (port 3000)
- **Backend**: Express API (port 5000)
- **Database**: PostgreSQL 15 (port 5432)

## Setup
1. Install Docker + Docker Compose
2. From project root:
   ```bash
   docker compose down -v --rmi all --remove-orphans
   docker compose up --build -d
   ```
3. Verify:
   - `http://localhost:3000` (frontend)
   - `http://localhost:5000/api/health` (backend)
   - `http://localhost:5000/api/trips` (trips)

## Notes
- Database initialization script: `database/init.sql`
- Backend entry: `backend/server.js`
- Frontend entry: `frontend/src/App.jsx`

## API example flows
- Register: POST `/api/auth/register` body `{ email, password, name, whatsapp }`
- Login: POST `/api/auth/login` body `{ email, password }`
- List trips: GET `/api/trips`
- Create booking: POST `/api/bookings` body `{ tripId, numberOfPeople, dietaryRestrictions }` with Authorization header.

## Service communication
- Frontend calls backend at `REACT_APP_API_URL` (set to `http://localhost:5000`)
- Backend calls PostgreSQL via env vars and uses Node `pg` pool
- All responses include `message` describing Service 3 involvement

## Cleanup
```bash
docker compose down -v
```
