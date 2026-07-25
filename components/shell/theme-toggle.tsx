"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

/** Topbar light/dark toggle. Dark is the default; choice persists (next-themes). */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const isDark = mounted && resolvedTheme === "dark";
  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-sub transition-colors hover:text-ink"
    >
      {/* Render a stable icon until mounted to avoid hydration mismatch. */}
      {mounted ? (
        isDark ? (
          <Sun size={18} strokeWidth={1.8} />
        ) : (
          <Moon size={18} strokeWidth={1.8} />
        )
      ) : (
        <Moon size={18} strokeWidth={1.8} />
      )}
    </button>
  );
}
