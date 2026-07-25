# Design tokens — Park & Relax Admin Portal

Extracted from the design references (the source of truth):

- `design/reference/admin-portal-dark.dc.html` — **primary** (dark)
- `design/reference/admin-portal-light.dc.html` — light
- `design/reference/support.js` — the `dc-runtime` renderer (framework only; no app logic to port)

The admin portal ships **its own palette** — an Apple-style blue system —
distinct from the broader AmaliTech UEDS (which is orange-led). The values below
are the exact `t()` theme tokens from the two reference files.

Tokens live as CSS variables in [`app/globals.css`](app/globals.css)
(`:root` = light, `.dark` = dark) and are mapped into Tailwind in
[`tailwind.config.ts`](tailwind.config.ts). `darkMode: 'class'`; dark is the
default theme at runtime (set in `app/providers.tsx`).

## Color tokens

| Role           | Tailwind class | Light     | Dark                    |
| -------------- | -------------- | --------- | ----------------------- |
| App background | `bg-bg`        | `#F4F6F9` | `#0A1628`               |
| Card surface   | `bg-card`      | `#FFFFFF` | `#16283C`               |
| Sidebar        | `bg-navy`      | `#0A1628` | `#0E2233`               |
| Text strong    | `text-ink`     | `#0A1628` | `#EDF2F7`               |
| Text muted     | `text-sub`     | `#6B7280` | `#9AA9B8`               |
| Text faint     | `text-faint`   | `#9CA3AF` | `#8494A6`               |
| Border         | `border-line`  | `#EAEDF2` | `rgba(255,255,255,.09)` |
| Border subtle  | `border-line2` | `#F1F3F7` | `rgba(255,255,255,.06)` |
| Primary        | `text-blue`    | `#0A84FF` | `#3B9EFF`               |
| Success        | `text-green`   | `#16A34A` | `#32D74B`               |
| Accent orange  | `text-orange`  | `#FF5A00` | `#FF6B1A`               |
| Danger         | `text-red`     | `#EF4444` | `#FF6B6B`               |
| Warning        | `text-amber`   | `#F59E0B` | `#FBBF24`               |
| Info/violet    | `text-purple`  | `#7C3AED` | `#A78BFA`               |

Brand gradient (theme-independent): `bg-grad` →
`linear-gradient(135deg,#0A84FF,#1D4ED8)`.

## Status badge palette (fixed in both themes)

From the design's `badge()` map — `[foreground, background]`, exposed as
`text-badge-*-fg` / `bg-badge-*-bg`:

| Kind   | FG        | BG        | Used for                          |
| ------ | --------- | --------- | --------------------------------- |
| green  | `#15803D` | `#DCFCE7` | Active, Confirmed, Verified, Paid |
| blue   | `#1D4ED8` | `#DBEAFE` | roles, Processed, info            |
| amber  | `#B45309` | `#FEF3C7` | Pending, Suspended, Paused        |
| red    | `#B91C1C` | `#FEE2E2` | Banned, Refunded, Failed          |
| gray   | `#6B7280` | `#F3F4F6` | Cancelled, neutral                |
| purple | `#6D28D9` | `#EDE9FE` | Content                           |
| orange | `#C2410C` | `#FFEDD5` | Permission                        |

## Typography

- Font: **Inter** (weights 400–900), loaded via `next/font/google` and exposed
  as `--font-inter`; `font-sans` maps to it. The design uses heavy weights
  (800–900) for headings/values.
- Scale (from the reference): page title 24/800, card title 15/800, KPI value
  28–30/900 with `-1px` tracking, body 13.5/500, table header 11.5/700 uppercase
  `.4px`, badge 11.5/700.

## Radii & elevation

- Radii: buttons/inputs 10px (`rounded-lg`), nav items 11px (`rounded-xl`),
  cards 16px (`rounded-2xl`), modal panel 18px (`rounded-3xl`), pills
  `rounded-full`.
- Shadows: `shadow-soft`, `shadow-card`, plus `shadow-pop` / `shadow-panel`
  (dropdown / notification panel), `shadow-drawer`, `shadow-toast`.

## Motion

Keyframes ported from the reference and exposed as Tailwind animations:
`animate-fade`, `animate-slide` (drawer), `animate-pop` (menus/modals),
`animate-toast`. All respect `prefers-reduced-motion`.

## Icons

The design hand-rolls an SVG `icon()` map; per the build plan these are replaced
with **lucide-react**. Name mapping: grid→LayoutGrid, users→Users,
building→Building2, pin→MapPin, ticket→Ticket, card→CreditCard, tag→Tag,
star→Star, chart→BarChart3, shield→Shield, search→Search, bell→Bell,
chevron→ChevronRight, check→Check, x→X, plus→Plus, dots→MoreHorizontal,
filter→SlidersHorizontal, up→ArrowUp, down→ArrowDown, pound→PoundSterling,
clock→Clock, bank→Landmark, alert→AlertTriangle, download→Download,
logout→LogOut, eye→Eye, id→IdCard, car→Car, file→FileText, ban→Ban, mail→Mail,
pencil→Pencil, rotate→RotateCcw, key→KeyRound, calendar→Calendar.
