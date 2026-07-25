"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

/**
 * Minimal theme toggle to verify next-themes wiring (dark default, persisted).
 * This is scaffolding — the real toggle is styled with design tokens in Phase 4.
 */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Avoid hydration mismatch: theme is only known on the client.
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  const isDark = resolvedTheme === "dark";
  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="rounded-md border border-neutral-300 px-3 py-1.5 text-sm font-medium transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
    >
      {isDark ? "Switch to light" : "Switch to dark"}
    </button>
  );
}
