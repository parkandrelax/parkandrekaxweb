/**
 * Repository interfaces — one per resource surfaced in the design. Methods
 * mirror the operations the UI actually performs (from the reference's action
 * handlers), not a forced generic CRUD. Components depend only on these
 * interfaces via Query hooks; mock and api both implement `DataLayer`, so the
 * mock->api swap never touches a component.
 */
import type {
  AdminNote,
  AdminSession,
  AppNotification,
  AttentionCounts,
  AuditEvent,
  AuditFilter,
  Banner,
  BannerInput,
  BookingDetail,
  BookingNote,
  ContentPage,
  EmailTemplate,
  HostDetail,
  PlatformSettings,
  PushCampaign,
  PushCampaignInput,
  ReconciliationRow,
  RefundInput,
  ReportSchedule,
  SaveContentInput,
  SavedReport,
  SavedReportId,
  TransactionFilter,
  UpdateListingInput,
  UpdatePlatformSettingsInput,
  UserDetail,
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
  /** Counts for the "Items needing attention" panel. */
  attention(): Promise<AttentionCounts>;
}

export interface UsersRepository {
  list(params?: ListParams<UserFilter>): Promise<Paginated<User>>;
  setStatus(id: ID, status: UserStatus): Promise<User>;
  get(id: ID): Promise<UserDetail>;
  setVerified(id: ID, verified: boolean): Promise<void>;
  forcePasswordReset(id: ID): Promise<void>;
  addNote(id: ID, text: string): Promise<AdminNote>;
  /** GDPR Art. 15/20 — returns a JSON export of everything held on the user. */
  exportData(id: ID): Promise<Record<string, unknown>>;
  /** GDPR Art. 17 — anonymises the account. */
  eraseData(id: ID): Promise<void>;
}

export interface HostsRepository {
  listQueue(): Promise<HostApplication[]>;
  listVerified(): Promise<VerifiedHost[]>;
  approve(id: ID): Promise<void>;
  reject(id: ID, reason: string): Promise<void>;
  requestInfo(id: ID, message: string): Promise<void>;
  get(id: ID): Promise<HostDetail>;
  setStatus(id: ID, status: VerifiedHost["status"]): Promise<void>;
}

export interface ListingsRepository {
  listPending(): Promise<ListingApplication[]>;
  listPublished(): Promise<PublishedListing[]>;
  listReported(): Promise<ReportedListing[]>;
  listSuspended(): Promise<PublishedListing[]>;
  listRejected(): Promise<PublishedListing[]>;
  approve(id: ID): Promise<void>;
  hide(id: ID): Promise<void>;
  remove(id: ID): Promise<void>;
  /** Pending → rejected, with a reason sent to the host. */
  reject(id: ID, reason: string): Promise<void>;
  /** Published → suspended, with a reason. */
  suspend(id: ID, reason: string): Promise<void>;
  reinstate(id: ID): Promise<void>;
  /** Admin override of host-entered fields (audit-logged server-side). */
  update(id: ID, input: UpdateListingInput): Promise<PublishedListing>;
  setFeatured(id: ID, featured: boolean): Promise<void>;
  /** Reported listing: keep it and clear the reports. */
  dismissReport(id: ID): Promise<void>;
  /** Reported listing: take it down. */
  removeReported(id: ID): Promise<void>;
}

export interface BookingsRepository {
  list(params?: ListParams<BookingFilter>): Promise<Paginated<Booking>>;
  get(ref: string): Promise<BookingDetail>;
  /** Full refund when `input.amount` is omitted, otherwise partial. */
  refund(ref: string, input?: RefundInput): Promise<Booking>;
  cancel(ref: string): Promise<Booking>;
  /** Cancel and refund in one step. */
  cancelAndRefund(ref: string, input?: RefundInput): Promise<Booking>;
  setStatus(ref: string, status: BookingStatus): Promise<Booking>;
  markDisputed(ref: string): Promise<Booking>;
  resolveDispute(
    ref: string,
    outcome: "Refund driver" | "Pay host",
  ): Promise<Booking>;
  addNote(ref: string, text: string): Promise<BookingNote>;
}

export interface PaymentsRepository {
  listTransactions(filter?: TransactionFilter): Promise<Transaction[]>;
  listPayouts(): Promise<Payout[]>;
  /** Manual refund against a settled transaction. */
  refund(txnId: ID, input: RefundInput): Promise<Transaction>;
  reconciliation(): Promise<ReconciliationRow[]>;
  resolveMismatch(id: ID): Promise<void>;
  processPayouts(): Promise<void>;
}

export interface PromosRepository {
  list(params?: ListParams): Promise<Paginated<Promo>>;
  toggle(code: string): Promise<Promo>;
  create(input: CreatePromoInput): Promise<Promo>;
  update(originalCode: string, input: CreatePromoInput): Promise<Promo>;
}

export interface ReviewsRepository {
  list(): Promise<Review[]>;
  /** Remove the review; optionally email the author the reason. */
  remove(id: ID, opts?: { notify?: boolean; reason?: string }): Promise<void>;
  /** Keep the review and clear its flag. */
  approve(id: ID): Promise<void>;
  /** Remove the review and ban its author. */
  banReviewer(id: ID): Promise<void>;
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
  list(params?: ListParams<AuditFilter>): Promise<Paginated<AuditEvent>>;
}

export interface ReportsRepository {
  get(range: ReportRange): Promise<ReportsData>;
  saved(): Promise<SavedReport[]>;
  getSaved(id: SavedReportId, range: ReportRange): Promise<SavedReport>;
  schedule(id: SavedReportId, schedule: ReportSchedule | null): Promise<void>;
}

export interface MarketingRepository {
  listCampaigns(): Promise<PushCampaign[]>;
  createCampaign(input: PushCampaignInput): Promise<PushCampaign>;
  deleteCampaign(id: ID): Promise<void>;
  listEmailTemplates(): Promise<EmailTemplate[]>;
  listBanners(): Promise<Banner[]>;
  saveBanner(id: ID | null, input: BannerInput): Promise<Banner>;
  toggleBanner(id: ID): Promise<void>;
  deleteBanner(id: ID): Promise<void>;
}

export interface ContentRepository {
  list(): Promise<ContentPage[]>;
  get(id: ID): Promise<ContentPage>;
  create(input: {
    title: string;
    kind: ContentPage["kind"];
  }): Promise<ContentPage>;
  save(id: ID, input: SaveContentInput): Promise<ContentPage>;
  restore(id: ID, revisionId: ID): Promise<ContentPage>;
}

export interface PlatformRepository {
  get(): Promise<PlatformSettings>;
  update(input: UpdatePlatformSettingsInput): Promise<PlatformSettings>;
}

export interface AuthRepository {
  /** Step 1. Resolves when credentials are valid; MFA is always required. */
  signIn(email: string, password: string): Promise<{ mfaRequired: true }>;
  /** Step 2. TOTP code → MFA-verified session. */
  verifyMfa(code: string): Promise<AdminSession>;
  signOut(): Promise<void>;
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
  marketing: MarketingRepository;
  content: ContentRepository;
  platform: PlatformRepository;
  auth: AuthRepository;
}
