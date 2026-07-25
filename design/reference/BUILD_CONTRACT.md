# Screen build contract

You are building ONE screen of the Park & Relax admin portal as a Next.js App
Router page. Match the design reference faithfully. The foundation (tokens,
primitives, shell, data layer, hooks) already exists — **use it, do not
reinvent it**. Study `app/(portal)/dashboard/page.tsx` as the canonical example
of every pattern before writing.

## Where things live

- **Primitives** (import from `@/components/ui`):
  `Icon` (name-based, lucide-backed), `Badge` (kind: green|blue|amber|red|gray|
  purple|orange), `Button` (kind: primary|dark|ghost|green|red|redSolid; `sm`;
  `icon`), `Card`, `CardTitle`, `Avatar`, `NameCell`, `PageHead`, `KpiCard`,
  `KpiRow`, `DataTable` (columns:{label,flex?,right?}[], rows:ReactNode[][]),
  `SearchBox`, `FilterDropdown`, `Pager` (0-based `page`), `PillTabs`, `Field`,
  `FieldLabel`, `FormInput`, `SegControl`, `ChipSelect`, `Overlay`
  (kind: modal|drawer; title/sub/onClose/footer), `SectionLabel`, `BarChart`
  (bars:{value,color}[]), `ProgressBar`, `Spinner`, `LoadingState`,
  `EmptyState`, `ErrorState`.
- **Toast**: `import { useToast } from "@/components/shell/toast"` →
  `const toast = useToast(); toast("Saved")`.
- **Data hooks**: `@/lib/query/hooks` (see below). Never import mock/api directly.
- **Types**: `@/lib/data/types`.
- **Navigation**: `useRouter` from `next/navigation` (`router.push("/…")`).

## Conventions (MANDATORY)

1. First line: `"use client";` (these screens use hooks + interactivity).
2. Every list/detail MUST handle Query status:
   - `isPending` → `<LoadingState/>` (inside a `<Card>` where appropriate)
   - `isError` → `<ErrorState onRetry={() => q.refetch()} />`
   - empty result → `<EmptyState/>` or the `DataTable` `emptyLabel`.
3. Colors/spacing come ONLY from token classes (`bg-card`, `text-ink`,
   `text-sub`, `text-faint`, `border-line`, `text-blue/green/red/amber/purple/
orange`, `bg-bg`, `bg-navy`, `bg-grad`, `bg-badge-*-bg`, `text-badge-*-fg`).
   For chart bar colors you may use `"var(--blue)"` or the design's literal
   tints (e.g. `"#DBEAFE"`, `"#E5E7EB"`). Never invent new hex for text/surfaces.
4. Match the reference's exact copy, column order, filter options, page sizes,
   badge kinds, and section layout. Read your view method in
   `design/reference/admin-portal-dark.dc.html` (dark = primary) for specifics.
5. Mutations: call the mutation hook's `.mutate(arg, { onSuccess: () =>
toast("…") })`. Toast copy should match the reference's `toast(...)` calls.
6. Keep it presentational + hooks only. No new global state, no data-layer edits.
7. Use `PageHead title sub right` for the page header (right = action buttons).
8. Responsive: the shell handles the frame. Wide tables already scroll via
   `DataTable`. Use responsive grid (`grid-cols-1 lg:grid-cols-3`, etc.) for
   multi-column card rows so mobile stacks.

## Hooks available

```
useDashboard()
useUsers(params?) / useSetUserStatus()            // mutate {id,status}
useHostQueue() / useVerifiedHosts() / useApproveHost() / useRejectHost()  // mutate id
usePendingListings() / usePublishedListings() / useReportedListings()
useListingAction("approve"|"hide"|"remove")       // mutate id
useBookings(params?) / useBookingAction()         // mutate {ref, action:"refund"|"cancel"|"setStatus", status?}
useTransactions() / usePayouts()
usePromos(params?) / useTogglePromo() / useSavePromo()  // save mutate {originalCode|null, input}
useReviews() / useRemoveReview()                  // mutate id
useTeam(params?) / useCapabilities() / useInviteMember() / useSetMemberRole() / useRemoveMember()
useAudit(params?)
useReports(range)
```

`ListParams` = `{ page?, pageSize?, search?, sort?, filter? }`. Lists return
`Paginated<T>` = `{ items, page, pageSize, total, totalPages }`. For client-side
search/filter/pagination, pass `{ search, filter, page, pageSize }` to the hook —
the mock applies them. Track UI state (search text, current page, active
filter) with local `useState` and feed it into the hook params (like the
reference does).

## Output

Write exactly one file: `app/(portal)/<route>/page.tsx`. It must typecheck and
lint clean (no unused imports; every array `.map` element needs a `key`).
