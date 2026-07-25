import { NotImplementedError } from "@/lib/data/errors";

/**
 * Placeholder HTTP client for the real API implementation.
 *
 * The base URL and auth wiring live here so that implementing a resource later
 * is "fill in the fetch calls" — nothing structural changes. Today every call
 * routes through `request`, which throws the intended NotImplemented boundary.
 */
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "https://api.example.com";

export async function request<T>(
  method: string,
  path: string,
  _init?: { body?: unknown; query?: unknown },
): Promise<T> {
  // When wiring the real backend, replace the throw with:
  //   const res = await fetch(`${API_BASE_URL}${path}`, { method, ... });
  //   if (!res.ok) throw new ApiError(res.status, await res.text());
  //   return (await res.json()) as T;
  throw new NotImplementedError(`${method} ${path}`);
}
