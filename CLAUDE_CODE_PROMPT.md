# Claude Code Prompt — Park & Relax Admin Portal

> Paste everything below the line into Claude Code. It assumes you are running Claude Code inside the `parkandrekaxweb` repo.

---

## Role & goal

You are building the **Park & Relax Admin Portal** as a production-track **Next.js (App Router) + TypeScript + Tailwind CSS** web app. Source of truth for the UI is a Claude Design project. Data is **mocked for now**, but every data path must be built behind a swappable interface so that wiring in real APIs later is a one-file change per resource — no UI rewrites.

Do not start coding until you have imported and _read_ the design. Follow the phases in order.

## Phase 0 — Connect the design MCP and import

1. Add the Claude Design MCP server:
   - Endpoint: `https://api.anthropic.com/v1/design/mcp`
   - Auth: complete the OAuth flow via `/design-login` when prompted.
   ```
   claude mcp add --transport http claude_design https://api.anthropic.com/v1/design/mcp
   ```
2. Import this project (the whole project is readable):
   - Project: `https://claude.ai/design/p/a92730c1-ef83-4f89-929f-16796fe8097e`
3. **Read these files fully before writing any code:**
   - `Park & Relax - Admin Portal (Dark).dc.html` ← primary implementation reference
   - `Park & Relax - Admin Portal.dc.html` ← light-theme reference (extract light tokens from here)
   - `support.js` ← shared logic/behaviors the pages import; understand and port it, don't ignore it
4. Take a screenshot / capture of each screen so you have a visual target to diff against.

Do not guess at layout or behavior. If a screen or interaction is ambiguous in the design, re-read the relevant `.dc.html` / `support.js` before inventing anything.

## Phase 1 — Extract the design system first

Before building pages, pull the design into a token layer so the whole app is consistent and themeable:

- Extract **color tokens** for BOTH themes from the two `.dc.html` files (backgrounds, surfaces, borders, text, primary/accent, semantic success/warning/danger/info).
- Extract **typography** (font families, sizes, weights, line-heights), **spacing scale**, **border radii**, **shadows**.
- Express tokens as **CSS variables** with a `.dark` / `:root` split, and map them into `tailwind.config.ts` via `theme.extend` so Tailwind classes reference the tokens (e.g. `bg-surface`, `text-muted`, `border-subtle`). Set `darkMode: 'class'`.
- Recreate any custom fonts/icons the design uses. Note every icon set used and install it (e.g. `lucide-react`) rather than hand-rolling SVGs.

Produce a short `DESIGN_TOKENS.md` documenting what you extracted so the mapping is reviewable.

## Phase 2 — Project scaffold

- Next.js App Router + TypeScript + Tailwind. Strict TS.
- Theming with `next-themes`: dark is the **default**, light available via a toggle, respects system as a secondary option, persists choice.
- Folder structure:
  ```
  app/                     # routes (one folder per portal section)
  components/ui/           # primitives (Button, Input, Card, Table, Badge, Modal, etc.)
  components/<feature>/    # feature-specific composed components
  lib/data/
    types.ts               # DTOs / domain types (single source of truth)
    repositories/          # interface per resource (e.g. BookingsRepository)
    mock/                  # mock implementations of each repository + seed data
    api/                   # real HTTP implementations (STUBBED now, same interface)
    index.ts               # factory that returns mock or api impl based on env flag
  lib/query/               # TanStack Query setup, query keys, hooks
  ```
- Add **TanStack Query** for all data access so swapping the fetcher never touches components.
- Lint + format (ESLint + Prettier). Add a `README.md` with run instructions.

## Phase 3 — The swappable data layer (most important non-UI requirement)

For every resource surfaced in the design (users/customers, parking locations/spots, bookings/reservations, payments, staff/admins, dashboard metrics — infer the real list from the design):

1. Define the domain **types** in `lib/data/types.ts`.
2. Define a **repository interface** per resource (CRUD + any list/filter methods the UI needs).
3. Provide a **mock implementation** with realistic seed data and simulated latency, returning the same shapes the real API will.
4. Provide an **`api/` implementation stub** that conforms to the identical interface but throws `NotImplemented` (or calls a placeholder `fetch`) — so the contract exists and is type-checked today.
5. Select the implementation through one env flag, e.g. `NEXT_PUBLIC_DATA_SOURCE=mock|api`, resolved in `lib/data/index.ts`. Default `mock`.
6. Components consume **only** the repository interface via Query hooks — never the mock directly. Switching to real APIs must mean: implement the `api/` methods + flip the flag. Nothing in `components/` or `app/` should change.

Document this contract briefly in `lib/data/README.md`.

## Phase 4 — Build the screens

Implement every screen in the design, faithfully matching the **dark** reference (light must also render correctly via the token layer). Expected admin surfaces (confirm against the real design and adjust):

- Auth / login shell
- Dashboard (metrics, charts, recent activity)
- Data tables with search, filter, sort, pagination, empty/loading/error states
- Detail + create/edit forms with validation
- Navigation shell (sidebar + top bar), responsive down to mobile
- Settings / profile

Match spacing, radii, states (hover/active/disabled/focus), and interactions from `support.js`. Every list and detail view must have proper **loading**, **empty**, and **error** states driven by Query status.

## Phase 5 — Verify before declaring done

- `next build` passes with zero type errors and zero lint errors.
- Toggle dark/light on every screen — no unreadable/contrast-broken elements; dark is the default on first load.
- Diff each built screen against the design screenshots from Phase 0; note and fix material differences.
- Confirm the mock→api swap works by temporarily setting `NEXT_PUBLIC_DATA_SOURCE=api` and showing the app compiles and fails only at the intended `NotImplemented` boundary (not in the UI).
- Responsive check at mobile / tablet / desktop widths.

## Working style

- Report the resource list and route map you inferred from the design **before** mass-building, so it can be corrected early.
- Commit in logical chunks (tokens, scaffold, data layer, then screens).
- Keep components presentational; keep data/logic in hooks and the data layer.
- Don't leave TODOs in place of the data-layer contract — the interfaces and mocks are required deliverables now, only the `api/` bodies are stubbed.
