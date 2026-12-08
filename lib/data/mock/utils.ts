import type { ID, ListParams, Paginated } from "@/lib/data/types";

/** Simulated network latency so loading states are exercised in dev. */
export function delay(ms = 350): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

let idCounter = 0;
/** Deterministic-enough unique id for freshly created mock rows. */
export function nextId(prefix: string): ID {
  idCounter += 1;
  return `${prefix}_${Date.now().toString(36)}${idCounter.toString(36)}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}

/** How a resource exposes itself to the generic list pipeline. */
export interface QueryConfig<T, TFilter> {
  /** Return true if `item` matches the free-text `term` (already lowercased). */
  search?: (item: T, term: string) => boolean;
  /** Return true if `item` passes the structured filter. */
  filter?: (item: T, filter: TFilter) => boolean;
  /** Comparators keyed by sortable field name. */
  sort?: Record<string, (a: T, b: T) => number>;
  /** Fallback ordering when no sort is requested. */
  defaultSort?: (a: T, b: T) => number;
}

const DEFAULT_PAGE_SIZE = 10;

/**
 * Applies search -> filter -> sort -> paginate over an in-memory array and
 * returns the same `Paginated<T>` envelope the real API is expected to return.
 */
export function runQuery<T, TFilter>(
  source: readonly T[],
  params: ListParams<TFilter> | undefined,
  config: QueryConfig<T, TFilter>,
): Paginated<T> {
  // 0-based, matching `Pager` and every screen's page state.
  const page = Math.max(0, params?.page ?? 0);
  const pageSize = Math.max(1, params?.pageSize ?? DEFAULT_PAGE_SIZE);

  let rows = [...source];

  const term = params?.search?.trim().toLowerCase();
  if (term && config.search) {
    rows = rows.filter((item) => config.search!(item, term));
  }

  if (params?.filter && config.filter) {
    rows = rows.filter((item) =>
      config.filter!(item, params.filter as TFilter),
    );
  }

  const sort = params?.sort;
  if (sort && config.sort?.[sort.field]) {
    const cmp = config.sort[sort.field];
    rows.sort(cmp);
    if (sort.direction === "desc") rows.reverse();
  } else if (config.defaultSort) {
    rows.sort(config.defaultSort);
  }

  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = page * pageSize;
  const items = rows.slice(start, start + pageSize);

  return { items, page, pageSize, total, totalPages };
}

/** String comparator that is stable and case-insensitive. */
export function byString<T>(get: (item: T) => string) {
  return (a: T, b: T) => get(a).localeCompare(get(b));
}

/** Numeric comparator. */
export function byNumber<T>(get: (item: T) => number) {
  return (a: T, b: T) => get(a) - get(b);
}

/** Date comparator over ISO strings. */
export function byDate<T>(get: (item: T) => string) {
  return (a: T, b: T) => Date.parse(get(a)) - Date.parse(get(b));
}
