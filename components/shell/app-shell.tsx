"use client";

import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { ROUTE_ROLES, canAccess } from "@/lib/auth/session";
import { useSession } from "@/lib/auth/use-session";
import { Sidebar } from "./sidebar";
import { ToastProvider } from "./toast";
import { Topbar } from "./topbar";

/**
 * Portal chrome: fixed sidebar on desktop, slide-over drawer on mobile, sticky
 * topbar, scrollable content. Wraps children in the toast context.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const session = useSession();
  // Least-privilege gate for direct URL access (the sidebar already hides
  // these). The API must enforce the same rules server-side.
  const section = Object.keys(ROUTE_ROLES).find(
    (r) => pathname === r || pathname.startsWith(r + "/"),
  );
  const denied = !!session && !!section && !canAccess(session.role, section);

  return (
    <ToastProvider>
      <div className="flex h-[100dvh] w-full overflow-hidden bg-bg text-ink">
        {/* Desktop sidebar */}
        <div className="hidden w-[248px] flex-none lg:block">
          <Sidebar />
        </div>

        {/* Mobile drawer */}
        {mobileOpen ? (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="absolute inset-0 animate-fade bg-[rgba(8,22,40,0.55)]"
              onClick={() => setMobileOpen(false)}
            />
            <div className="absolute left-0 top-0 h-full w-[248px] animate-slide">
              <Sidebar onNavigate={() => setMobileOpen(false)} />
            </div>
          </div>
        ) : null}

        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar onMenu={() => setMobileOpen(true)} />
          <main className="ap-scroll flex-1 overflow-y-auto p-5 sm:p-7">
            {denied ? <NoAccess role={session.role} /> : children}
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}

function NoAccess({ role }: { role: string }) {
  return (
    <Card>
      <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-badge-amber-bg">
          <Icon name="lock" size={20} className="text-badge-amber-fg" />
        </div>
        <div className="text-[15px] font-extrabold text-ink">
          You don&apos;t have access to this page
        </div>
        <div className="max-w-sm text-[13px] text-sub">
          Your role ({role}) doesn&apos;t include this section. Ask a Super
          Admin to change your role in Team &amp; roles.
        </div>
      </div>
    </Card>
  );
}
