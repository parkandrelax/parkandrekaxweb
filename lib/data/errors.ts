/**
 * Error types shared across data-layer implementations.
 *
 * `NotImplementedError` is the *intended* failure boundary for the `api/`
 * implementation today: the contract is fully type-checked, but calling a real
 * endpoint that hasn't been wired yet throws here — never in the UI.
 */

export class NotImplementedError extends Error {
  constructor(what: string) {
    super(`NotImplemented: ${what} — wire up the real API in lib/data/api.`);
    this.name = "NotImplementedError";
  }
}

export class NotFoundError extends Error {
  constructor(resource: string, id: string) {
    super(`${resource} not found: ${id}`);
    this.name = "NotFoundError";
  }
}
