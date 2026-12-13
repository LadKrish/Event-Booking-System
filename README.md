# Krowd — Event Ticket Booking System

Minimalist, District-style event ticket booking app built with Django 5 + DRF + SimpleJWT and React + Vite + TypeScript + Tailwind CSS.

## Local Setup

### Backend
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\pip install -r requirements.txt
.\.venv\Scripts\python manage.py migrate
.\.venv\Scripts\python manage.py seed
.\.venv\Scripts\python manage.py runserver
```
Seeded admin: `admin@demo.com` / `Admin@123`.

### Frontend
```powershell
cd frontend
npm install
npm run dev
```

### One Command to Run Both Apps
```powershell
.\run.ps1
```

## Environment Variables
See `.env.example` for `DJANGO_SECRET_KEY`, `DJANGO_DEBUG`, `DATABASE_URL` (optional PostgreSQL), and `VITE_API_BASE_URL`.

## Test Report
- **Backend (`pytest --cov=users --cov=events --cov=bookings`)**: 15 passed, **94% total coverage** (`bookings/services.py` 92%, `users/services.py` 94%, `events/services.py` 83%).
- **Frontend (`npx vitest run`)**: 4 test files, 6 passed (`currency.test.ts`, `BookingSheet.test.tsx`, `EventCard.test.tsx`, `BookingsPage.test.tsx`).
