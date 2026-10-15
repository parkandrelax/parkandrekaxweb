import type { AdminSession, StaffRole } from "@/lib/data/types";

/**
 * Client session for the admin portal. The cookie is what `middleware.ts`
 * reads to gate `/(portal)` routes; the profile is kept in localStorage for the
 * shell. With the real backend the cookie becomes the httpOnly JWT set by the
 * API and only `mfa` (the MFA-verified claim) matters to the middleware.
 */
export const SESSION_COOKIE = "pr_admin_session";
const PROFILE_KEY = "pr_admin_profile";

/** Cookie values: "pending" (password ok, MFA outstanding) or "mfa". */
export type SessionStage = "pending" | "mfa";

function setCookie(value: string | null) {
  document.cookie = value
    ? `${SESSION_COOKIE}=${value}; path=/; SameSite=Strict; max-age=${60 * 60 * 8}`
    : `${SESSION_COOKIE}=; path=/; SameSite=Strict; max-age=0`;
}

export function markPasswordVerified() {
  setCookie("pending");
}

export function startSession(session: AdminSession) {
  setCookie("mfa");
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(session));
  } catch {
    /* storage unavailable — shell falls back to defaults */
  }
}

export function endSession() {
  setCookie(null);
  try {
    localStorage.removeItem(PROFILE_KEY);
  } catch {
    /* ignore */
  }
}

const FALLBACK: AdminSession = {
  name: "S. Admin",
  email: "admin@parkandrelax.com",
  role: "Super Admin",
  mfaVerified: true,
};

export function readSession(): AdminSession {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    return raw ? (JSON.parse(raw) as AdminSession) : FALLBACK;
  } catch {
    return FALLBACK;
  }
}

/**
 * Least-privilege route access per staff role (mirrors the capability matrix
 * on Team & roles). Routes not listed are open to every role.
 */
export const ROUTE_ROLES: Record<string, StaffRole[]> = {
  "/payments": ["Super Admin", "Finance", "Read-Only Auditor"],
  "/promo-codes": ["Super Admin", "Marketing", "Finance"],
  "/marketing": ["Super Admin", "Marketing"],
  "/content": ["Super Admin", "Marketing", "Customer Support"],
  "/audit-log": ["Super Admin", "Read-Only Auditor"],
  "/team": ["Super Admin"],
  "/platform": ["Super Admin"],
};

export function canAccess(role: StaffRole, href: string): boolean {
  const allowed = ROUTE_ROLES[href];
  return !allowed || allowed.includes(role);
}
