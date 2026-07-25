"use client";

import { useState, type ReactNode } from "react";
import { Sidebar } from "./sidebar";
import { ToastProvider } from "./toast";
import { Topbar } from "./topbar";

/**
 * Portal chrome: fixed sidebar on desktop, slide-over drawer on mobile, sticky
 * topbar, scrollable content. Wraps children in the toast context.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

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
            {children}
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}
