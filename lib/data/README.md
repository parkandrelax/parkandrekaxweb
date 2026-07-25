# Data layer — swappable repository contract

The UI depends **only** on repository _interfaces_ (through TanStack Query hooks
in `lib/query/hooks.ts`). Switching from mock data to a real backend is a
per-resource change with **zero** changes in `components/` or `app/`.

## Layout

```
lib/data/
  types.ts            # domain DTOs — mirror the design references exactly
  errors.ts           # NotImplementedError, NotFoundError
  repositories/
    index.ts          # one interface per resource + the DataLayer bundle
  mock/
    seed.ts           # data transcribed from the design (pixel-faithful)
    utils.ts          # search/filter/sort/paginate + latency helpers
    index.ts          # mockDataLayer — in-memory, simulated latency
  api/
    client.ts         # base URL + request() (throws NotImplemented today)
    index.ts          # apiDataLayer — same shape, routes through request()
  index.ts            # factory: mock | api by env flag. Default: mock.
```

## Resources (inferred from the design)

`dashboard`, `users`, `hosts`, `listings`, `bookings`, `payments`, `promos`,
`reviews`, `team`, `notifications`, `audit`, `reports` — bundled into
`DataLayer`. Each repository exposes exactly the operations the UI performs
(from the reference's action handlers), e.g. `users.setStatus`,
`hosts.approve`, `bookings.refund`, `promos.toggle`, `team.setRole` — not a
forced generic CRUD.

Both `mockDataLayer` and `apiDataLayer` satisfy `DataLayer`, so they are
interchangeable and both type-checked at build time.

## Selecting an implementation

One env flag, resolved in `lib/data/index.ts`:

```bash
NEXT_PUBLIC_DATA_SOURCE=mock   # default — in-memory data
NEXT_PUBLIC_DATA_SOURCE=api    # real HTTP (throws NotImplemented until wired)
```

Consumers use hooks:

```ts
import { useBookings } from "@/lib/query/hooks";
const { data, isPending, isError } = useBookings({ search: "PR-4827" });
```

## Going live (per resource)

1. Implement the method bodies in `lib/data/api/` (replace the `request()` throw
   in `client.ts` with a real `fetch`; map responses to the DTOs in `types.ts`).
2. Set `NEXT_PUBLIC_DATA_SOURCE=api`.
3. Nothing else changes — components consume the interface via Query hooks.

Currency is kept as the design's display strings (e.g. `"£412"`); the api impl
is the place to map structured money → those strings if the backend differs.
