# Doctor Tracker

An admin portal for managing doctors and their patients, with a dashboard showing patient flow and conditions at a glance. This is the frontend: **Next.js 16 (App Router), TypeScript, Tailwind CSS v4, TanStack Query and Recharts**.

| | |
|---|---|
| **Live app** | https://doctortrackerweb.vercel.app |
| **Live API** | https://doctor-tracker-api-01su.onrender.com |
| **Backend repo** | https://github.com/JoyChowdhury12/doctor-tracker-api |
| **Demo login** | `admin@doctortracker.com` / `Admin@12345` (the login page also has a "Fill in demo account" button) |

> The API is on Render's free tier and sleeps when idle. The first load after a pause can take 30–60 seconds. The login page shows the server status and wakes the API as soon as it opens.

![Dashboard](docs/screenshots/dashboard-desktop.png)

---

## Description

Doctor Tracker gives a clinic's admin staff one secure place to keep doctor records, manage each doctor's patient list, and understand what's happening across the clinic. Search and filter thousands of records instantly, add or edit a patient without leaving the list, and open the dashboard to see admissions over time, who is critical right now, which doctors carry the biggest caseload and where demand is concentrated. It's built to feel fast: filters live in the URL, the next page is prefetched, deletes are optimistic, and the layout works just as well on a phone as on a desktop.

## Features

**Authentication**
- Sign-in page with client-side validation, a show/hide password toggle, a demo-account shortcut, and a live server-status indicator.
- Every page is protected **before it renders**: `src/proxy.ts` verifies the JWT cookie's signature and expiry. An expired session mid-use sends you to login and then back to where you were (`?next=`).

**Dashboard**
- Time range: 7 days, 30 days, 90 days or 12 months (saved in the URL).
- KPIs: total doctors, total patients, admissions in the period with % change from the previous period, and patients critical right now.
- Admissions chart: all admissions vs critical admissions, with a hover tooltip. Buckets are by day, week or month, computed in **your** timezone.
- Patients by condition: one triage band. Each legend item links to the patient list filtered by that condition.
- Patients per doctor (top 10, each linking to the doctor), patients by specialization, age groups, gender split, and recent admissions.

**Doctors**
- Create, edit and delete in a side drawer. The list stays visible behind it.
- Search (name, hospital, specialization, phone, email), filter by specialization (multi-select), hospital, and joined date range (with presets), sort, and pagination with a page-size choice.
- Doctor page: profile, a caseload bar by condition, and the doctor's own patient list with search, filters and pagination. You can add a patient under the doctor or remove one from their list.

**Patients**
- List every patient. Edit and delete inline.
- Search (name, diagnosis, phone, email), and filter by condition, doctor (searchable picker), admission date range, age band, gender and blood group. Sort and paginate.

**Dark mode & motion**
- Light and dark themes. The app follows your device setting by default; the sun/moon toggle (sidebar, mobile header, sign-in page) overrides it and is remembered. The theme is applied before first paint, so there's no white flash.
- Switching theme plays a circular reveal from the toggle (View Transitions API, with an instant fallback).
- On the dashboard, KPI numbers count up and bars grow from their baseline when data loads or the range changes.
- All motion is disabled for users who enable "reduce motion" on their device.

**UX details**
- Filters, search, sort and page are all in the URL, so views can be shared and bookmarked and the Back button works.
- Search is debounced (300 ms). The previous page stays on screen while the next one loads, and the next page is prefetched.
- Deletes are optimistic, with automatic rollback if the request fails.
- Server validation errors (for example "email already exists") appear next to the right form field.
- Skeleton loading states, purposeful empty states, toasts, confirm dialogs, keyboard focus rings, and reduced-motion support.
- Responsive: sidebar on desktop, bottom tab bar on phones, tables that become stacked rows, and filter chips that scroll horizontally.

## Tech stack

