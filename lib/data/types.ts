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
  page?: number;
  pageSize?: number;
  search?: string;
  sort?: SortSpec;
  filter?: TFilter;
}
export interface Paginated<T> {
  items: T[];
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
  status: "Published" | "Suspended";
}
export interface ReportedListing {
  id: ID;
  space: string;
  reason: string;
  reports: number;
}

// --- Bookings --------------------------------------------------------------

export type BookingStatus =
  "Active" | "Confirmed" | "Completed" | "Refunded" | "Cancelled";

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
}
export interface BookingFilter {
  status?: BookingStatus | "All statuses";
}

// --- Payments --------------------------------------------------------------

export interface Transaction {
  id: ID;
  type: "Booking" | "Top-up" | "Refund";
  method: string;
  status: "Settled" | "Processed" | "Failed";
  kind: BadgeKind;
  amount: string;
  negative?: boolean;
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
