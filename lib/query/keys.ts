import type {
  BookingFilter,
  ListParams,
  ReportRange,
  UserFilter,
} from "@/lib/data/types";

/**
 * Centralised query keys. Mutations invalidate the relevant `*.all` key to
 * refetch dependent lists/aggregates.
 */
export const queryKeys = {
  dashboard: { all: ["dashboard"] as const },
  users: {
    all: ["users"] as const,
    list: (params?: ListParams<UserFilter>) =>
      ["users", "list", params ?? {}] as const,
  },
  hosts: {
    all: ["hosts"] as const,
    queue: () => ["hosts", "queue"] as const,
    verified: () => ["hosts", "verified"] as const,
  },
  listings: {
    all: ["listings"] as const,
    pending: () => ["listings", "pending"] as const,
    published: () => ["listings", "published"] as const,
    reported: () => ["listings", "reported"] as const,
  },
  bookings: {
    all: ["bookings"] as const,
    list: (params?: ListParams<BookingFilter>) =>
      ["bookings", "list", params ?? {}] as const,
  },
  payments: {
    all: ["payments"] as const,
    transactions: () => ["payments", "transactions"] as const,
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
    list: (params?: ListParams) => ["audit", "list", params ?? {}] as const,
  },
  reports: {
    all: ["reports"] as const,
    byRange: (range: ReportRange) => ["reports", range] as const,
  },
} as const;
