"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import { data } from "@/lib/data";
import { endSession, startSession } from "@/lib/auth/session";

/**
 * Step 2 of admin sign-in: TOTP challenge. Every session entering the admin
 * portal must be MFA-verified (IMPLEMENTATION_PLAN "Security for the admin
 * area"); the middleware keeps `/(portal)` closed until this succeeds.
 */
export default function MfaPage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      const session = await data.auth.verifyMfa(code);
      startSession(session);
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed");
      setPending(false);
    }
  }

  return (
    <div className="flex min-h-[100dvh] flex-col bg-bg">
      <div className="flex items-center justify-between p-5">
        <div className="flex items-center gap-[11px]">
          <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-navy text-[12px] font-black text-white">
            P&amp;R
          </div>
          <div className="text-[14px] font-extrabold text-ink">
            Park &amp; Relax
          </div>
        </div>
        <ThemeToggle />
      </div>

      <div className="flex flex-1 items-center justify-center px-5 pb-16">
        <div className="w-full max-w-[400px]">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-badge-blue-bg">
              <Icon name="lock" size={22} className="text-blue" />
            </div>
            <div className="text-2xl font-extrabold tracking-[-.5px] text-ink">
              Two-factor authentication
            </div>
            <div className="mt-1.5 text-[13.5px] text-sub">
              Enter the 6-digit code from your authenticator app
            </div>
          </div>

          <form
            onSubmit={onSubmit}
            className="rounded-2xl border border-line bg-card p-6 shadow-soft"
          >
            <label
              htmlFor="mfa-code"
              className="mb-1.5 block text-[12px] font-semibold text-sub"
            >
              Authentication code
            </label>
            <input
              id="mfa-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              placeholder="123456"
              className="mb-4 w-full rounded-lg border border-line bg-bg px-[13px] py-[11px] text-center text-[22px] font-extrabold tracking-[8px] text-ink outline-none placeholder:text-faint focus:border-blue"
            />

            {error ? (
              <div
                role="alert"
                className="mb-4 rounded-lg bg-badge-red-bg px-3 py-2.5 text-[12.5px] font-semibold text-badge-red-fg"
              >
                {error}
              </div>
            ) : null}

            <Button
              label={pending ? "Verifying…" : "Verify"}
              kind="primary"
              type="submit"
              disabled={pending || code.length !== 6}
              className="w-full"
            />
          </form>

          <button
            type="button"
            onClick={() => {
              endSession();
              router.replace("/login");
            }}
            className="mt-4 w-full text-center text-[12.5px] font-semibold text-blue"
          >
            Use a different account
          </button>
        </div>
      </div>
    </div>
  );
}
