# Dream Production — Full-Stack Platform

**Creative Visual Storytelling** · Film & Photography Production House and Academy, Addis Ababa, Ethiopia

---

## Architecture

```
Dream Production/
├── front_end/          React JSX + Vite + Tailwind  → Port 5173
├── admin_dashboard/    React JSX + Vite + Tailwind  → Port 5174
└── backend/            Node.js + Express + Prisma    → Port 5000
```

## Brand System

| Token | Hex | Usage |
|---|---|---|
| Deep Navy | `#001F54` | Headings, navbar, footer, primary buttons |
| Sky Blue | `#0077CC` | Links, secondary buttons, focus rings |
| Luminous Gold | `#DAA520` | CTA buttons, accents, badges |
| Slate Gray | `#607D8B` | Secondary text, borders |
| Off White | `#F8F9FA` | Page & card backgrounds |

Fonts: **Poppins Bold** (headlines) · **Roboto Regular** (body)

---

## Prerequisites

- Node.js ≥ 18
- PostgreSQL (local or managed — e.g. Neon, Supabase, Railway)

---

## Quick Start

### 1. Backend

```bash
cd backend
cp .env.example .env
# Edit .env — set DATABASE_URL, JWT_SECRET, SMTP_* credentials

npm install
npx prisma migrate dev --name init
node prisma/seed.js          # Creates admin, staff, demo student + courses

npm run dev                  # Starts on http://localhost:5000
```

### 2. Front-End (Public Website + Student Portal)

```bash
cd front_end
# .env is already set: VITE_API_URL=http://localhost:5000/api

npm install --legacy-peer-deps
npm run dev                  # http://localhost:5173
```

### 3. Admin Dashboard

```bash
cd admin_dashboard
# .env is already set: VITE_API_URL=http://localhost:5000/api

npm install --legacy-peer-deps
npm run dev                  # http://localhost:5174
```

---

## Demo Credentials (after seed)

| Role | Email | Password |
|---|---|---|
| Admin | admin@dreamproduction.com | Admin@1234 |
| Staff | staff@dreamproduction.com | Staff@1234 |
| Student | student@dreamproduction.com | Student@1234 |

---

## Key Routes

### Public Website (`:5173`)
| Path | Description |
|---|---|
| `/` | Home — hero, services, portfolio, stats, training, testimonials, news |
| `/portfolio` | Filterable masonry grid with lightbox & video modal |
| `/news` | Paginated articles with search & sidebar |
| `/certificate` | Certificate verification by number |
| `/about` | Story, team, milestones |
| `/contact` | Contact form + map + social links |
| `/register` | Course selection landing (Cinematography / Photography) |
| `/register/form` | 5-step wizard with signature pad, auto-save draft |
| `/register/success` | Registration No. + PDF download |
| `/login` | Student login |
| `/portal` | Student portal (protected) |

### Student Portal (`:5173/portal`, login required)
| Path | Description |
|---|---|
| `/portal` | Dashboard — reg. no., course, status badges |
| `/portal/registration` | Full submitted form (read-only) + PDF |
| `/portal/approval` | Approval status with admin remarks |
| `/portal/payments` | Payment history + balance |
| `/portal/certificate` | Certificate preview + PDF download |
| `/portal/profile` | Edit name, phone |

### Admin Dashboard (`:5174`, admin/staff login)
| Path | Description |
|---|---|
| `/dashboard` | Stats overview |
| `/registrations` | Table with search/filter/export CSV |
| `/registrations/:id` | Full form + Part 5 (approve/reject/payment) |
| `/payments` | Record payments, view history |
| `/certificates` | Issue and download certificates |
| `/messages` | Contact form inbox |
| `/portfolio` | Add/delete portfolio items |
| `/news` | Create/delete news articles |
| `/staff` | Manage staff/admin users (admin only) |

---

## Registration Form (5-Step Wizard)

| Part | Fields |
|---|---|
| Part 1 | Full name, gender, age, phone, address (Woreda/Kebele/House No.), education level |
| Part 2 | Course selection, preferred shift, prior experience, goals |
| Part 3 | Emergency contact name, relation, phone, address |
| Part 4 | Declaration text, name, canvas signature pad, "I agree" checkbox |
| Review | Read-only summary before submit |
| Part 5 | **Admin only** — staff name, approval status, payment status, remarks, stamp |

After submit → Registration No. assigned (`DP-2026-XXXX`) + PDF download + portal access.

---

## API Reference

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/login` | — | Login (student/staff/admin) |
| POST | `/auth/register` | — | Register student account |
| GET | `/auth/me` | Bearer | Current user |
| POST | `/auth/forgot-password` | — | Send reset email |
| POST | `/registrations` | Optional | Submit registration form |
| GET | `/registrations` | Staff/Admin | List with filters |
| GET | `/registrations/:id` | Staff/Admin | Detail |
| PATCH | `/registrations/:id/office-use` | Staff/Admin | Update Part 5 |
| GET | `/registrations/:id/pdf` | — | Download PDF |
| GET | `/portal/summary` | Student | Portal data |
| GET | `/certificates/verify/:no` | — | Verify certificate |
| POST | `/certificates` | Staff/Admin | Issue certificate |
| GET | `/portfolio` | — | List (filter by category, featured) |
| POST | `/contact` | — | Submit contact message |
| GET | `/dashboard/stats` | Staff/Admin | Overview metrics |

---

## Deployment

### Vercel (Front-End & Admin)
```bash
# In each directory:
npm run build
# Deploy the dist/ folder to Vercel
# Set VITE_API_URL environment variable to your production API URL
```

### Backend (Railway / Render / VPS)
```bash
# Set environment variables in dashboard
# Run: npm start
# Run migrations: npx prisma migrate deploy
```

### Database
- Neon (neon.tech) — free tier PostgreSQL, copy connection string to `DATABASE_URL`
- Supabase — alternative with GUI

---

## Language Support

Toggle English ↔ Amharic via the globe icon in the navbar.  
Translation files: `front_end/src/i18n/en.json` and `am.json`.

---

## File Structure Highlights

```
front_end/src/
  components/register/   # 5-part wizard components + signature pad
  components/home/       # Hero, Services, Portfolio, Training, Stats...
  pages/portal/          # Protected student portal pages
  context/               # AuthContext + LanguageContext (i18n)
  services/              # Axios services per domain

backend/src/
  controllers/           # Auth, Registration, Portal, Payment, Certificate...
  services/              # PDF generation, email, SMS, reg number auto-increment
  middleware/            # JWT auth, role guard, multer upload, rate limiter
  prisma/schema.prisma   # Full database schema

admin_dashboard/src/
  pages/                 # Dashboard, Registrations, Payments, Certificates...
  components/common/     # DataTable, StatCard, ExportButtons (CSV)
```
# Dream-Production
