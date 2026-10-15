# Admin requirements coverage

Cross-check of the admin area requirements in the Park & Relax product docs
(`park-and-relax/WEB_SPEC.md` §4 + §9, `park-and-relax/IMPLEMENTATION_PLAN.md`
"Admin area") against this portal. ✅ = was already present, ➕ = added in this
pass. Everything runs on the mock data layer; each new capability has a typed
repository method with an `api/` stub (see `lib/data/api/index.ts` for the
endpoint each one will call).

## Access & security (WEB_SPEC §4, plan "Security for the admin area")

| Requirement                                                                        | Status                   | Where                                                                 |
| ---------------------------------------------------------------------------------- | ------------------------ | --------------------------------------------------------------------- |
| Email + password sign-in                                                           | ✅                       | `/login`                                                              |
| MFA enforced on every admin session                                                | ➕                       | `/login` → `/mfa` (TOTP code) → portal                                |
| Route gate: no session → login, MFA pending → `/mfa`                               | ➕                       | `middleware.ts`                                                       |
| RBAC least privilege (Super Admin / Ops / Finance / Support / Marketing / Auditor) | ✅ matrix, ➕ nav gating | Team & roles; `lib/auth/session.ts` `ROUTE_ROLES` filters the sidebar |
| Every mutation audit-logged with actor, acting-as role, before/after diff          | ➕                       | mock records every admin mutation; Audit log shows it                 |
| Sign out                                                                           | ➕ (clears session)      | sidebar footer                                                        |

## Modules (WEB_SPEC §9)

| Module                     | Requirement                                                                                                    | Status                                   |
| -------------------------- | -------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| **Overview** §9.1          | KPIs, revenue chart, occupancy                                                                                 | ✅                                       |
|                            | "Items needing attention" with quick links (pending listings, KYC, flagged reviews, disputes, failed payments) | ➕                                       |
|                            | Export                                                                                                         | ➕ real CSV                              |
| **Users** §9.2             | Search name/email/phone, role + status filters                                                                 | ✅ (+ phone ➕)                          |
|                            | Suspend / unsuspend / ban                                                                                      | ✅                                       |
|                            | Verify user                                                                                                    | ➕                                       |
|                            | Force password reset                                                                                           | ➕ (was a toast)                         |
|                            | GDPR export (JSON download) / GDPR delete (anonymise, confirmed)                                               | ➕                                       |
|                            | Detail: profile, recent bookings, recent payments, audit trail, admin notes                                    | ➕ (bookings were hard-coded)            |
|                            | Refund a booking from the user                                                                                 | ➕ opens the booking in Bookings         |
|                            | Export CSV                                                                                                     | ➕ real CSV                              |
| **Hosts** §9.3             | KYC queue · All hosts tabs                                                                                     | ➕ tabs                                  |
|                            | Approve                                                                                                        | ✅                                       |
|                            | Reject **with reason** / Request more info                                                                     | ➕                                       |
|                            | Host detail: payout history, performance score, suspend/reinstate                                              | ➕ (was a toast)                         |
| **Spaces / Listings** §9.4 | Pending · Published · Suspended · Rejected · Reported tabs                                                     | ➕ Suspended/Rejected were empty/missing |
|                            | Approve / Reject with reason / Suspend with reason / Reinstate                                                 | ➕                                       |
|                            | Admin edit of any field (audit-logged diff)                                                                    | ➕ (was a toast)                         |
|                            | Feature listing                                                                                                | ➕                                       |
|                            | Photo moderation                                                                                               | ➕                                       |
|                            | Reported: keep / take down                                                                                     | ➕ (buttons did nothing)                 |
| **Bookings** §9.5          | Status filter, search                                                                                          | ✅                                       |
|                            | Date range + host filter                                                                                       | ➕ (was a toast)                         |
|                            | Drawer: timeline, messages, Stripe PaymentIntent link, admin notes                                             | ➕                                       |
|                            | Cancel + refund, **partial** or full refund                                                                    | ➕                                       |
|                            | Mark as disputed / resolve dispute                                                                             | ➕                                       |
| **Payments** §9.6          | Transaction log                                                                                                | ✅                                       |
|                            | Filters: date range, status, Stripe-mismatch flag                                                              | ➕                                       |
|                            | Columns: PaymentIntent, booking, fee, payout status, refunded                                                  | ➕                                       |
|                            | Stripe Dashboard link-through                                                                                  | ➕                                       |
|                            | Manual refunds                                                                                                 | ➕                                       |
|                            | Reconciliation report tab                                                                                      | ➕                                       |
|                            | Process payouts                                                                                                | ✅ (now audit-logged)                    |
| **Reviews** §9.7           | Moderation queue                                                                                               | ✅                                       |
|                            | Approve (clear flag)                                                                                           | ➕ ("Keep" did nothing)                  |
|                            | Profanity flag                                                                                                 | ➕                                       |
|                            | Remove + email user                                                                                            | ➕                                       |
|                            | Ban reviewer                                                                                                   | ➕                                       |
| **Reports** §9.8           | Analytics overview                                                                                             | ✅                                       |
|                            | Saved reports: revenue by region, top hosts, booking funnel, cancellation reasons                              | ➕                                       |
|                            | Download CSV                                                                                                   | ➕                                       |
|                            | Schedule recurring email                                                                                       | ➕                                       |
| **Marketing** §9.9         | Promo codes                                                                                                    | ✅                                       |
|                            | Push campaigns (compose, preview, send/schedule)                                                               | ➕ `/marketing`                          |
|                            | Email campaigns (Postmark templates + variables)                                                               | ➕                                       |
|                            | In-app banners CMS                                                                                             | ➕                                       |
| **Content** §9.10          | T&Cs, Privacy, FAQ, Help: markdown editor, preview, draft/publish, revision history                            | ➕ `/content`                            |
| **Settings** §9.11         | Platform fee %, regions, pricing defaults, feature flags / kill switches, Stripe Connect                       | ➕ `/platform`                           |
| **Audit log** §9.12        | Actor, action, target                                                                                          | ✅                                       |
|                            | Filters (actor, category, search), acting-as, IP, expandable diff, export                                      | ➕                                       |

## Not done here (needs the real backend)

- Real authentication (Auth.js + backend JWT); TOTP enrolment and checking.
  The mock accepts any credentials and any 6-digit code.
- IP allowlist for `super_admin` actions (server-side).
- Sending emails / push notifications, Stripe calls, and scheduled reports.
  They are mocked, but each one goes through its repository method.
- Live updates over WebSocket (WEB_SPEC §11). Lists refresh on mutation.
