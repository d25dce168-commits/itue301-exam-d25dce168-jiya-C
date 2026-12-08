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
3. Seed initial doctors (including at least one unavailable doctor) from `backend/`:
   ```bash
   node seed.js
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

The API uses resource-oriented URLs, standard HTTP verbs/statuses, and JWT Bearer authentication.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Public | Patient-only registration |
| POST | `/api/v1/auth/login` | Public | Obtain 1-hour JWT |
| GET | `/api/v1/auth/me` | Bearer | Current user |
| GET | `/api/v1/doctors` | Public | Cached doctor list |
| GET | `/api/v1/doctors/:id` | Public | Doctor detail |
| GET | `/api/v1/doctors/:id/slots?date=YYYY-MM-DD` | Public | Cached available slots |
| POST | `/api/v1/appointments` | Patient | Create appointment |
| GET | `/api/v1/appointments/my` | Patient | My populated appointments |
| PATCH | `/api/v1/appointments/:id/cancel` | Patient owner | Cancel owned appointment |
| GET | `/api/v1/appointments/doctor` | Doctor | Assigned appointments |
| PATCH | `/api/v1/appointments/:id/status` | Doctor owner | Forward-only status update |

Appointment statuses advance only `pending -> confirmed -> completed`; cancellation is owner-only.

---

## Lazy Loading Bundle-Size Measurement (Task 2)

| Build Stage | Main JS Bundle Size | DoctorPanel Chunk Size |
|---|---|---|
| Before `React.lazy` | Recorded baseline from pre-lazy build | N/A |
| After `React.lazy` | 268.65 kB JS (85.13 kB gzip) | 1.52 kB JS (0.72 kB gzip) |

---

## Cache Response-Time Evidence (Task 5)

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
|---|---|---|
| 1 | _TBD_ | _TBD_ |
| 2 | _TBD_ | _TBD_ |
| 3 | _TBD_ | _TBD_ |
| **Average** | **_TBD_** | **_TBD_** |

_Interpretation: To be completed after Postman measurement._

---

## Scaling Analysis (Task 5)

A separate `node-cache` in each of three instances will keep different 60-second cache contents, so one instance may serve stale doctor availability after another instance changes it. Replace process-local caches with shared Redis caching and invalidate `doctors:all` consistently from every instance.

An in-process `EventEmitter` only notifies listeners in that process, so reminders may be missed when instances differ. Replace it with a durable message queue such as RabbitMQ or BullMQ and shared reminder workers.

A local slot-clash check can race across instances because both requests can pass the `findOne` check before either insert completes. Keep services stateless by enforcing the compound unique database constraint for `(doctorId, date, timeSlot)` or use a distributed lock/transaction for final slot reservation.
