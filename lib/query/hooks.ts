"use client";

import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { data } from "@/lib/data";
import type { DashboardMetrics, DashboardQuery } from "@/lib/data/types";
import { queryKeys } from "./keys";
import { createResourceHooks } from "./resource-hooks";

/**
 * Public data hooks for the whole app. Components import from here only.
 * The concrete repositories come from `data` (mock or api, per env flag), so
 * swapping the backend never touches these hooks or their consumers.
 */

export const customers = createResourceHooks(
  data.customers,
  queryKeys.customers,
);
export const locations = createResourceHooks(
  data.locations,
  queryKeys.locations,
);
export const spots = createResourceHooks(data.spots, queryKeys.spots);
export const bookings = createResourceHooks(data.bookings, queryKeys.bookings);
export const payments = createResourceHooks(data.payments, queryKeys.payments);
export const staff = createResourceHooks(data.staff, queryKeys.staff);

export function useDashboardMetrics(
  query?: DashboardQuery,
): UseQueryResult<DashboardMetrics> {
  return useQuery({
    queryKey: queryKeys.dashboard.metrics(query),
    queryFn: () => data.dashboard.getMetrics(query),
  });
}
