"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { useState, type ReactNode } from "react";
import { makeQueryClient } from "@/lib/query/client";

/**
 * Client providers mounted once at the root:
 * - next-themes: dark is default, light via toggle, system as secondary,
 *   choice persisted. `attribute="class"` matches Tailwind `darkMode: 'class'`.
 * - TanStack Query: one client per browser session (kept in state so it is not
 *   recreated on re-render).
 */
export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(makeQueryClient);

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem
      disableTransitionOnChange
    >
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </ThemeProvider>
  );
}
