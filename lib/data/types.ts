/**
 * Domain types — the single source of truth for every DTO the UI consumes.
 *
 * Fields mirror the design references exactly so the mock renders pixel-faithful
 * to `design/reference/admin-portal-*.dc.html`. Currency is kept as the design's
 * pre-formatted display string (e.g. "£412", "−£7.00"); when the real API is
 * wired it may return structured money and map to these strings in `lib/data/api`.
 */

export type ID = string;
export type ISODateString = string;

/** Presentational avatar gradient (CSS) carried on people-shaped DTOs. */
export type Gradient = string;

export type BadgeKind =
  "green" | "blue" | "amber" | "red" | "gray" | "purple" | "orange";

// --- List envelope ---------------------------------------------------------

export type SortDirection = "asc" | "desc";
export interface SortSpec<T extends string = string> {
  field: T;
  direction: SortDirection;
}
export interface ListParams<TFilter = Record<string, unknown>> {
  /** 0-based page index. */
  page?: number;
  pageSize?: number;
  search?: string;
  sort?: SortSpec;
  filter?: TFilter;
}
export interface Paginated<T> {
  items: T[];
  /** 0-based page index. */
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

// --- Users -----------------------------------------------------------------

export type UserRole = "Driver" | "Host";
export type UserStatus = "Active" | "Suspended" | "Banned";

export interface User {
  id: ID;
  initials: string;
  name: string;
  email: string;
  color: Gradient;
  roles: UserRole[];
  status: UserStatus;
  bookings: number;
  spend: string;
  joined: string;
  phone: string;
}
export interface UserFilter {
  role?: UserRole | "All roles";
  status?: UserStatus | "All status";
}
export type CreateUserInput = Omit<User, "id" | "initials">;
export type UpdateUserInput = Partial<Pick<User, "status" | "roles" | "phone">>;

// --- Hosts -----------------------------------------------------------------

export interface HostDocs {
  id: boolean;
  addr: boolean;
  bank: boolean;
  terms: boolean;
}
export interface HostApplication {
  id: ID;
  initials: string;
  name: string;
  place: string;
  color: Gradient;
  docs: HostDocs;
}
export interface VerifiedHost {
  id: ID;
  initials: string;
  name: string;
  color: Gradient;
  spaces: number;
  earnings: string;
  rating: number;
  status: "Verified" | "Suspended";
}
export interface HostDetail {
  host: VerifiedHost;
  email: string;
  kycStatus: "Verified" | "Pending" | "Action required";
  /** 0–100 composite of rating, acceptance, cancellations, response time. */
  performanceScore: number;
  acceptanceRate: number;
  cancellationRate: number;
  responseTime: string;
  payouts: {
    id: ID;
    date: string;
    amount: string;
    status: "Paid" | "Pending";
  }[];
  listings: string[];
}

// --- Listings --------------------------------------------------------------

export interface ListingApplication {
  id: ID;
  img: string;
  title: string;
  host: string;
  price: string;
  tags: string[];
}
export interface PublishedListing {
  id: ID;
  space: string;
  host: string;
  price: string;
  rating: number;
  status: "Published" | "Suspended" | "Rejected";
  featured?: boolean;
  address?: string;
  /** Moderation reason when suspended / rejected. */
  reason?: string;
}
export interface UpdateListingInput {
  space?: string;
  price?: string;
  address?: string;
}
export interface ReportedListing {
  id: ID;
  space: string;
  reason: string;
  reports: number;
}

// --- Bookings --------------------------------------------------------------

export type BookingStatus =
  "Active" | "Confirmed" | "Completed" | "Refunded" | "Cancelled" | "Disputed";

export interface Booking {
  ref: string;
  initials: string;
  driver: string;
  color: Gradient | null;
  space: string;
  time: string;
  status: BookingStatus;
  /** Badge color kind for the status. */
  kind: BadgeKind;
  amount: string;
  /** Host that owns the space. */
  host?: string;
  /** Booking start date (ISO yyyy-mm-dd) — drives the date-range filter. */
  date?: ISODateString;
}
export interface BookingFilter {
  status?: BookingStatus | "All statuses";
  /** Inclusive ISO date bounds (yyyy-mm-dd). */
  from?: ISODateString;
  to?: ISODateString;
  host?: string;
}
export interface BookingNote {
  id: ID;
  author: string;
  text: string;
  at: string;
}
export interface BookingDetail {
  booking: Booking;
  notes: BookingNote[];
  stripePaymentIntent: string;
  refundedAmount: string;
  messages: { from: string; text: string; at: string }[];
}
export interface RefundInput {
  /** Pounds as a decimal string; omit for a full refund. */
  amount?: string;
  reason?: string;
}

// --- Payments --------------------------------------------------------------

export type TransactionStatus = "Settled" | "Processed" | "Failed";
export interface Transaction {
  id: ID;
  type: "Booking" | "Top-up" | "Refund";
  method: string;
  status: TransactionStatus;
  kind: BadgeKind;
  amount: string;
  negative?: boolean;
  /** Stripe PaymentIntent id (link-through to the Stripe Dashboard). */
  stripeId?: string;
  bookingRef?: string;
  fee?: string;
  payoutStatus?: "Paid" | "Pending" | "—";
  refunded?: string;
  date?: ISODateString;
  /** Backend ledger disagrees with Stripe. */
  mismatch?: boolean;
}
export interface TransactionFilter {
  status?: TransactionStatus | "All statuses";
  mismatchOnly?: boolean;
  from?: ISODateString;
  to?: ISODateString;
}
export interface ReconciliationRow {
  id: ID;
  txn: string;
  stripeId: string;
  ledgerAmount: string;
  stripeAmount: string;
  issue: string;
  resolved: boolean;
}
export interface Payout {
  id: ID;
  initials: string;
  host: string;
  color: Gradient;
  date: string;
  amount: string;
}

// --- Promo codes -----------------------------------------------------------

export interface Promo {
  code: string;
  type: "% discount" | "Fixed";
  value: string;
  usage: string;
  expires: string;
  active: boolean;
}
export interface CreatePromoInput {
  code: string;
  value: string;
  limit?: string;
  expiry?: string;
  min?: string;
}
export type UpdatePromoInput = Partial<Pick<Promo, "value" | "expires">> & {
  code?: string;
};

// --- Reviews ---------------------------------------------------------------

export interface Review {
  id: ID;
  initials: string;
  name: string;
  space: string;
  rating: number;
  text: string;
  flagged: boolean;
  color: Gradient;
  reason?: string;
  /** Automated profanity / abuse filter hit. */
  profanity?: boolean;
  hostReply?: string;
  /** Reviewer user id (for banning). */
  userId?: ID;
}

// --- Team & roles ----------------------------------------------------------

export type StaffRole =
  | "Super Admin"
  | "Operations"
  | "Finance"
  | "Customer Support"
  | "Marketing"
  | "Read-Only Auditor";

export interface TeamMember {
  id: ID;
  initials: string;
  name: string;
  email: string;
  role: StaffRole;
  color: Gradient;
  last: string;
}
export interface InviteMemberInput {
  name: string;
  email: string;
  role: StaffRole;
}
export interface Capability {
  label: string;
  /** One boolean per role, in StaffRole order. */
  roles: boolean[];
}

// --- Notifications ---------------------------------------------------------

export interface AppNotification {
  id: ID;
  ic: string;
  tint: string;
  icColor: string;
  title: string;
  body: string;
  time: string;
  unread: boolean;
}

// --- Audit log -------------------------------------------------------------

export interface AuditEvent {
  id: ID;
  initials: string;
  actor: string;
  action: string;
  target: string;
  meta: string;
  badge: { label: string; kind: BadgeKind };
  color: Gradient;
  /** Role the actor was acting as. */
  actingAs?: string;
  ip?: string;
  /** Before/after field diff. */
  diff?: { field: string; before: string; after: string }[];
}
export interface AuditFilter {
  actor?: string;
  /** Badge label category (Approval, Refund, User…). */
  category?: string;
}

// --- Dashboard & reports (read-only aggregates) ----------------------------

export interface Kpi {
  label: string;
  value: string;
  delta: string | null;
  up: boolean;
  icon: string;
  tint: string;
  iconColor: string;
}
export interface SeriesPoint {
  label: string;
  value: number;
}
export interface DashboardMetrics {
  kpis: Kpi[];
  revenueSeries: SeriesPoint[];
  occupancyRate: number;
  recentBookings: Booking[];
}
export interface LocationStat {
  name: string;
  pct: number;
  value: string;
}
export interface ReportsData {
  range: string;
  kpis: Kpi[];
  revenueSeries: number[];
  peakHours: number[];
  popularLocations: LocationStat[];
}
export type ReportRange =
  | "Today"
  | "Last 7 days"
  | "Last 30 days"
  | "This month"
  | "This quarter"
  | "This year";

// --- User detail & GDPR ----------------------------------------------------

export interface AdminNote {
  id: ID;
  author: string;
  text: string;
  at: string;
}
export interface UserDetail {
  user: User;
  verified: boolean;
  lastActive: string;
  recentBookings: {
    ref: string;
    space: string;
    date: string;
    amount: string;
  }[];
  recentPayments: { id: ID; method: string; date: string; amount: string }[];
  activity: { id: ID; text: string; at: string }[];
  notes: AdminNote[];
}

// --- Saved reports ---------------------------------------------------------

export type SavedReportId =
  "revenue-by-region" | "top-hosts" | "booking-funnel" | "cancellation-reasons";
export interface SavedReport {
  id: SavedReportId;
  title: string;
  description: string;
  /** Column headings for the table + CSV export. */
  columns: string[];
  rows: (string | number)[][];
  /** Numeric series for the chart (one per row). */
  chart: { label: string; value: number }[];
  schedule?: ReportSchedule;
}
export interface ReportSchedule {
  email: string;
  frequency: "Daily" | "Weekly" | "Monthly";
}

// --- Marketing -------------------------------------------------------------

export type CampaignStatus = "Draft" | "Scheduled" | "Sent";
export interface PushCampaign {
  id: ID;
  title: string;
  body: string;
  deepLink: string;
  audience: string;
  status: CampaignStatus;
  sendAt: string;
  reach?: number;
}
export interface PushCampaignInput {
  title: string;
  body: string;
  deepLink: string;
  audience: string;
  /** Empty = send now. */
  sendAt?: string;
}
export interface EmailTemplate {
  id: ID;
  name: string;
  postmarkAlias: string;
  variables: string[];
  lastSent: string;
}
export interface Banner {
  id: ID;
  title: string;
  subtitle: string;
  img: string;
  link: string;
  active: boolean;
}
export type BannerInput = Omit<Banner, "id" | "active">;

// --- Content (CMS) ---------------------------------------------------------

export type ContentKind = "Legal" | "FAQ" | "Help article";
export interface ContentRevision {
  id: ID;
  body: string;
  author: string;
  at: string;
  status: "Draft" | "Published";
}
export interface ContentPage {
  id: ID;
  slug: string;
  title: string;
  kind: ContentKind;
  status: "Draft" | "Published";
  body: string;
  updated: string;
  revisions: ContentRevision[];
}
export interface SaveContentInput {
  title: string;
  body: string;
  publish: boolean;
}

// --- Platform settings -----------------------------------------------------

export interface Region {
  id: ID;
  city: string;
  active: boolean;
}
export interface FeatureFlag {
  key: string;
  label: string;
  description: string;
  enabled: boolean;
}
export interface PlatformSettings {
  feePercent: number;
  regions: Region[];
  pricing: {
    minHourly: string;
    maxHourly: string;
    defaultDailyCap: string;
    cancellationWindowHours: number;
  };
  flags: FeatureFlag[];
  stripe: {
    accountId: string;
    mode: "Test" | "Live";
    payoutSchedule: string;
    connectedHosts: number;
  };
}
export type UpdatePlatformSettingsInput = Partial<
  Pick<PlatformSettings, "feePercent" | "regions" | "pricing" | "flags">
>;

// --- Attention items (dashboard) -------------------------------------------

export interface AttentionCounts {
  pendingListings: number;
  kycQueue: number;
  flaggedReviews: number;
  disputedBookings: number;
  failedPayments: number;
}

// --- Auth session ----------------------------------------------------------

export interface AdminSession {
  name: string;
  email: string;
  role: StaffRole;
  mfaVerified: boolean;
}
