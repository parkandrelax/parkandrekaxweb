import { NotFoundError } from "@/lib/data/errors";
import type { CrudRepository } from "@/lib/data/repositories/types";
import type { ID, ListParams, Paginated } from "@/lib/data/types";
import { delay, nextId, nowIso, runQuery, type QueryConfig } from "./utils";

interface Timestamped {
  id: ID;
  createdAt: string;
  updatedAt: string;
}

/**
 * Generic in-memory CRUD backing store used by every mock repository. Holds a
 * mutable clone of seed rows and returns the exact `Paginated<T>` / entity
 * shapes the real API will, with simulated latency on every call.
 */
export class MockCollection<
  T extends Timestamped,
  CreateInput,
  UpdateInput,
  TFilter,
> implements CrudRepository<T, CreateInput, UpdateInput, TFilter> {
  private rows: T[];

  constructor(
    seed: readonly T[],
    private readonly resource: string,
    private readonly idPrefix: string,
    private readonly config: QueryConfig<T, TFilter>,
    private readonly build: (input: CreateInput, id: ID, now: string) => T,
    private readonly apply: (existing: T, input: UpdateInput, now: string) => T,
  ) {
    this.rows = seed.map((r) => ({ ...r }));
  }

  async list(params?: ListParams<TFilter>): Promise<Paginated<T>> {
    await delay();
    return runQuery(this.rows, params, this.config);
  }

  async get(id: ID): Promise<T | null> {
    await delay();
    return this.rows.find((r) => r.id === id) ?? null;
  }

  async create(input: CreateInput): Promise<T> {
    await delay();
    const now = nowIso();
    const row = this.build(input, nextId(this.idPrefix), now);
    this.rows = [row, ...this.rows];
    return row;
  }

  async update(id: ID, input: UpdateInput): Promise<T> {
    await delay();
    const idx = this.rows.findIndex((r) => r.id === id);
    if (idx < 0) throw new NotFoundError(this.resource, id);
    const updated = this.apply(this.rows[idx]!, input, nowIso());
    this.rows[idx] = updated;
    return updated;
  }

  async remove(id: ID): Promise<void> {
    await delay();
    const before = this.rows.length;
    this.rows = this.rows.filter((r) => r.id !== id);
    if (this.rows.length === before) throw new NotFoundError(this.resource, id);
  }
}
