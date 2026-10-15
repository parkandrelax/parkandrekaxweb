import type { DataLayer } from "@/lib/data/repositories";
import { request } from "./client";

/**
 * Real HTTP implementation — STUBBED. The shape is fully type-checked against
 * `DataLayer`; every method routes through `request()`, which throws
 * `NotImplementedError`. Wiring the backend = fill in these fetch calls and set
 * NEXT_PUBLIC_DATA_SOURCE=api. Nothing in components/ or app/ changes.
 */
export const apiDataLayer: DataLayer = {
  dashboard: {
    getMetrics: () => request("GET", "/admin/overview"),
    attention: () => request("GET", "/admin/overview/attention"),
  },
  users: {
    list: (params) => request("GET", "/users", { query: params }),
    setStatus: (id, status) =>
      request("PATCH", `/users/${id}/status`, { body: { status } }),
    get: (id) => request("GET", `/admin/users/${id}`),
    setVerified: (id, verified) =>
      request("PATCH", `/admin/users/${id}/verified`, { body: { verified } }),
    forcePasswordReset: (id) =>
      request("POST", `/admin/users/${id}/force-password-reset`),
    addNote: (id, text) =>
      request("POST", `/admin/users/${id}/notes`, { body: { text } }),
    exportData: (id) => request("POST", `/admin/users/${id}/gdpr-export`),
    eraseData: (id) => request("POST", `/admin/users/${id}/gdpr-delete`),
  },
  hosts: {
    listQueue: () => request("GET", "/hosts/queue"),
    listVerified: () => request("GET", "/hosts/verified"),
    approve: (id) => request("POST", `/hosts/${id}/approve`),
    reject: (id, reason) =>
      request("POST", `/hosts/${id}/reject`, { body: { reason } }),
    requestInfo: (id, message) =>
      request("POST", `/admin/hosts/${id}/request-info`, { body: { message } }),
    get: (id) => request("GET", `/admin/hosts/${id}`),
    setStatus: (id, status) =>
      request("PATCH", `/admin/hosts/${id}/status`, { body: { status } }),
  },
  listings: {
    listPending: () => request("GET", "/listings/pending"),
    listPublished: () => request("GET", "/listings/published"),
    listReported: () => request("GET", "/listings/reported"),
    approve: (id) => request("POST", `/listings/${id}/approve`),
    hide: (id) => request("POST", `/listings/${id}/hide`),
    remove: (id) => request("DELETE", `/listings/${id}`),
    listSuspended: () =>
      request("GET", "/admin/spaces", { query: { status: "suspended" } }),
    listRejected: () =>
      request("GET", "/admin/spaces", { query: { status: "rejected" } }),
    reject: (id, reason) =>
      request("POST", `/admin/spaces/${id}/reject`, { body: { reason } }),
    suspend: (id, reason) =>
      request("POST", `/admin/spaces/${id}/suspend`, { body: { reason } }),
    reinstate: (id) => request("POST", `/admin/spaces/${id}/reinstate`),
    update: (id, input) =>
      request("PATCH", `/admin/spaces/${id}`, { body: input }),
    setFeatured: (id, featured) =>
      request("PATCH", `/admin/spaces/${id}/featured`, { body: { featured } }),
    dismissReport: (id) =>
      request("POST", `/admin/spaces/reports/${id}/dismiss`),
    removeReported: (id) =>
      request("POST", `/admin/spaces/reports/${id}/remove`),
  },
  bookings: {
    list: (params) => request("GET", "/bookings", { query: params }),
    get: (ref) => request("GET", `/admin/bookings/${ref}`),
    refund: (ref, input) =>
      request("POST", `/bookings/${ref}/refund`, { body: input }),
    cancel: (ref) => request("POST", `/bookings/${ref}/cancel`),
    cancelAndRefund: (ref, input) =>
      request("POST", `/admin/bookings/${ref}/cancel-refund`, { body: input }),
    markDisputed: (ref) => request("POST", `/admin/bookings/${ref}/dispute`),
    resolveDispute: (ref, outcome) =>
      request("POST", `/admin/bookings/${ref}/dispute/resolve`, {
        body: { outcome },
      }),
    addNote: (ref, text) =>
      request("POST", `/admin/bookings/${ref}/notes`, { body: { text } }),
    setStatus: (ref, status) =>
      request("PATCH", `/bookings/${ref}/status`, { body: { status } }),
  },
  payments: {
    listTransactions: (filter) =>
      request("GET", "/admin/payments", { query: filter }),
    listPayouts: () => request("GET", "/payments/payouts"),
    refund: (txnId, input) =>
      request("POST", `/admin/payments/${txnId}/refund`, { body: input }),
    reconciliation: () => request("GET", "/admin/payments/reconciliation"),
    resolveMismatch: (id) =>
      request("POST", `/admin/payments/reconciliation/${id}/resolve`),
    processPayouts: () => request("POST", "/admin/payouts/batch"),
  },
  promos: {
    list: (params) => request("GET", "/promos", { query: params }),
    toggle: (code) => request("POST", `/promos/${code}/toggle`),
    create: (input) => request("POST", "/promos", { body: input }),
    update: (originalCode, input) =>
      request("PATCH", `/promos/${originalCode}`, { body: input }),
  },
  reviews: {
    list: () => request("GET", "/reviews"),
    remove: (id, opts) => request("DELETE", `/reviews/${id}`, { body: opts }),
    approve: (id) => request("POST", `/admin/reviews/${id}/approve`),
    banReviewer: (id) => request("POST", `/admin/reviews/${id}/ban-reviewer`),
  },
  team: {
    list: (params) => request("GET", "/team", { query: params }),
    invite: (input) => request("POST", "/team/invite", { body: input }),
    setRole: (id, role) =>
      request("PATCH", `/team/${id}/role`, { body: { role } }),
    remove: (id) => request("DELETE", `/team/${id}`),
    capabilities: () => request("GET", "/team/capabilities"),
  },
  notifications: {
    list: () => request("GET", "/notifications"),
  },
  audit: {
    list: (params) => request("GET", "/audit", { query: params }),
  },
  reports: {
    get: (range) => request("GET", "/reports", { query: { range } }),
    saved: () => request("GET", "/admin/reports"),
    getSaved: (id, range) =>
      request("GET", `/admin/reports/${id}`, { query: { range } }),
    schedule: (id, schedule) =>
      request("PUT", `/admin/reports/${id}/schedule`, { body: schedule }),
  },
  marketing: {
    listCampaigns: () => request("GET", "/admin/marketing/push"),
    createCampaign: (input) =>
      request("POST", "/admin/marketing/push", { body: input }),
    deleteCampaign: (id) => request("DELETE", `/admin/marketing/push/${id}`),
    listEmailTemplates: () =>
      request("GET", "/admin/marketing/email-templates"),
    listBanners: () => request("GET", "/admin/marketing/banners"),
    saveBanner: (id, input) =>
      id
        ? request("PATCH", `/admin/marketing/banners/${id}`, { body: input })
        : request("POST", "/admin/marketing/banners", { body: input }),
    toggleBanner: (id) =>
      request("POST", `/admin/marketing/banners/${id}/toggle`),
    deleteBanner: (id) => request("DELETE", `/admin/marketing/banners/${id}`),
  },
  content: {
    list: () => request("GET", "/admin/content"),
    get: (id) => request("GET", `/admin/content/${id}`),
    create: (input) => request("POST", "/admin/content", { body: input }),
    save: (id, input) =>
      request("PUT", `/admin/content/${id}`, { body: input }),
    restore: (id, revisionId) =>
      request("POST", `/admin/content/${id}/revisions/${revisionId}/restore`),
  },
  platform: {
    get: () => request("GET", "/admin/settings"),
    update: (input) => request("PATCH", "/admin/settings", { body: input }),
  },
  auth: {
    signIn: (email, password) =>
      request("POST", "/auth/login", { body: { email, password } }),
    verifyMfa: (code) =>
      request("POST", "/auth/mfa/verify", { body: { code } }),
    signOut: () => request("POST", "/auth/logout"),
  },
};
