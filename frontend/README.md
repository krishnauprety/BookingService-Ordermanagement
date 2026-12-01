# Service Booking & Order Management — Frontend

Next.js 15 frontend for the Service Booking & Order Management System.

## Tech Stack

- Next.js 15 (App Router), TypeScript
- Tailwind CSS v4
- JWT authentication (stored in `localStorage`)

## Setup

**1. Install dependencies**

```bash
cd frontend
npm install
```

**2. Configure environment**

```bash
cp .env.example .env.local
```

Edit `.env.local` and set `NEXT_PUBLIC_API_URL` to your backend URL.

**3. Run the development server**

```bash
npm run dev
```

App will be available at `http://localhost:3000`.

## Environment Variables

| Variable               | Required | Description                              |
| ---------------------- | -------- | ---------------------------------------- |
| `NEXT_PUBLIC_API_URL`  | Yes      | Backend API base URL (e.g. `http://localhost:8000/api`) |

## Pages

| Route                      | Description                        | Access       |
| -------------------------- | ---------------------------------- | ------------ |
| `/`                        | Home / landing page                | Public       |
| `/login`                   | Sign in                            | Public       |
| `/register`                | Create account                     | Public       |
| `/services`                | Browse all services (search & paginate) | Public  |
| `/services/[id]`           | Service detail                     | Public       |
| `/services/[id]/book`      | Book a service                     | Customer     |
| `/dashboard`               | Customer dashboard                 | Customer     |
| `/bookings`                | My booking history & cancel        | Customer     |
| `/admin`                   | Admin dashboard                    | Admin        |
| `/admin/services`          | Manage services (CRUD)             | Admin        |
| `/admin/bookings`          | View & update all bookings         | Admin        |

## Project Structure

```
src/
├── app/                  # Next.js App Router pages
│   ├── admin/            # Admin-only pages
│   ├── bookings/         # Customer booking history
│   ├── dashboard/        # Customer dashboard
│   ├── login/
│   ├── register/
│   └── services/         # Service listing & detail & booking
├── components/
│   ├── Navbar.tsx
│   └── StatusBadge.tsx
├── lib/
│   ├── api.ts            # Typed fetch wrapper (get/post/patch/delete)
│   └── auth.ts           # Token helpers, isLoggedIn, checkAuth
└── types/
    └── index.ts          # Shared TypeScript interfaces
```

## Authentication

- Tokens are stored in `localStorage` after login.
- `isLoggedIn()` — fast local check (token exists and not expired); used for public-page UI decisions.
- `checkAuth()` — server-verified check via `/auth/me`; used to guard protected routes.
- Stale or invalid tokens are cleared automatically on a 401 response.
