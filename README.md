# HEEW Attendance Tracker

Production-ready web application for employee attendance and work-hour tracking with admin monitoring, reporting, and payroll summaries.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4 |
| Backend | Node.js, Express, TypeScript |
| Database | SQLite (Prisma ORM) |
| Auth | JWT (admin password + employee email) |

## Features

### Employee Portal
- Login with registered Email ID
- Check In / Take Break / Resume Work / Final Logout
- Real-time work status display
- Attendance history
- Daily & monthly working time summaries
- Days worked tracking

### Admin Portal
- Secure password-protected login
- Dashboard with live employee status
- Employee management (CRUD, hourly rates)
- Daily attendance monitoring
- Session logs
- Monthly attendance reports
- Payroll calculation from hourly rates
- System settings

## Quick Start

### Prerequisites
- Node.js 18+

### Setup

```bash
# From project root
npm install
npm run install:all
cd backend
npm run db:generate
npm run db:push
npm run db:seed
cd ..
```

### Run Development

```bash
# Terminal 1 - Backend (port 3001)
cd backend
npm run dev

# Terminal 2 - Frontend (port 5173)
cd frontend
npm run dev
```

Or from root after `npm install`:
```bash
npm run dev
```

Open **http://localhost:5173**

## Demo Credentials

| Role | Credentials |
|------|-------------|
| Admin | Username: `admin` / Password: `admin123` |
| Employee | `john@heew.com`, `sarah@heew.com`, or `mike@heew.com` |

## API Endpoints

- `POST /api/auth/admin/login` — Admin login
- `POST /api/auth/employee/login` — Employee login (email)
- `GET/POST /api/employee/*` — Attendance actions (authenticated)
- `GET/POST/PUT/DELETE /api/admin/*` — Admin operations (authenticated)

## Production Deployment

1. Set `JWT_SECRET` and `DATABASE_URL` in backend `.env`
2. Build frontend: `cd frontend && npm run build`
3. Build backend: `cd backend && npm run build`
4. Serve frontend static files via nginx or CDN
5. Run backend with `npm start`
6. For production, migrate SQLite to PostgreSQL by updating `prisma/schema.prisma` datasource

## Project Structure

```
heew-attendance-tracker/
├── backend/          # Express API + Prisma
├── frontend/         # React SPA
├── package.json      # Root scripts
└── README.md
```

## License

Proprietary — HEEW Attendance Tracker
