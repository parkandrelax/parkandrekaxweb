/**
 * Repository interfaces — one per resource surfaced in the design. Methods
 * mirror the operations the UI actually performs (from the reference's action
 * handlers), not a forced generic CRUD. Components depend only on these
 * interfaces via Query hooks; mock and api both implement `DataLayer`, so the
 * mock->api swap never touches a component.
 */
import type {
  AppNotification,
  AuditEvent,
  Booking,
  BookingFilter,
  BookingStatus,
  Capability,
  CreatePromoInput,
  DashboardMetrics,
  HostApplication,
  ID,
  InviteMemberInput,
  ListingApplication,
  ListParams,
  Paginated,
  Payout,
  Promo,
  PublishedListing,
  ReportedListing,
  ReportRange,
  ReportsData,
  Review,
  StaffRole,
  TeamMember,
  Transaction,
  User,
  UserFilter,
  UserStatus,
  VerifiedHost,
} from "@/lib/data/types";

export interface DashboardRepository {
  getMetrics(): Promise<DashboardMetrics>;
}

export interface UsersRepository {
  list(params?: ListParams<UserFilter>): Promise<Paginated<User>>;
  setStatus(id: ID, status: UserStatus): Promise<User>;
}

export interface HostsRepository {
  listQueue(): Promise<HostApplication[]>;
  listVerified(): Promise<VerifiedHost[]>;
  approve(id: ID): Promise<void>;
  reject(id: ID): Promise<void>;
}

export interface ListingsRepository {
  listPending(): Promise<ListingApplication[]>;
  listPublished(): Promise<PublishedListing[]>;
  listReported(): Promise<ReportedListing[]>;
  approve(id: ID): Promise<void>;
  hide(id: ID): Promise<void>;
  remove(id: ID): Promise<void>;
}

export interface BookingsRepository {
  list(params?: ListParams<BookingFilter>): Promise<Paginated<Booking>>;
  refund(ref: string): Promise<Booking>;
  cancel(ref: string): Promise<Booking>;
  setStatus(ref: string, status: BookingStatus): Promise<Booking>;
}

export interface PaymentsRepository {
  listTransactions(): Promise<Transaction[]>;
  listPayouts(): Promise<Payout[]>;
}

export interface PromosRepository {
  list(params?: ListParams): Promise<Paginated<Promo>>;
  toggle(code: string): Promise<Promo>;
  create(input: CreatePromoInput): Promise<Promo>;
  update(originalCode: string, input: CreatePromoInput): Promise<Promo>;
}

export interface ReviewsRepository {
  list(): Promise<Review[]>;
  remove(id: ID): Promise<void>;
}

export interface TeamRepository {
  list(params?: ListParams): Promise<Paginated<TeamMember>>;
  invite(input: InviteMemberInput): Promise<TeamMember>;
  setRole(id: ID, role: StaffRole): Promise<TeamMember>;
  remove(id: ID): Promise<void>;
  capabilities(): Promise<Capability[]>;
}

export interface NotificationsRepository {
  list(): Promise<AppNotification[]>;
}

export interface AuditRepository {
  list(params?: ListParams): Promise<Paginated<AuditEvent>>;
}

export interface ReportsRepository {
  get(range: ReportRange): Promise<ReportsData>;
}

export interface DataLayer {
  dashboard: DashboardRepository;
  users: UsersRepository;
  hosts: HostsRepository;
  listings: ListingsRepository;
  bookings: BookingsRepository;
  payments: PaymentsRepository;
  promos: PromosRepository;
  reviews: ReviewsRepository;
  team: TeamRepository;
  notifications: NotificationsRepository;
  audit: AuditRepository;
  reports: ReportsRepository;
}
