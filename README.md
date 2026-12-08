# Park & Relax — Admin Portal

Production-track admin portal for the Park & Relax parking platform.
Next.js (App Router) · TypeScript (strict) · Tailwind CSS · next-themes ·
TanStack Query.

Data is mocked today but sits behind a swappable repository interface, so wiring
in the real API later is a per-resource change with no UI rewrites.

## Prerequisites

- Node.js 20+ (LTS)
- npm 10+

## Getting started

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

## Scripts

| Script                 | What it does                                 |
| ---------------------- | -------------------------------------------- |
| `npm run dev`          | Start the dev server                         |
| `npm run build`        | Production build (fails on type/lint errors) |
| `npm run start`        | Serve the production build                   |
| `npm run typecheck`    | `tsc --noEmit`                               |
| `npm run lint`         | ESLint (next + tanstack query + prettier)    |
| `npm run format`       | Prettier write                               |
| `npm run format:check` | Prettier check                               |

## Environment

| Variable                   | Values          | Default | Purpose                      |
| -------------------------- | --------------- | ------- | ---------------------------- |
| `NEXT_PUBLIC_DATA_SOURCE`  | `mock` \| `api` | `mock`  | Which data-layer impl to use |
| `NEXT_PUBLIC_API_BASE_URL` | URL             | example | Base URL for the real API    |

## Architecture

```
app/                    # App Router routes
components/ui/          # presentational primitives (built in Phase 4)
components/<feature>/   # feature-composed components
lib/data/               # swappable data layer — see lib/data/README.md
lib/query/              # TanStack Query setup, keys, hooks
```

- **Presentational components only.** Data + logic live in `lib/query` hooks and
  `lib/data`. Components never import a concrete mock/api module.
- **Theming.** `darkMode: 'class'` + next-themes. Dark is default; light via
  toggle; system as a secondary option; choice persisted.
- **Data layer.** See [lib/data/README.md](lib/data/README.md) for the full
  swappable contract.

## Screens

Dashboard, Users, Hosts, Listings, Bookings, Payments, Promo codes, Reviews,
Marketing, Pages & help (content CMS), Reports, Audit log, Team & roles,
Platform settings — plus login → MFA (gated by `middleware.ts`) and
settings/profile. See [ADMIN_REQUIREMENTS.md](ADMIN_REQUIREMENTS.md) for how
each admin requirement in the product spec maps to the portal.
Each screen has search/filter/sort/pagination where relevant and proper
loading/empty/error states driven by Query status, with drawers/modals and
toasts matching the design's interactions.

## Design source

The design references live in [`design/reference/`](design/reference) (the two
`.dc.html` files + `support.js`, imported from the Claude Design project) and are
the source of truth. Token extraction is documented in
[DESIGN_TOKENS.md](DESIGN_TOKENS.md).

## Build status vs. the plan

- ✅ Phase 0 — design imported (references saved under `design/reference/`)
- ✅ Phase 1 — design tokens (CSS variables light/dark → `tailwind.config.ts`)
- ✅ Phase 2 — scaffold (App Router, strict TS, Tailwind, theming, Query, lint)
- ✅ Phase 3 — swappable data layer (types, repositories, mocks, api stubs)
- ✅ Phase 4 — all screens built faithfully to the reference
- ✅ Phase 5 — `next build` passes (zero type/lint errors); dark default + light
  verified; mock→api boundary compiles; responsive at mobile/tablet/desktop
