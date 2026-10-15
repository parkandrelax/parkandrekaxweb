"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { data } from "@/lib/data";
import type {
  AuditFilter,
  BannerInput,
  BookingFilter,
  ContentKind,
  PushCampaignInput,
  RefundInput,
  ReportSchedule,
  SaveContentInput,
  SavedReportId,
  TransactionFilter,
  UpdateListingInput,
  UpdatePlatformSettingsInput,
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
  return (key: readonly unknown[]) => {
    // Every admin mutation is audit-logged and may move dashboard counts.
    void qc.invalidateQueries({ queryKey: queryKeys.audit.all });
    void qc.invalidateQueries({ queryKey: queryKeys.dashboard.all });
    return qc.invalidateQueries({ queryKey: key });
  };
}

// --- Dashboard -------------------------------------------------------------
export function useDashboard() {
  return useQuery({
    queryKey: queryKeys.dashboard.all,
    queryFn: () => data.dashboard.getMetrics(),
  });
}

export function useAttention() {
  return useQuery({
    queryKey: queryKeys.dashboard.attention(),
    queryFn: () => data.dashboard.attention(),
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
export function useUserDetail(id: ID | null) {
  return useQuery({
    queryKey: queryKeys.users.detail(id ?? ""),
    queryFn: () => data.users.get(id!),
    enabled: !!id,
  });
}
/**
 * Account actions from the users drawer. `exportData` resolves to the GDPR
 * export payload (the caller downloads it as JSON).
 */
export function useUserAction() {
  const invalidate = useInvalidator();
  return useMutation({
    mutationFn: async ({
      id,
      action,
      verified,
      text,
    }: {
      id: ID;
      action:
        "verify" | "resetPassword" | "addNote" | "exportData" | "eraseData";
      verified?: boolean;
      text?: string;
    }): Promise<unknown> => {
      switch (action) {
        case "verify":
          return data.users.setVerified(id, verified ?? true);
        case "resetPassword":
          return data.users.forcePasswordReset(id);
        case "addNote":
          return data.users.addNote(id, text ?? "");
        case "exportData":
          return data.users.exportData(id);
        default:
          return data.users.eraseData(id);
      }
    },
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
/** Reject a host application. Accepts `id` or `{ id, reason }`. */
export function useRejectHost() {
  const invalidate = useInvalidator();
  return useMutation({
    mutationFn: (arg: ID | { id: ID; reason: string }) =>
      typeof arg === "string"
        ? data.hosts.reject(arg, "Did not meet verification requirements")
        : data.hosts.reject(arg.id, arg.reason),
    onSuccess: () => invalidate(queryKeys.hosts.all),
  });
}
export function useRequestHostInfo() {
  const invalidate = useInvalidator();
  return useMutation({
    mutationFn: ({ id, message }: { id: ID; message: string }) =>
      data.hosts.requestInfo(id, message),
    onSuccess: () => invalidate(queryKeys.hosts.all),
  });
}
export function useHostDetail(id: ID | null) {
  return useQuery({
    queryKey: queryKeys.hosts.detail(id ?? ""),
    queryFn: () => data.hosts.get(id!),
    enabled: !!id,
  });
}
export function useSetHostStatus() {
  const invalidate = useInvalidator();
  return useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: ID;
      status: "Verified" | "Suspended";
    }) => data.hosts.setStatus(id, status),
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
export function useSuspendedListings() {
  return useQuery({
    queryKey: queryKeys.listings.suspended(),
    queryFn: () => data.listings.listSuspended(),
  });
}
export function useRejectedListings() {
  return useQuery({
    queryKey: queryKeys.listings.rejected(),
    queryFn: () => data.listings.listRejected(),
  });
}
export function useListingAction(
  action:
    | "approve"
    | "hide"
    | "remove"
    | "reinstate"
    | "dismissReport"
    | "removeReported",
) {
  const invalidate = useInvalidator();
  return useMutation({
    mutationFn: (id: ID) => data.listings[action](id),
    onSuccess: () => invalidate(queryKeys.listings.all),
  });
}
/** Reject (pending) or suspend (published) a listing with a reason. */
export function useModerateListing(action: "reject" | "suspend") {
  const invalidate = useInvalidator();
  return useMutation({
    mutationFn: ({ id, reason }: { id: ID; reason: string }) =>
      data.listings[action](id, reason),
    onSuccess: () => invalidate(queryKeys.listings.all),
  });
}
export function useUpdateListing() {
  const invalidate = useInvalidator();
  return useMutation({
    mutationFn: ({ id, input }: { id: ID; input: UpdateListingInput }) =>
      data.listings.update(id, input),
    onSuccess: () => invalidate(queryKeys.listings.all),
  });
}
export function useSetListingFeatured() {
  const invalidate = useInvalidator();
  return useMutation({
    mutationFn: ({ id, featured }: { id: ID; featured: boolean }) =>
      data.listings.setFeatured(id, featured),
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
export function useBookingDetail(ref: string | null) {
  return useQuery({
    queryKey: queryKeys.bookings.detail(ref ?? ""),
    queryFn: () => data.bookings.get(ref!),
    enabled: !!ref,
  });
}
export function useBookingAction() {
  const invalidate = useInvalidator();
  return useMutation({
    mutationFn: ({
      ref,
      action,
      status,
      refund,
      outcome,
    }: {
      ref: string;
      action:
        | "refund"
        | "cancel"
        | "cancelAndRefund"
        | "setStatus"
        | "markDisputed"
        | "resolveDispute";
      status?: BookingStatus;
      /** Partial refund amount/reason for refund & cancelAndRefund. */
      refund?: RefundInput;
      outcome?: "Refund driver" | "Pay host";
    }) => {
      switch (action) {
        case "setStatus":
          return data.bookings.setStatus(ref, status ?? "Confirmed");
        case "refund":
          return data.bookings.refund(ref, refund);
        case "cancelAndRefund":
          return data.bookings.cancelAndRefund(ref, refund);
        case "resolveDispute":
          return data.bookings.resolveDispute(ref, outcome ?? "Refund driver");
        case "markDisputed":
          return data.bookings.markDisputed(ref);
        default:
          return data.bookings.cancel(ref);
      }
    },
    onSuccess: () => invalidate(queryKeys.bookings.all),
  });
}
export function useAddBookingNote() {
  const invalidate = useInvalidator();
  return useMutation({
    mutationFn: ({ ref, text }: { ref: string; text: string }) =>
      data.bookings.addNote(ref, text),
    onSuccess: () => invalidate(queryKeys.bookings.all),
  });
}

// --- Payments --------------------------------------------------------------
export function useTransactions(filter?: TransactionFilter) {
  return useQuery({
    queryKey: queryKeys.payments.transactions(filter),
    queryFn: () => data.payments.listTransactions(filter),
  });
}
export function useReconciliation() {
  return useQuery({
    queryKey: queryKeys.payments.reconciliation(),
    queryFn: () => data.payments.reconciliation(),
  });
}
export function useRefundTransaction() {
  const invalidate = useInvalidator();
  return useMutation({
    mutationFn: ({ id, input }: { id: ID; input: RefundInput }) =>
      data.payments.refund(id, input),
    onSuccess: () => invalidate(queryKeys.payments.all),
  });
}
export function useResolveMismatch() {
  const invalidate = useInvalidator();
  return useMutation({
    mutationFn: (id: ID) => data.payments.resolveMismatch(id),
    onSuccess: () => invalidate(queryKeys.payments.all),
  });
}
export function useProcessPayouts() {
  const invalidate = useInvalidator();
  return useMutation({
    mutationFn: () => data.payments.processPayouts(),
    onSuccess: () => invalidate(queryKeys.payments.all),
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
/** Remove a review. Accepts `id` or `{ id, notify, reason }`. */
export function useRemoveReview() {
  const invalidate = useInvalidator();
  return useMutation({
    mutationFn: (arg: ID | { id: ID; notify?: boolean; reason?: string }) =>
      typeof arg === "string"
        ? data.reviews.remove(arg)
        : data.reviews.remove(arg.id, {
            notify: arg.notify,
            reason: arg.reason,
          }),
    onSuccess: () => invalidate(queryKeys.reviews.all),
  });
}
export function useApproveReview() {
  const invalidate = useInvalidator();
  return useMutation({
    mutationFn: (id: ID) => data.reviews.approve(id),
    onSuccess: () => invalidate(queryKeys.reviews.all),
  });
}
export function useBanReviewer() {
  const invalidate = useInvalidator();
  return useMutation({
    mutationFn: (id: ID) => data.reviews.banReviewer(id),
    onSuccess: () => {
      void invalidate(queryKeys.users.all);
      return invalidate(queryKeys.reviews.all);
    },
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
export function useAudit(params?: ListParams<AuditFilter>) {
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

export function useSavedReports() {
  return useQuery({
    queryKey: queryKeys.reports.saved(),
    queryFn: () => data.reports.saved(),
  });
}
export function useSavedReport(id: SavedReportId | null, range: ReportRange) {
  return useQuery({
    queryKey: queryKeys.reports.savedOne(id ?? "revenue-by-region", range),
    queryFn: () => data.reports.getSaved(id!, range),
    enabled: !!id,
  });
}
export function useScheduleReport() {
  const invalidate = useInvalidator();
  return useMutation({
    mutationFn: ({
      id,
      schedule,
    }: {
      id: SavedReportId;
      schedule: ReportSchedule | null;
    }) => data.reports.schedule(id, schedule),
    onSuccess: () => invalidate(queryKeys.reports.all),
  });
}

// --- Marketing -------------------------------------------------------------
export function useCampaigns() {
  return useQuery({
    queryKey: queryKeys.marketing.campaigns(),
    queryFn: () => data.marketing.listCampaigns(),
  });
}
export function useCreateCampaign() {
  const invalidate = useInvalidator();
  return useMutation({
    mutationFn: (input: PushCampaignInput) =>
      data.marketing.createCampaign(input),
    onSuccess: () => invalidate(queryKeys.marketing.all),
  });
}
export function useDeleteCampaign() {
  const invalidate = useInvalidator();
  return useMutation({
    mutationFn: (id: ID) => data.marketing.deleteCampaign(id),
    onSuccess: () => invalidate(queryKeys.marketing.all),
  });
}
export function useEmailTemplates() {
  return useQuery({
    queryKey: queryKeys.marketing.emailTemplates(),
    queryFn: () => data.marketing.listEmailTemplates(),
  });
}
export function useBanners() {
  return useQuery({
    queryKey: queryKeys.marketing.banners(),
    queryFn: () => data.marketing.listBanners(),
  });
}
export function useSaveBanner() {
  const invalidate = useInvalidator();
  return useMutation({
    mutationFn: ({ id, input }: { id: ID | null; input: BannerInput }) =>
      data.marketing.saveBanner(id, input),
    onSuccess: () => invalidate(queryKeys.marketing.all),
  });
}
export function useBannerAction(action: "toggleBanner" | "deleteBanner") {
  const invalidate = useInvalidator();
  return useMutation({
    mutationFn: (id: ID) => data.marketing[action](id),
    onSuccess: () => invalidate(queryKeys.marketing.all),
  });
}

// --- Content ---------------------------------------------------------------
export function useContentPages() {
  return useQuery({
    queryKey: queryKeys.content.all,
    queryFn: () => data.content.list(),
  });
}
export function useCreateContent() {
  const invalidate = useInvalidator();
  return useMutation({
    mutationFn: (input: { title: string; kind: ContentKind }) =>
      data.content.create(input),
    onSuccess: () => invalidate(queryKeys.content.all),
  });
}
export function useSaveContent() {
  const invalidate = useInvalidator();
  return useMutation({
    mutationFn: ({ id, input }: { id: ID; input: SaveContentInput }) =>
      data.content.save(id, input),
    onSuccess: () => invalidate(queryKeys.content.all),
  });
}
export function useRestoreRevision() {
  const invalidate = useInvalidator();
  return useMutation({
    mutationFn: ({ id, revisionId }: { id: ID; revisionId: ID }) =>
      data.content.restore(id, revisionId),
    onSuccess: () => invalidate(queryKeys.content.all),
  });
}

// --- Platform settings -----------------------------------------------------
export function usePlatformSettings() {
  return useQuery({
    queryKey: queryKeys.platform.all,
    queryFn: () => data.platform.get(),
  });
}
export function useUpdatePlatformSettings() {
  const invalidate = useInvalidator();
  return useMutation({
    mutationFn: (input: UpdatePlatformSettingsInput) =>
      data.platform.update(input),
    onSuccess: () => invalidate(queryKeys.platform.all),
  });
}
