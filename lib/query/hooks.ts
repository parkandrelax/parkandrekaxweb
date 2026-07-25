"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { data } from "@/lib/data";
import type {
  BookingFilter,
  BookingStatus,
  CreatePromoInput,
  ID,
  InviteMemberInput,
  ListParams,
  ReportRange,
  StaffRole,
  UserFilter,
  UserStatus,
} from "@/lib/data/types";
import { queryKeys } from "./keys";

/**
 * Public data hooks — components import from here only. Repositories come from
 * `data` (mock or api per env flag), so swapping the backend never reaches a
 * component. Mutations invalidate the owning resource key.
 */

function useInvalidator() {
  const qc = useQueryClient();
  return (key: readonly unknown[]) => qc.invalidateQueries({ queryKey: key });
}

// --- Dashboard -------------------------------------------------------------
export function useDashboard() {
  return useQuery({
    queryKey: queryKeys.dashboard.all,
    queryFn: () => data.dashboard.getMetrics(),
  });
}

// --- Users -----------------------------------------------------------------
export function useUsers(params?: ListParams<UserFilter>) {
  return useQuery({
    queryKey: queryKeys.users.list(params),
    queryFn: () => data.users.list(params),
  });
}
export function useSetUserStatus() {
  const invalidate = useInvalidator();
  return useMutation({
    mutationFn: ({ id, status }: { id: ID; status: UserStatus }) =>
      data.users.setStatus(id, status),
    onSuccess: () => invalidate(queryKeys.users.all),
  });
}

// --- Hosts -----------------------------------------------------------------
export function useHostQueue() {
  return useQuery({
    queryKey: queryKeys.hosts.queue(),
    queryFn: () => data.hosts.listQueue(),
  });
}
export function useVerifiedHosts() {
  return useQuery({
    queryKey: queryKeys.hosts.verified(),
    queryFn: () => data.hosts.listVerified(),
  });
}
export function useApproveHost() {
  const invalidate = useInvalidator();
  return useMutation({
    mutationFn: (id: ID) => data.hosts.approve(id),
    onSuccess: () => invalidate(queryKeys.hosts.all),
  });
}
export function useRejectHost() {
  const invalidate = useInvalidator();
  return useMutation({
    mutationFn: (id: ID) => data.hosts.reject(id),
    onSuccess: () => invalidate(queryKeys.hosts.all),
  });
}

// --- Listings --------------------------------------------------------------
export function usePendingListings() {
  return useQuery({
    queryKey: queryKeys.listings.pending(),
    queryFn: () => data.listings.listPending(),
  });
}
export function usePublishedListings() {
  return useQuery({
    queryKey: queryKeys.listings.published(),
    queryFn: () => data.listings.listPublished(),
  });
}
export function useReportedListings() {
  return useQuery({
    queryKey: queryKeys.listings.reported(),
    queryFn: () => data.listings.listReported(),
  });
}
export function useListingAction(action: "approve" | "hide" | "remove") {
  const invalidate = useInvalidator();
  return useMutation({
    mutationFn: (id: ID) => data.listings[action](id),
    onSuccess: () => invalidate(queryKeys.listings.all),
  });
}

// --- Bookings --------------------------------------------------------------
export function useBookings(params?: ListParams<BookingFilter>) {
  return useQuery({
    queryKey: queryKeys.bookings.list(params),
    queryFn: () => data.bookings.list(params),
  });
}
export function useBookingAction() {
  const invalidate = useInvalidator();
  return useMutation({
    mutationFn: ({
      ref,
      action,
      status,
    }: {
      ref: string;
      action: "refund" | "cancel" | "setStatus";
      status?: BookingStatus;
    }) =>
      action === "setStatus"
        ? data.bookings.setStatus(ref, status ?? "Confirmed")
        : data.bookings[action](ref),
    onSuccess: () => invalidate(queryKeys.bookings.all),
  });
}

// --- Payments --------------------------------------------------------------
export function useTransactions() {
  return useQuery({
    queryKey: queryKeys.payments.transactions(),
    queryFn: () => data.payments.listTransactions(),
  });
}
export function usePayouts() {
  return useQuery({
    queryKey: queryKeys.payments.payouts(),
    queryFn: () => data.payments.listPayouts(),
  });
}

// --- Promos ----------------------------------------------------------------
export function usePromos(params?: ListParams) {
  return useQuery({
    queryKey: queryKeys.promos.list(params),
    queryFn: () => data.promos.list(params),
  });
}
export function useTogglePromo() {
  const invalidate = useInvalidator();
  return useMutation({
    mutationFn: (code: string) => data.promos.toggle(code),
    onSuccess: () => invalidate(queryKeys.promos.all),
  });
}
export function useSavePromo() {
  const invalidate = useInvalidator();
  return useMutation({
    mutationFn: ({
      originalCode,
      input,
    }: {
      originalCode: string | null;
      input: CreatePromoInput;
    }) =>
      originalCode
        ? data.promos.update(originalCode, input)
        : data.promos.create(input),
    onSuccess: () => invalidate(queryKeys.promos.all),
  });
}

// --- Reviews ---------------------------------------------------------------
export function useReviews() {
  return useQuery({
    queryKey: queryKeys.reviews.all,
    queryFn: () => data.reviews.list(),
  });
}
export function useRemoveReview() {
  const invalidate = useInvalidator();
  return useMutation({
    mutationFn: (id: ID) => data.reviews.remove(id),
    onSuccess: () => invalidate(queryKeys.reviews.all),
  });
}

// --- Team ------------------------------------------------------------------
export function useTeam(params?: ListParams) {
  return useQuery({
    queryKey: queryKeys.team.list(params),
    queryFn: () => data.team.list(params),
  });
}
export function useCapabilities() {
  return useQuery({
    queryKey: queryKeys.team.capabilities(),
    queryFn: () => data.team.capabilities(),
  });
}
export function useInviteMember() {
  const invalidate = useInvalidator();
  return useMutation({
    mutationFn: (input: InviteMemberInput) => data.team.invite(input),
    onSuccess: () => invalidate(queryKeys.team.all),
  });
}
export function useSetMemberRole() {
  const invalidate = useInvalidator();
  return useMutation({
    mutationFn: ({ id, role }: { id: ID; role: StaffRole }) =>
      data.team.setRole(id, role),
    onSuccess: () => invalidate(queryKeys.team.all),
  });
}
export function useRemoveMember() {
  const invalidate = useInvalidator();
  return useMutation({
    mutationFn: (id: ID) => data.team.remove(id),
    onSuccess: () => invalidate(queryKeys.team.all),
  });
}

// --- Notifications ---------------------------------------------------------
export function useNotifications() {
  return useQuery({
    queryKey: queryKeys.notifications.all,
    queryFn: () => data.notifications.list(),
  });
}

// --- Audit -----------------------------------------------------------------
export function useAudit(params?: ListParams) {
  return useQuery({
    queryKey: queryKeys.audit.list(params),
    queryFn: () => data.audit.list(params),
  });
}

// --- Reports ---------------------------------------------------------------
export function useReports(range: ReportRange) {
  return useQuery({
    queryKey: queryKeys.reports.byRange(range),
    queryFn: () => data.reports.get(range),
  });
}