| Concern | Choice |
|---|---|
| Framework | Next.js 16 App Router (Turbopack, Cache Components / Partial Prerendering) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 with design tokens in `globals.css`; Schibsted Grotesk (self-hosted via Fontsource) |
| Server state | TanStack Query v5 |
| Forms | React Hook Form + Zod (schemas mirror the API's) |
| Charts | Recharts 3 |
| Accessible primitives | Radix UI (Dialog, Popover, Dropdown Menu) |
| Auth check | `jose` (JWT verification in the Next.js proxy) |
| Hosting | Vercel |

---

## Setup guide

**Prerequisites:** Node.js 20 or newer, and the [API](https://github.com/JoyChowdhury12/doctor-tracker-api) running locally (or a deployed API URL).

```bash
# 1. Start the API first (see its README) — it listens on http://localhost:5000

# 2. Clone and install the frontend
git clone https://github.com/JoyChowdhury12/doctor-tracker-web.git
cd doctor-tracker-web
npm install

# 3. Configure environment
cp .env.example .env.local
#    API_URL    → http://localhost:5000
#    JWT_SECRET → the SAME value as the API's JWT_SECRET

# 4. Run
npm run dev        # → http://localhost:3000  (log in with the demo account)
```

| Command | What it does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run lint` | ESLint (Next.js + React hooks rules) |
| `npm run typecheck` | TypeScript check |

### Environment variables ([`.env.example`](.env.example))

| Variable | Purpose |
|---|---|
| `API_URL` | Express API base URL. `/api/*` on this app is proxied to it. Read at build time by `next.config.ts`. |
| `JWT_SECRET` | Same secret as the API. Used by `src/proxy.ts` to verify the session cookie before rendering protected pages. |

---

## System architecture

```mermaid
sequenceDiagram
    participant B as Browser
    participant V as Next.js on Vercel
    participant A as Express API (Render)
    participant M as MongoDB Atlas

    B->>V: GET /patients
    V->>V: proxy.ts verifies dt_token JWT (jose, HS256)
    alt no/invalid cookie
        V-->>B: 307 → /login?next=/patients
    else valid
        V-->>B: prerendered shell + client JS
    end
    B->>V: fetch /api/patients?condition=critical&page=2 (same-origin, cookie)
    V->>A: rewrite → API_URL/api/patients?...
    A->>A: requireAuth → Zod validation → service
    A->>M: indexed find + countDocuments (parallel)
    M-->>A: page + total
    A-->>B: { success, data, meta }
    B->>B: TanStack Query caches by key, prefetches page 3
```

**Data flow in the client.** A page component reads its filters from the URL (`useUrlState`) and passes them to a query hook (`usePatients(params)`). TanStack Query caches the result under a hierarchical key such as `['patients', 'list', params]`, keeps the previous page on screen while the next one loads, and prefetches the following page. Mutations (`useCreatePatient`, `useDeletePatient`, …) invalidate exactly the affected key prefixes (`['patients']`, `['doctors']`, `['dashboard']`), so every view that shows the changed data refreshes, and nothing else does.

### Folder structure

```
src/
├── proxy.ts                     # Route protection (Next 16's replacement for middleware.ts)
├── app/
│   ├── layout.tsx               # Root: font, providers, metadata
│   ├── login/                   # Sign-in page + form
│   └── (portal)/                # Authenticated area, wrapped in the app shell
│       ├── page.tsx             # Dashboard
│       ├── doctors/             # List + [id] detail
│       └── patients/            # List
├── components/
│   ├── ui/                      # Button, form fields, drawer, dialog, filters, pagination, badges
│   ├── shell/                   # Sidebar, bottom tabs, user menu (server shell + client islands)
│   ├── dashboard/               # Flow panel, triage band, breakdown charts
│   ├── doctors/                 # Doctor table + form
│   └── patients/                # Patient table + form + doctor picker + shared list
└── lib/
    ├── api.ts                   # fetch wrapper, ApiError, 401 handling
    ├── queries/                 # TanStack Query hooks + key factory
    ├── hooks/                   # useUrlState, useDebouncedValue
    ├── constants.ts, types.ts, utils.ts, form-errors.ts
```

---

## Technical decisions

### 1. Same-origin API proxy + `httpOnly` cookie, verified in `proxy.ts`

**The problem.** The frontend (Vercel) and the API (Render) live on different domains. The common shortcut is to store the JWT in `localStorage` and send it as a `Bearer` header. But any script on the page can read `localStorage`, so a single XSS bug leaks every session. The other common option, a cookie set by the API's domain, is a **third-party cookie** from the browser's point of view. Safari blocks those by default, Chrome is restricting them, and they need `SameSite=None` plus CORS preflights on every request.

**What I did.** `next.config.ts` rewrites `/api/:path*` to the Express API. The browser only ever talks to the Vercel domain, so:

- the API's `Set-Cookie: dt_token=…; HttpOnly; Secure; SameSite=Lax` becomes a **first-party** cookie on the app's own domain. JavaScript can't read it, and no browser blocks it;
- there are no CORS preflights, because every request is same-origin;
- the API URL is configuration, not something baked into client code.

On top of that, `src/proxy.ts` (Next 16's renamed middleware) runs before any page renders. It **verifies** the cookie's HS256 signature and expiry with `jose` using the shared secret, rather than just checking that a cookie exists. Unauthenticated visitors are redirected to `/login?next=…`. Invalid or expired cookies are deleted. Logged-in users who open `/login` are sent to the dashboard. The API still verifies the token on every request, so the proxy is a UX and defence-in-depth layer, not the only gate. If a session expires while a page is open, the API returns 401 and the fetch wrapper sends the user to login, then back to the same URL.

**Trade-offs.** Requests take one extra hop through Vercel's edge, a few milliseconds. The JWT secret has to be configured in both places. I accepted both in exchange for immunity to token theft via XSS and no third-party-cookie breakage.

### 2. TanStack Query + the URL as the only filter state, instead of Redux or Context

**The problem.** Almost all of this app's state is **server state**: lists, details and analytics that live in MongoDB. Putting that in Redux or Context means hand-writing loading flags, caching, deduplication, refetch-after-mutation and stale-data handling. Keeping filters in component state also means a refresh, a shared link or the Back button loses what the user was looking at.

**What I did.**

- **TanStack Query owns server state.** Hooks such as `useDoctors(params)` cache by a hierarchical key (`lib/queries/keys.ts`). `placeholderData: keepPreviousData` keeps the current table visible (dimmed) while the next page or filter loads, so the table doesn't flicker or jump. The next page is **prefetched** as soon as the current one arrives, which makes "Next" feel instant. Mutations invalidate exactly the affected prefixes. Patient deletes are **optimistic**: the row disappears at once, all cached lists are snapshotted, and the snapshot is restored if the server says no. Retries happen only for network errors and 502–504 responses (a cold-starting free server), never for 4xx errors.
- **The URL owns UI state.** `useUrlState(defaults)` reads and writes page, limit, search, sort and every filter as query parameters. Default values are omitted to keep URLs clean. Changing a filter resets to page 1. Search input is debounced before it touches the URL. This makes every view linkable (the dashboard's condition legend simply links to `/patients?condition=critical`), and Back and Forward step through filter changes.
- **What's left is tiny local state** (is a drawer open, which row is being deleted), so there's nothing for Redux or Context to do.

**Avoiding unnecessary re-renders.** Tables are wrapped in `React.memo`, and their callbacks are `useCallback`-stable, so typing in the search box doesn't re-render 50 rows. Query params are memoised so query keys stay referentially stable. Filter defaults are module-level constants. The app shell is a **server component** that prerenders; only the active-link indicator is a small client island inside `<Suspense>`, as Next 16's Cache Components require.

**Trade-offs.** URL state is limited to serialisable values, which is fine for filters. TanStack Query is an extra dependency, but it replaces far more hand-written code than that.

### Design notes

- **One colour vocabulary.** Each patient condition has one colour (critical coral, under-observation amber, recovering blue, stable teal, discharged lavender). It's used for the dashboard band, badges, filter options, the doctor's caseload bar and the form's condition chips. The palette was checked with a colour-vision-deficiency validator. Colour is never the only signal: every swatch sits next to a text label.
- **The dashboard opens with the data, not with cards.** The KPIs sit in the header of the admissions chart they summarise.
- The dark theme is a re-stepped palette, not an inverted one: the condition colours were re-validated against the dark surface for contrast and colour-vision deficiency.
- Borders instead of drop shadows. The corner radius scales with element size. Numbers are right-aligned in tables.

---

## Visual evidence

**Desktop**

| Dashboard | Doctors |
|---|---|
| ![Dashboard](docs/screenshots/dashboard-desktop.png) | ![Doctors](docs/screenshots/doctors-desktop.png) |

| Doctor detail with patient list | Patients (filtered by condition) |
|---|---|
| ![Doctor detail](docs/screenshots/doctor-detail-desktop.png) | ![Patients](docs/screenshots/patients-desktop.png) |

| Add patient drawer | Sign in |
|---|---|
| ![Add patient](docs/screenshots/add-patient-desktop.png) | ![Login](docs/screenshots/login-desktop.png) |

**Mobile** (dashboard, doctors, patients, doctor detail)

![Mobile views](docs/screenshots/mobile.png)
