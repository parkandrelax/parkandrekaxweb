import type { ID, ListParams, Paginated } from "@/lib/data/types";

/**
 * Generic CRUD contract shared by every resource repository.
 *
 * Concrete repositories extend this and narrow the generics + add any
 * resource-specific query methods the UI needs. Components depend ONLY on these
 * interfaces (via Query hooks) — never on a concrete mock or api class — so the
 * mock->api swap is a one-file change with zero UI churn.
 */
export interface CrudRepository<
  T,
  CreateInput,
  UpdateInput,
  TFilter = Record<string, unknown>,
> {
  list(params?: ListParams<TFilter>): Promise<Paginated<T>>;
  get(id: ID): Promise<T | null>;
  create(input: CreateInput): Promise<T>;
  update(id: ID, input: UpdateInput): Promise<T>;
  remove(id: ID): Promise<void>;
}
