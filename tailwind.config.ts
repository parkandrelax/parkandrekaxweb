import type { Config } from "tailwindcss";

/**
 * Tokens are declared as CSS variables in app/globals.css with a :root (light)
 * / .dark (dark) split. Here we point Tailwind's theme at those variables so
 * classes like `bg-card`, `text-sub`, `border-line`, `text-blue` resolve to the
 * live theme value. Never hard-code hex in components — use these classes.
 */
const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Surfaces
        bg: "var(--bg)",
        card: "var(--card)",
        navy: "var(--navy)",
        // Text
        ink: "var(--ink)",
        sub: "var(--sub)",
        faint: "var(--faint)",
        // Lines
        line: "var(--line)",
        line2: "var(--line2)",
        // Accents
        blue: "var(--blue)",
        green: "var(--green)",
        orange: "var(--orange)",
        red: "var(--red)",
        // Fills that carry white text — darker in dark mode for contrast.
        solid: {
          blue: "var(--solid-blue)",
          green: "var(--solid-green)",
          red: "var(--solid-red)",
        },
        amber: "var(--amber)",
        purple: "var(--purple)",
        // Interaction washes
        "row-hover": "var(--row-hover)",
        thead: "var(--thead)",
        // Badge palette (fixed across themes)
        badge: {
          "green-fg": "var(--badge-green-fg)",
          "green-bg": "var(--badge-green-bg)",
          "blue-fg": "var(--badge-blue-fg)",
          "blue-bg": "var(--badge-blue-bg)",
          "amber-fg": "var(--badge-amber-fg)",
          "amber-bg": "var(--badge-amber-bg)",
          "red-fg": "var(--badge-red-fg)",
          "red-bg": "var(--badge-red-bg)",
          "gray-fg": "var(--badge-gray-fg)",
          "gray-bg": "var(--badge-gray-bg)",
          "purple-fg": "var(--badge-purple-fg)",
          "purple-bg": "var(--badge-purple-bg)",
          "orange-fg": "var(--badge-orange-fg)",
          "orange-bg": "var(--badge-orange-bg)",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "-apple-system", "system-ui", "sans-serif"],
      },
      borderRadius: {
        // The design leans on 9–16px radii.
        lg: "0.625rem", // 10 — inputs/buttons default
        xl: "0.6875rem", // 11 — nav items
        "2xl": "1rem", // 16 — cards
        "3xl": "1.125rem", // 18 — modal panel
      },
      boxShadow: {
        soft: "var(--shadow-soft)",
        card: "var(--shadow)",
        pop: "0 12px 30px rgba(17,24,39,0.14)",
        panel: "0 16px 40px rgba(17,24,39,0.18)",
        drawer: "0 24px 60px rgba(0,0,0,0.3)",
        toast: "0 12px 30px rgba(0,0,0,0.35)",
      },
      backgroundImage: {
        grad: "var(--grad)",
      },
      keyframes: {
        apFade: { from: { opacity: "0" }, to: { opacity: "1" } },
        apSlide: {
          from: { transform: "translateX(40px)", opacity: "0" },
          to: { transform: "translateX(0)", opacity: "1" },
        },
        apPop: {
          from: { transform: "scale(0.96)", opacity: "0" },
          to: { transform: "scale(1)", opacity: "1" },
        },
        apToast: {
          from: { transform: "translateY(20px)", opacity: "0" },
          to: { transform: "translateY(0)", opacity: "1" },
        },
      },
      animation: {
        fade: "apFade .15s ease-out",
        slide: "apSlide .22s ease-out",
        pop: "apPop .15s ease-out",
        toast: "apToast .2s ease-out",
      },
    },
  },
  plugins: [],
};

export default config;
