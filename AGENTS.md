<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Ficha Clínica Veterinaria

## Stack

- **Next.js 16.2.9** — App Router, route groups `(auth)` and `(dashboard)` (URLs have **no** `/dashboard` prefix)
- **NextAuth v4** — JWT strategy, Credentials provider, roles `admin` / `vet` / `owner`
- **Prisma v7** — generator `prisma-client` (not `prisma-client-js`), output at `src/generated/prisma/client.ts`
- **PostgreSQL 16** via Docker on port **5433**
- **Tailwind CSS v4**, TypeScript, `@/*` → `./src/*`

## Commands

```sh
npm run dev              # dev server (port 3000)
npm run build            # also runs TypeScript check
npm run seed             # populate test data (tsx runs seed.ts)
npm run prisma:generate  # regenerate Prisma client after schema change
npm run prisma:migrate   # create + apply migration
npm run lint             # ESLint (next lint removed in v16)
```

## Prisma v7 quirks

- `PrismaClient` requires a driver adapter — uses `@prisma/adapter-pg` + `PrismaPg`
- Constructor: `new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) })`
- Import from `@/generated/prisma/client` (not `@prisma/client`)
- `DATABASE_URL` is set in `.env` and loaded by `prisma.config.ts` (not in `schema.prisma` datasource block — `url` property removed in v7)
- Seed script (`prisma/seed.ts`) manually imports `dotenv/config` and instantiates `PrismaPg` adapter

## Next.js 16 specifics

- **`params` and `searchParams` are Promises** — must `await params` in route handlers, pages, and layouts
- **`proxy.ts` replaces `middleware.ts`** — export `proxy` function (not `middleware`). Config via `export const config = { matcher: [...] }`
- **Turbopack** is default for both dev and build
- **Auth guard**: proxy.ts does cookie-only redirect. Real session check happens in pages via `getServerSession(authOptions)`
- **NextAuth route**: `app/api/auth/[...nextauth]/route.ts` exports `GET` and `POST` from `NextAuth(authOptions)`

## Route groups (no `/dashboard` in URLs)

```
/                    → (dashboard)/page.tsx
/pets                → (dashboard)/pets/page.tsx
/pets/new            → (dashboard)/pets/new/page.tsx
/pets/[id]           → (dashboard)/pets/[id]/page.tsx
/appointments        → (dashboard)/appointments/page.tsx
/appointments/new    → (dashboard)/appointments/new/page.tsx
/users               → (dashboard)/users/page.tsx       (admin only)
/users/new           → (dashboard)/users/new/page.tsx    (admin only)
/params              → (dashboard)/params/page.tsx       (admin only)
/login               → (auth)/login/page.tsx
/register            → (auth)/register/page.tsx           (owners only)
/setup               → (auth)/setup/page.tsx              (initial password setup)
```

## Role system

| Role | Sidebar items | Access |
|------|--------------|--------|
| `admin` | Usuarios, Parámetros | Full system config |
| `vet` | Dashboard, Mascotas, Citas | Clinical management |
| `owner` | Mascotas, Citas | Own pets & appointments only |

- Dashboard `/` redirects admin to `/users`, owners to `/pets`
- `GET /api/users?role=vet` returns id+name for all roles (slot selection)
- `GET /api/users?role=owner` returns id+name for all roles (pet creation owner picker)
- `GET /api/users` (no filter) returns full user list — admin only
- `POST /api/users` — admin only, can create any role (admin/vet/owner)
  - For `vet` or `admin` roles: password is optional; a JWT setup token is generated (7-day expiry) and returned as `setupUrl`
  - For `owner` role: password is required
- `GET/PUT /api/users/[id]` — admin only, update/delete a user
- `GET/PUT /api/params` — admin only

## Appointment slots

- Business hours & slot size are stored in `Param` table (`business_hours_start`, `business_hours_end`, `slot_duration_minutes`)
- Appointments have `time` and `endTime` (both `String` in `HH:MM` format)
- Overlap prevention: `POST /api/appointments` calls `isOverlapping()` from `src/lib/slots.ts` before creating
- Available slots: `GET /api/appointments/slots?date=YYYY-MM-DD&vetId=...` returns `{ time, endTime, available }[]`
  - Filters by the vet's schedule (workDays/workStart/workEnd) — if the day is not in workDays, returns empty array
  - Uses vet's custom workStart/workEnd if set, otherwise falls back to global business hours
- Slot generation logic in `src/lib/slots.ts`: `getBusinessHours()` → `generateSlots()` → `isOverlapping()`

## Appointment calendar (vet view)

- `/appointments` renders a daily **calendar grid** for vets (`VetCalendarView.tsx`)
- Grid: time column (HH:MM) | detail column
- Occupied slots have pale-green background (`bg-pale-green/30`) and show pet name, reason, owner, vet, status badge
- Empty slots show "Disponible"
- Date navigation: prev/next day buttons + "Hoy" link
- `GET /api/appointments?date=YYYY-MM-DD` filters appointments by date (sorts by time ascending)
- If the vet has a custom schedule and the selected day is not a work day, shows "El veterinario no atiende este día" with the list of work days

## Vet schedule

- `User` model has `workDays` (String — comma-separated day indices, 0=domingo, 6=sábado), `workStart`, `workEnd` (String — HH:MM)
- Admin sets schedule when **creating** or **editing** a vet via `/users/new` or `/users`
- UI: horizontal grid of 7 day buttons (Lu Ma Mi Ju Vi Sa Do) + two time inputs
- Days not selected → button outline style; selected → filled black
- Time defaults load from global `business_hours_start` / `business_hours_end`
- If `workDays` is null (no schedule set), the vet uses global business hours (all days)
- If `workStart/workEnd` are null, falls back to global business hours
- `GET /api/users?role=vet` returns schedule fields along with id/name
- `POST /api/users` and `PUT /api/users/[id]` accept `workDays`, `workStart`, `workEnd`

## Pet ownership

- `POST /api/pets` accepts optional `ownerId` in body
- If user is `vet` or `admin`, the provided `ownerId` is used; if `owner`, always uses `session.user.id`
- `/pets/new` shows an owner dropdown for vet/admin roles (fetched via `GET /api/users?role=owner`)
- Appointment creation (`POST /api/appointments`) always resolves `ownerId` from `pet.ownerId`

## Vet setup flow

- `/register` only allows `owner` role (role selector removed, hardcoded `input type="hidden"`)
- Admin creates vets/admins via `/users/new` — password field hidden, a one-time setup link is generated
- `POST /api/users` for `vet`/`admin` roles: if no password provided, generates a JWT token (HS256, 7-day expiry) signed with `NEXTAUTH_SECRET`, returns `setupUrl`
- `POST /api/auth/setup` — verifies JWT token, sets user password
- `/setup?token=xxx` — public page to set initial password (with confirmation field, redirects to login on success)

## DB setup

```sh
docker compose up -d          # starts PostgreSQL on :5433
npm run prisma:migrate        # first time: creates tables
npm run seed                  # admin@clinica.com / admin123 | vet@clinica.com / vet123 | owner@ejemplo.com / owner123
```
