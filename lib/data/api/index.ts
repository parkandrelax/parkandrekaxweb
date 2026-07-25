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
    getMetrics: () => request("GET", "/dashboard/metrics"),
  },
  users: {
    list: (params) => request("GET", "/users", { query: params }),
    setStatus: (id, status) =>
      request("PATCH", `/users/${id}/status`, { body: { status } }),
  },
  hosts: {
    listQueue: () => request("GET", "/hosts/queue"),
    listVerified: () => request("GET", "/hosts/verified"),
    approve: (id) => request("POST", `/hosts/${id}/approve`),
    reject: (id) => request("POST", `/hosts/${id}/reject`),
  },
  listings: {
    listPending: () => request("GET", "/listings/pending"),
    listPublished: () => request("GET", "/listings/published"),
    listReported: () => request("GET", "/listings/reported"),
    approve: (id) => request("POST", `/listings/${id}/approve`),
    hide: (id) => request("POST", `/listings/${id}/hide`),
    remove: (id) => request("DELETE", `/listings/${id}`),
  },
  bookings: {
    list: (params) => request("GET", "/bookings", { query: params }),
    refund: (ref) => request("POST", `/bookings/${ref}/refund`),
    cancel: (ref) => request("POST", `/bookings/${ref}/cancel`),
    setStatus: (ref, status) =>
      request("PATCH", `/bookings/${ref}/status`, { body: { status } }),
  },
  payments: {
    listTransactions: () => request("GET", "/payments/transactions"),
    listPayouts: () => request("GET", "/payments/payouts"),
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
    remove: (id) => request("DELETE", `/reviews/${id}`),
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
  },
};
