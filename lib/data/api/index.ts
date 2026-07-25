import type { CrudRepository } from "@/lib/data/repositories/types";
import type { DataLayer } from "@/lib/data/repositories";
import type { ID, ListParams, Paginated } from "@/lib/data/types";
import { request } from "./client";

/**
 * Real HTTP implementation — STUBBED.
 *
 * The interface is complete and type-checked against `DataLayer` today; the
 * method bodies route through `request()`, which throws `NotImplementedError`.
 * Wiring the real backend means filling in these fetch calls and flipping
 * `NEXT_PUBLIC_DATA_SOURCE=api`. Nothing in `components/` or `app/` changes.
 */
function crud<T, C, U, F>(resource: string): CrudRepository<T, C, U, F> {
  return {
    list: (params?: ListParams<F>) =>
      request<Paginated<T>>("GET", `/${resource}`, { query: params }),
    get: (id: ID) => request<T | null>("GET", `/${resource}/${id}`),
    create: (input: C) => request<T>("POST", `/${resource}`, { body: input }),
    update: (id: ID, input: U) =>
      request<T>("PATCH", `/${resource}/${id}`, { body: input }),
    remove: (id: ID) => request<void>("DELETE", `/${resource}/${id}`),
  };
}

export const apiDataLayer: DataLayer = {
  customers: crud("customers"),
  locations: crud("locations"),
  spots: crud("spots"),
  bookings: crud("bookings"),
  payments: crud("payments"),
  staff: crud("staff"),
  dashboard: {
    getMetrics: (query) => request("GET", "/dashboard/metrics", { query }),
  },
};
