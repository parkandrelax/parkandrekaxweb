# Data layer — swappable repository contract

This is the most important non-UI contract in the app. The UI depends **only**
on repository _interfaces_ (through TanStack Query hooks). Switching from mock
data to a real backend is a one-file-per-resource change with **zero** changes
in `components/` or `app/`.

## Layout

```
lib/data/
  types.ts            # domain DTOs — single source of truth
  errors.ts           # NotImplementedError, NotFoundError
  repositories/
    types.ts          # generic CrudRepository<T, Create, Update, Filter>
    index.ts          # one interface per resource + the DataLayer bundle
  mock/               # in-memory implementation (seed data + simulated latency)
    seed.ts           # deterministic seed rows
    utils.ts          # search/filter/sort/paginate + latency helpers
    collection.ts     # generic in-memory CRUD backing store
    index.ts          # wires each resource -> mockDataLayer
  api/                # real HTTP implementation (STUBBED)
    client.ts         # base URL + request() (throws NotImplemented today)
    index.ts          # conforms to DataLayer; bodies route through request()
  index.ts            # factory: mock | api, chosen by env flag. Default: mock.
```

## The contract

Every resource implements `CrudRepository<T, CreateInput, UpdateInput, Filter>`:

- `list(params?) => Paginated<T>` — search, structured filter, sort, pagination
- `get(id) => T | null`
- `create(input) => T`
- `update(id, input) => T`
- `remove(id) => void`

Read-only aggregates (the dashboard) get a purpose-built interface instead of
CRUD. All of these are bundled into a single `DataLayer` object.

Both `mockDataLayer` and `apiDataLayer` satisfy `DataLayer`, so they are
interchangeable and both type-checked at build time.

## Selecting an implementation

One env flag, resolved in `lib/data/index.ts`:

```bash
NEXT_PUBLIC_DATA_SOURCE=mock   # default — in-memory data
NEXT_PUBLIC_DATA_SOURCE=api    # real HTTP (throws NotImplemented until wired)
```

Consumers do:

```ts
import { data } from "@/lib/data";
const page = await data.bookings.list({ page: 1, search: "PR-100" });
```

## Going live (per resource)

1. Implement the method bodies in `lib/data/api/` (replace the `request()`
   throw in `client.ts` with a real `fetch`, map responses to the DTOs in
   `types.ts`).
2. Set `NEXT_PUBLIC_DATA_SOURCE=api`.
3. Nothing else changes — components consume the interface via Query hooks.

If a real response shape differs from a DTO, change it in `types.ts` once; the
compiler then points at every mock/api spot that needs reconciling.
