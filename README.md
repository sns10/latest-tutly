# Tutly — Tuition Centre Management Platform

**A multi-tenant SaaS that tuition centres use every day to run their classes, attendance, tests, fees and teacher pay.**

I teach chemistry at several tuition centres in Kollam. Every centre I worked at tracked attendance in notebooks, marks in WhatsApp groups and teacher pay in a calculator. Tutly is the tool I built to replace that, and it is live with client centres.

<!-- TODO: add 3–4 screenshots: dashboard, attendance, marks entry, faculty salary -->
<!-- ![Dashboard](docs/screenshots/dashboard.png) -->

---

## What it does

| Area | Features |
|---|---|
| **Students & classes** | Student records, classes and divisions, self-registration link per centre, bulk import from Excel |
| **Attendance** | Daily and bulk attendance marking, per subject and faculty, history and reports |
| **Tests & exams** | Weekly tests, multi-subject term exams, marks entry, leaderboards |
| **Reports** | Automated student reports exported to PDF and Excel, outstanding-fees report |
| **Fees** | Class fee templates, fee records, payment tracking, bulk payment entry |
| **Faculty salary** | Calculates teacher pay from hourly rates and class hours taken from attendance records |
| **Communication** | Announcements, homework, study materials, WhatsApp alerts (WhatsApp Cloud API) |
| **Student portal** | Separate login for students and parents to see their own attendance, marks and XP |

Each feature can be switched on or off per centre (Core / Standard / Premium tiers).

## Architecture

```
Super Admin ─► Tuition Admin ─► Student / Parent portal
```

- **Multi-tenant by design.** Every table carries a `tuition_id`, and **Postgres Row Level Security** policies isolate each centre's data, so one centre can never read another's students.
- **Role-based access** through a `user_roles` table (`super_admin`, `tuition_admin`, `student`, `parent`), enforced both in RLS and in a `ProtectedRoute` component.
- **Domain hooks for data.** All reads and writes go through React Query hooks per domain (students, attendance, fees, tests…), with caching and pagination.
- **Server-side work in Edge Functions:** creating student accounts, generating reports, WhatsApp sending, webhooks and scheduled dispatch, subscription reminders, and data backups.

## Tech stack

| Layer | Tech |
|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui |
| State & data | TanStack React Query, react-hook-form + zod |
| Backend | Supabase (Postgres, Auth, Row Level Security, Edge Functions, Storage) |
| Database migrations | Supabase migrations + Drizzle |
| Reports | jsPDF, xlsx, Recharts |
| Other | PWA with offline service worker, web push notifications |
| Tests | Unit tests for bulk fee entry, outstanding-fees report, and student PDF export |

**Scale of the codebase:** 20+ tables, 50+ database migrations, 10 Edge Functions, 150+ components.

## How I built it

I built Tutly with AI-assisted development tools (Lovable, Claude Code, Cursor). My role was product owner and engineer. I gathered requirements from centre admins and teachers, designed the data model and roles, reviewed and tested what the tools generated, and shipped and supported it for real users.

## Running locally

```bash
npm install
cp .env.example .env   # add your own Supabase URL and publishable key
npm run dev
```

---

**Built by [Sanas S](https://github.com/sns10)**, B.Tech Electrical & Computer Engineering, TKM College of Engineering.
