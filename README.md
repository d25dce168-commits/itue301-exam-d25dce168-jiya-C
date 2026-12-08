# MediSlot Clinic Appointment Booking System

**ITUE301: Advanced Web Development Frameworks — Open-Book Practical Examination (Set B)**

- **Student Name:** [WRITE YOUR FULL NAME]
- **Roll Number:** D25DCE168
- **Batch:** C
- **Institute:** DEPSTAR (CHARUSAT)
- **Branch:** Computer Engineering (CE)
- **Repository:** `itue301-exam-d25dce168-jiya-C`

---

## Project Structure

```text
itue301-exam-d25dce168-jiya-C/
├── backend/        # Express.js REST API, Mongoose models, JWT auth, node-cache, EventEmitter
├── frontend/       # React (Vite) single-page application
├── .gitignore
└── README.md
```

---

## MongoDB Setup

1. Ensure MongoDB Server is installed and running locally on port `27017`.
2. Use the connection string in `backend/.env`:
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/medislot
   ```
3. Seed doctors and demo appointments from `backend/`:
   ```bash
   npm run seed
   ```
4. You can inspect the `medislot` database (`users`, `doctors`, `appointments`) using MongoDB Compass.

---

## Running the Backend

```bash
cd backend
npm install
# Copy .env.example to .env and verify PORT, MONGO_URI, JWT_SECRET
npm start
# or:
node server.js
```

The backend runs at `http://localhost:5000` with REST endpoints under `/api/v1/`.

---

## Running the Frontend

```bash
cd frontend
npm install
# Create .env with VITE_API_URL=http://localhost:5000/api/v1
npm run dev
```

To build for production:
```bash
npm run build
```

---

## Richardson Maturity Model (Task 3)

This API reaches Richardson Level 2. It uses resource-oriented `/api/v1` URLs and standard HTTP verbs/status codes. It also uses JWT Bearer authentication, but does not add HATEOAS links.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Public | Patient-only registration |
| POST | `/api/v1/auth/login` | Public | Obtain 1-hour JWT |
| GET | `/api/v1/auth/me` | Bearer | Current user |
| GET | `/api/v1/doctors` | Public | Cached doctor list |
| PATCH | `/api/v1/doctors/:id` | Doctor | Toggle `isAvailable` |
| POST | `/api/v1/appointments` | Patient | Create appointment |
| GET | `/api/v1/appointments/my` | Patient | My populated appointments |
| PATCH | `/api/v1/appointments/:id/cancel` | Patient owner | Cancel owned appointment |
| PATCH | `/api/v1/appointments/:id/status` | Doctor | Forward-only status update |

Appointment statuses advance only `booked -> checked-in -> in-consultation -> completed`; a booked appointment may be cancelled by its patient.

---

## Lazy Loading Bundle-Size Measurement (Task 2)

| Build Stage | Main JS Bundle Size | DoctorPanel Chunk Size |
|---|---|---|
| Before `React.lazy` | Baseline build: 268.65 kB main JS | N/A |
| After `React.lazy` | 269.94 kB main JS (85.61 kB gzip) | 0.50 kB JS (0.28 kB gzip) |

---

## Cache Response-Time Evidence (Task 5)

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
|---|---|---|
| 1 | _TBD_ | _TBD_ |
| 2 | _TBD_ | _TBD_ |
| 3 | _TBD_ | _TBD_ |
| **Average** | **_TBD_** | **_TBD_** |

_Interpretation: Task 5 measurement evidence remains to be completed; Task 5 is intentionally excluded from this submission._

---

## Scaling Analysis (Task 5)

Task 5 is outside this submission. The implementation currently stops after Task 4: React routing/API integration, JWT authentication/middleware, Mongoose entities, and appointment business rules.
