"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import { data } from "@/lib/data";
import { markPasswordVerified } from "@/lib/auth/session";

/**
 * Step 1 of admin sign-in (email + password). Admin routes always require a
 * second, MFA step (WEB_SPEC §4.1) — success here routes to `/mfa`.
 */
export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@parkandrelax.com");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      await data.auth.signIn(email, password);
      markPasswordVerified();
      router.push("/mfa");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed");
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
            <div className="text-2xl font-extrabold tracking-[-.5px] text-ink">
              Sign in to Admin Portal
            </div>
            <div className="mt-1.5 text-[13.5px] text-sub">
              Manage the Park &amp; Relax platform
            </div>
          </div>

          <form
            onSubmit={onSubmit}
            className="rounded-2xl border border-line bg-card p-6 shadow-soft"
          >
            <label className="mb-1.5 block text-[12px] font-semibold text-sub">
              Work email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="mb-4 w-full rounded-lg border border-line bg-bg px-[13px] py-[11px] text-[14px] font-semibold text-ink outline-none focus:border-blue"
            />

            <label className="mb-1.5 block text-[12px] font-semibold text-sub">
              Password
            </label>
            <div className="mb-4 flex items-center rounded-lg border border-line bg-bg pr-2 focus-within:border-blue">
              <input
                type={show ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full bg-transparent px-[13px] py-[11px] text-[14px] font-semibold text-ink outline-none placeholder:text-faint"
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                aria-label={show ? "Hide password" : "Show password"}
                className="flex h-8 w-8 items-center justify-center text-faint"
              >
                <Icon name="eye" size={17} />
              </button>
            </div>

            {error ? (
              <div
                role="alert"
                className="mb-4 rounded-lg bg-badge-red-bg px-3 py-2.5 text-[12.5px] font-semibold text-badge-red-fg"
              >
                {error}
              </div>
            ) : null}

            <Button
              label={pending ? "Signing in…" : "Sign in"}
              kind="primary"
              type="submit"
              disabled={pending}
              className="w-full"
            />
          </form>

          <div className="mt-4 text-center text-[12.5px] text-faint">
            Demo build — any email and password, then any 6-digit code.
          </div>
        </div>
      </div>
    </div>
  );
}
