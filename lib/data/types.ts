/**
 * Domain types — the single source of truth for every DTO the UI consumes.
 *
 * NOTE: The concrete resource list below is *provisional*, inferred from the
 * Park & Relax problem domain (a parking admin portal). Once the design is
 * imported, this file is reconciled against the actual screens — fields are
 * added/renamed here and the change flows out through the repositories and
 * mocks without any component touching a raw shape.
 */

// ---------------------------------------------------------------------------
// Shared primitives
// ---------------------------------------------------------------------------

/** ISO-8601 timestamp string, e.g. "2026-07-25T13:26:00.000Z". */
export type ISODateString = string;

/** Opaque identifier. Kept as a string so mock ids and real ids interchange. */
export type ID = string;

export interface Money {
  /** Minor units (cents) to avoid floating-point drift. */
  amountMinor: number;
  currency: "USD" | "EUR" | "GBP";
}

// ---------------------------------------------------------------------------
// List / query envelope (shared by every list-capable repository)
// ---------------------------------------------------------------------------

export type SortDirection = "asc" | "desc";

export interface SortSpec<TField extends string = string> {
  field: TField;
  direction: SortDirection;
}

export interface ListParams<TFilter = Record<string, unknown>> {
  /** 1-based page number. */
  page?: number;
  /** Page size. */
  pageSize?: number;
  /** Free-text search across the resource's searchable fields. */
  search?: string;
  /** Sorting directive. */
  sort?: SortSpec;
  /** Resource-specific structured filters. */
  filter?: TFilter;
}

export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  /** Total matching rows across all pages (for pagination UI). */
  total: number;
  totalPages: number;
}

// ---------------------------------------------------------------------------
// Customers — the drivers who book parking
// ---------------------------------------------------------------------------

export type CustomerStatus = "active" | "inactive" | "suspended";

export interface Customer {
  id: ID;
  name: string;
  email: string;
  phone: string | null;
  status: CustomerStatus;
  /** Number of vehicles/plates on file. */
  vehicleCount: number;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface CustomerFilter {
  status?: CustomerStatus;
}

export type CreateCustomerInput = Pick<
  Customer,
  "name" | "email" | "phone" | "status"
>;
export type UpdateCustomerInput = Partial<CreateCustomerInput>;

// ---------------------------------------------------------------------------
// Locations — physical parking facilities
// ---------------------------------------------------------------------------

export type LocationStatus = "open" | "closed" | "maintenance";

export interface ParkingLocation {
  id: ID;
  name: string;
  address: string;
  city: string;
  status: LocationStatus;
  totalSpots: number;
  availableSpots: number;
  /** Standard hourly rate for this facility. */
  hourlyRate: Money;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface LocationFilter {
  status?: LocationStatus;
  city?: string;
}

export type CreateLocationInput = Pick<
  ParkingLocation,
  "name" | "address" | "city" | "status" | "totalSpots" | "hourlyRate"
>;
export type UpdateLocationInput = Partial<CreateLocationInput>;

// ---------------------------------------------------------------------------
// Spots — individual bays within a location
// ---------------------------------------------------------------------------

export type SpotStatus =
  "available" | "occupied" | "reserved" | "out_of_service";
export type SpotType = "standard" | "compact" | "accessible" | "ev_charging";

export interface ParkingSpot {
  id: ID;
  locationId: ID;
  code: string;
  type: SpotType;
  status: SpotStatus;
  /** Floor / level label, e.g. "L2". */
  level: string;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface SpotFilter {
  locationId?: ID;
  status?: SpotStatus;
  type?: SpotType;
}

export type CreateSpotInput = Pick<
  ParkingSpot,
  "locationId" | "code" | "type" | "status" | "level"
>;
export type UpdateSpotInput = Partial<Omit<CreateSpotInput, "locationId">>;

// ---------------------------------------------------------------------------
// Bookings — reservations
// ---------------------------------------------------------------------------

export type BookingStatus =
  "pending" | "confirmed" | "active" | "completed" | "cancelled";

export interface Booking {
  id: ID;
  reference: string;
  customerId: ID;
  locationId: ID;
  spotId: ID | null;
  status: BookingStatus;
  startAt: ISODateString;
  endAt: ISODateString;
  vehiclePlate: string;
  amount: Money;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface BookingFilter {
  status?: BookingStatus;
  customerId?: ID;
  locationId?: ID;
  /** Inclusive lower bound on startAt. */
  from?: ISODateString;
  /** Inclusive upper bound on startAt. */
  to?: ISODateString;
}

export type CreateBookingInput = Pick<
  Booking,
  | "customerId"
  | "locationId"
  | "spotId"
  | "status"
  | "startAt"
  | "endAt"
  | "vehiclePlate"
  | "amount"
>;
export type UpdateBookingInput = Partial<CreateBookingInput>;

// ---------------------------------------------------------------------------
// Payments
// ---------------------------------------------------------------------------

export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";
export type PaymentMethod = "card" | "wallet" | "cash";

export interface Payment {
  id: ID;
  bookingId: ID;
  customerId: ID;
  amount: Money;
  status: PaymentStatus;
  method: PaymentMethod;
  processedAt: ISODateString | null;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface PaymentFilter {
  status?: PaymentStatus;
  method?: PaymentMethod;
  customerId?: ID;
  bookingId?: ID;
}

export type CreatePaymentInput = Pick<
  Payment,
  "bookingId" | "customerId" | "amount" | "status" | "method"
>;
export type UpdatePaymentInput = Partial<
  Pick<Payment, "status" | "processedAt">
>;

// ---------------------------------------------------------------------------
// Staff — portal administrators
// ---------------------------------------------------------------------------

export type StaffRole = "super_admin" | "manager" | "operator" | "support";
export type StaffStatus = "active" | "invited" | "disabled";

export interface Staff {
  id: ID;
  name: string;
  email: string;
  role: StaffRole;
  status: StaffStatus;
  /** Location ids this staff member is scoped to; empty = all. */
  locationIds: ID[];
  lastActiveAt: ISODateString | null;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface StaffFilter {
  role?: StaffRole;
  status?: StaffStatus;
}

export type CreateStaffInput = Pick<
  Staff,
  "name" | "email" | "role" | "status" | "locationIds"
>;
export type UpdateStaffInput = Partial<CreateStaffInput>;

// ---------------------------------------------------------------------------
// Dashboard — aggregated read-only metrics
// ---------------------------------------------------------------------------

export interface MetricPoint {
  label: string;
  value: number;
}

export interface DashboardMetrics {
  /** Headline KPI cards. */
  totals: {
    revenue: Money;
    bookings: number;
    activeCustomers: number;
    occupancyRate: number; // 0..1
  };
  /** Deltas vs the previous period, as fractions (e.g. 0.12 = +12%). */
  deltas: {
    revenue: number;
    bookings: number;
    activeCustomers: number;
    occupancyRate: number;
  };
  /** Time-series for charts. */
  revenueSeries: MetricPoint[];
  bookingsSeries: MetricPoint[];
  /** Most recent activity feed. */
  recentBookings: Booking[];
}

export interface DashboardQuery {
  /** Reporting window. */
  range?: "7d" | "30d" | "90d";
}
