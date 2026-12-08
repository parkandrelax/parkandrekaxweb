import type {
  AuditFilter,
  BookingFilter,
  ID,
  SavedReportId,
  TransactionFilter,
  ListParams,
  ReportRange,
  UserFilter,
} from "@/lib/data/types";

/**
 * Centralised query keys. Mutations invalidate the relevant `*.all` key to
 * refetch dependent lists/aggregates.
 */
export const queryKeys = {
  dashboard: {
    all: ["dashboard"] as const,
    attention: () => ["dashboard", "attention"] as const,
  },
  users: {
    all: ["users"] as const,
    list: (params?: ListParams<UserFilter>) =>
      ["users", "list", params ?? {}] as const,
    detail: (id: ID) => ["users", "detail", id] as const,
  },
  hosts: {
    all: ["hosts"] as const,
    queue: () => ["hosts", "queue"] as const,
    verified: () => ["hosts", "verified"] as const,
    detail: (id: ID) => ["hosts", "detail", id] as const,
  },
  listings: {
    all: ["listings"] as const,
    pending: () => ["listings", "pending"] as const,
    published: () => ["listings", "published"] as const,
    reported: () => ["listings", "reported"] as const,
    suspended: () => ["listings", "suspended"] as const,
    rejected: () => ["listings", "rejected"] as const,
  },
  bookings: {
    all: ["bookings"] as const,
    list: (params?: ListParams<BookingFilter>) =>
      ["bookings", "list", params ?? {}] as const,
    detail: (ref: string) => ["bookings", "detail", ref] as const,
  },
  payments: {
    all: ["payments"] as const,
    transactions: (filter?: TransactionFilter) =>
      ["payments", "transactions", filter ?? {}] as const,
    reconciliation: () => ["payments", "reconciliation"] as const,
    payouts: () => ["payments", "payouts"] as const,
  },
  promos: {
    all: ["promos"] as const,
    list: (params?: ListParams) => ["promos", "list", params ?? {}] as const,
  },
  reviews: { all: ["reviews"] as const },
  team: {
    all: ["team"] as const,
    list: (params?: ListParams) => ["team", "list", params ?? {}] as const,
    capabilities: () => ["team", "capabilities"] as const,
  },
  notifications: { all: ["notifications"] as const },
  audit: {
    all: ["audit"] as const,
    list: (params?: ListParams<AuditFilter>) =>
      ["audit", "list", params ?? {}] as const,
  },
  reports: {
    all: ["reports"] as const,
    byRange: (range: ReportRange) => ["reports", range] as const,
    saved: () => ["reports", "saved"] as const,
    savedOne: (id: SavedReportId, range: ReportRange) =>
      ["reports", "saved", id, range] as const,
  },
  marketing: {
    all: ["marketing"] as const,
    campaigns: () => ["marketing", "campaigns"] as const,
    emailTemplates: () => ["marketing", "email-templates"] as const,
    banners: () => ["marketing", "banners"] as const,
  },
  content: {
    all: ["content"] as const,
    detail: (id: ID) => ["content", id] as const,
  },
  platform: { all: ["platform"] as const },
} as const;
