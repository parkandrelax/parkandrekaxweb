import type { DashboardQuery, ID, ListParams } from "@/lib/data/types";

/**
 * Centralised query keys. Every hook derives its key from here so cache
 * invalidation stays consistent (e.g. invalidate `customers.all` after a
 * mutation to refetch every customer list + detail).
 */
function resourceKeys(resource: string) {
  return {
    all: [resource] as const,
    lists: () => [resource, "list"] as const,
    list: (params?: ListParams) => [resource, "list", params ?? {}] as const,
    details: () => [resource, "detail"] as const,
    detail: (id: ID) => [resource, "detail", id] as const,
  };
}

export const queryKeys = {
  customers: resourceKeys("customers"),
  locations: resourceKeys("locations"),
  spots: resourceKeys("spots"),
  bookings: resourceKeys("bookings"),
  payments: resourceKeys("payments"),
  staff: resourceKeys("staff"),
  dashboard: {
    all: ["dashboard"] as const,
    metrics: (query?: DashboardQuery) =>
      ["dashboard", "metrics", query ?? {}] as const,
  },
} as const;
