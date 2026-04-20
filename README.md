[README.md](https://github.com/user-attachments/files/26888454/README.md)
# RaroVoyage 🇵🇹

> **Hidden Places Discovery Platform** — A cloud-native microservices web application built for MSc Computer Engineering (Mobile Computing & Cloud Computing, 2025/26).

---

## 📋 Project Overview

RaroVoyage is a full-stack travel marketplace that connects travellers with hidden, authentic places across Portugal. Users can discover secret beaches, forgotten villages, medieval castles and natural parks — then book experiences directly through the app.

Built as a **5-microservice architecture** orchestrated with Docker Compose, the application satisfies all PRJ1 requirements including synchronous REST communication, asynchronous event-driven notifications, real-time WebSocket messaging, a primary database, and a caching layer.

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│                   Docker Network                     │
│                                                     │
│  ┌──────────┐    ┌──────────┐    ┌──────────────┐  │
│  │ Frontend │───▶│ Backend  │───▶│  PostgreSQL  │  │
│  │React+Nginx│   │Node.js   │    │  (database)  │  │
│  │ Port 3000│    │Port 5000 │    │  Port 5432   │  │
│  └──────────┘    └────┬─────┘    └──────────────┘  │
│                       │                             │
│                  ┌────▼─────┐    ┌──────────────┐  │
│                  │  Redis   │    │  Realtime    │  │
│                  │ (cache)  │    │  Socket.io   │  │
│                  │Port 6379 │    │  Port 5001   │  │
│                  └──────────┘    └──────────────┘  │
└─────────────────────────────────────────────────────┘
```

### Services

| Service | Technology | Port | Role |
|---|---|---|---|
| **frontend** | React 18 + Vite + Nginx | 3000 | User interface |
| **backend** | Node.js + Express | 5000 | REST API |
| **postgres** | PostgreSQL 15 | 5432 | Primary database |
| **redis** | Redis 7 | 6379 | Response caching |
| **realtime** | Node.js + Socket.io | 5001 | WebSocket notifications |

### Communication Types

- **Synchronous (REST)** — React calls the Node.js API via HTTP for all CRUD operations
- **Asynchronous (event-driven)** — Backend notifies the realtime service after a booking without blocking
- **Real-time (WebSocket)** — Socket.io pushes live booking notifications to all connected browsers

---

## ✅ PRJ1 Requirements

| Requirement | Status | Implementation |
|---|---|---|
| Docker / Docker Compose | ✅ | `docker-compose.yml` — one command starts everything |
| 5 microservices | ✅ | Frontend, Backend, PostgreSQL, Redis, Socket.io |
| Synchronous requests | ✅ | REST API calls from React to Node.js |
| Asynchronous requests | ✅ | Backend → Realtime service (fire and forget) |
| Real-time communication | ✅ | Socket.io WebSocket server |
| **Bonus: WhatsApp integration** | ✅ | Booking confirmation via WhatsApp |
| **Bonus: Admin dashboard** | ✅ | Role-based access control |
| **Bonus: Redis cache proof** | ✅ | `source: db` vs `source: cache` in API response |
| **Bonus: Docker health checks** | ✅ | Postgres and Redis health checks |

---

## 🚀 Quick Start

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- Git

### Run the application

```bash
# Clone the repository
git clone https://github.com/your-username/rarovoyage.git
cd rarovoyage

# Start all 5 services
docker-compose up --build

# App is now running at:
# Frontend:  http://localhost:3000
# Backend:   http://localhost:5000
# Realtime:  http://localhost:5001
```

### Stop the application

```bash
# Stop all services
docker-compose down

# Stop and delete all data (clean reset)
docker-compose down -v
```

---

## 🔧 Development Mode

Run services locally without Docker (requires Node.js 20+):

```bash
# Terminal 1 — start database and cache
docker start rv_postgres rv_redis

# Terminal 2 — start backend
cd backend
npm install
npm run dev

# Terminal 3 — start frontend
cd frontend
npm install
npm run dev

# Frontend: http://localhost:5173
# Backend:  http://localhost:3000
```

---

## 📡 API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | None | Service health check |
| GET | `/api/places` | None | List all places (Redis cached) |
| GET | `/api/places/:id` | None | Single place (Redis cached) |
| POST | `/api/auth/register` | None | Create account |
| POST | `/api/auth/login` | None | Login, returns JWT |
| GET | `/api/bookings` | JWT | Get user bookings |
| POST | `/api/bookings` | JWT | Create booking |
| PATCH | `/api/bookings/:id/cancel` | JWT | Cancel booking |
| GET | `/api/admin/places` | Admin JWT | List all places (admin) |
| POST | `/api/admin/places` | Admin JWT | Add new place |
| PATCH | `/api/admin/places/:id` | Admin JWT | Update place |
| DELETE | `/api/admin/places/:id` | Admin JWT | Delete place |

### Prove caching works

```bash
# First request — hits PostgreSQL
curl http://localhost:5000/api/places
# Response includes: "source": "db"

# Second request — hits Redis cache
curl http://localhost:5000/api/places
# Response includes: "source": "cache"
```

---

## 🗄️ Database Schema

```sql
users (id, name, email, password_hash, role, created_at)
places (id, name, description, location, region, category, rating, price_range, latitude, longitude, created_at)
bookings (id, user_id, place_id, date, people, status, created_at)
```

---

## 🔐 Security

- **JWT Authentication** — stateless token-based auth, 7-day expiry
- **Password hashing** — bcryptjs with 10 salt rounds
- **HTTP Security Headers** — Helmet.js
- **Rate limiting** — 100 requests per 15 minutes per IP
- **SQL injection prevention** — parameterised queries ($1, $2...)
- **Admin middleware** — role-based access control
- **Non-root containers** — Docker containers run as `node` user

---

## 📁 Project Structure

```
rarovoyage/
├── docker-compose.yml          # Orchestrates all 5 services
├── backend/
│   ├── server.js               # Express entry point
│   ├── Dockerfile              # Multi-stage production build
│   ├── .dockerignore
│   ├── db/
│   │   ├── index.js            # PostgreSQL connection pool
│   │   └── schema.sql          # Tables + seed data (auto-runs on first start)
│   ├── routes/
│   │   ├── places.js           # GET /api/places (Redis cached)
│   │   ├── auth.js             # POST /api/auth/register|login
│   │   ├── bookings.js         # Booking CRUD + realtime notification
│   │   ├── admin.js            # Admin place management
│   │   └── health.js           # Health check
│   └── middleware/
│       ├── auth.js             # JWT verification
│       └── admin.js            # Admin role check
├── frontend/
│   ├── Dockerfile              # Two-stage: Vite build → Nginx serve
│   ├── nginx.conf              # Serves React, proxies /api to backend
│   └── src/
│       ├── App.jsx             # Routes
│       ├── pages/              # Home, Explore, PlaceDetail, Login, Register, Bookings, Admin
│       ├── components/         # Navbar, PlaceCard, Notifications
│       └── services/api.js     # All API calls + JWT interceptor
└── realtime/
    ├── server.js               # Socket.io WebSocket service
    └── Dockerfile
```

---

## ⚡ Real-time Notifications

When a user books a place, a live notification appears for all connected users:

1. User submits booking form
2. Backend saves booking to PostgreSQL
3. Backend fires `POST /notify/booking` to realtime service (async)
4. Socket.io emits `booking:created` event to all browsers
5. Notification popup appears — no page refresh needed

---

## 👤 Admin Access

After registering, set your account as admin:

```bash
docker exec -it rv_postgres psql -U postgres -d rarovoyage -c \
  "UPDATE users SET role = 'admin' WHERE email = 'your@email.com';"
```

Log out and back in — the **Admin** link appears in the navbar.

---

## 🔄 CI/CD Pipeline

GitHub Actions pipeline defined in `.github/workflows/ci-cd.yml`:

```
Push to main branch
        ↓
Build Docker images (backend, frontend, realtime)
        ↓
Push to Docker Hub
        ↓
Run verification tests
```

### Setup

Add these secrets to your GitHub repository (Settings → Secrets):
- `DOCKER_USERNAME` — your Docker Hub username
- `DOCKER_PASSWORD` — your Docker Hub password

---

## 🛠️ Useful Commands

```bash
# See all running containers
docker ps

# See logs of a specific service
docker-compose logs backend
docker-compose logs realtime

# Check health endpoints
curl http://localhost:5000/api/health
curl http://localhost:5001/health

# View database contents
docker exec -it rv_postgres psql -U postgres -d rarovoyage -c "SELECT * FROM places;"
docker exec -it rv_postgres psql -U postgres -d rarovoyage -c "SELECT id, name, email, role FROM users;"
docker exec -it rv_postgres psql -U postgres -d rarovoyage -c "SELECT * FROM bookings;"
```

---

## 🎓 Academic Context

**Course:** MSc in Computer Engineering — Mobile Computing & Cloud Computing  
**Institution:** ESTG — Instituto Politécnico de Leiria  
**Project:** PRJ1 — Individual Project (Cloud-Native Microservices)  
**Delivery:** 20 April 2026  

### Labs Applied

| Lab | Topic | Applied In |
|---|---|---|
| Lab 1 | Basic HTTP Server + Docker intro | Node.js backend + Docker setup |
| Lab 2 | Dockerfile optimization + security | Multi-stage builds, non-root user |
| Lab 3 | Docker Compose + Redis caching | Full compose stack, cache-aside pattern |
| Lab 4 | API Gateway | Nginx Proxy Manager (bonus) |
| Lab 5 | Object Storage | MinIO S3-compatible storage (bonus) |
| Lab 6 | CI/CD | GitHub Actions pipeline |

---

## 📄 License

MIT License — built for educational purposes.
