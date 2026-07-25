import type { Config } from "tailwindcss";

/**
 * Token mapping (Phase 1) lands here.
 *
 * The design-system extraction from the two `.dc.html` references will populate
 * `theme.extend.colors` / spacing / radii / etc. by pointing Tailwind at the CSS
 * variables declared in `app/globals.css` (e.g. `bg-surface` -> `var(--surface)`).
 * Until the design is imported we keep this intentionally minimal — no invented
 * tokens — but `darkMode: 'class'` and the content globs are correct now so the
 * rest of the scaffold compiles.
 */
const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};

export default config;
