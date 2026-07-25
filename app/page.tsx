import { ThemeToggle } from "@/components/theme-toggle";

/**
 * Neutral placeholder landing page.
 *
 * This is intentionally NOT a design screen — the real screens (auth shell,
 * dashboard, tables, forms, nav) are built in Phase 4 against the imported
 * Park & Relax design. It exists so the scaffold runs and theming is verifiable.
 */
export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-6 px-6 py-16">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          Park &amp; Relax
        </span>
        <ThemeToggle />
      </div>

      <div className="space-y-3">
        <h1 className="text-2xl font-semibold">
          Admin Portal — scaffold ready
        </h1>
        <p className="text-sm leading-6 text-neutral-600 dark:text-neutral-400">
          Next.js App Router + TypeScript (strict) + Tailwind + next-themes +
          TanStack Query are wired. The swappable data layer (mock ⇄ api behind
          one env flag) is in place with typed repositories, mock seed data, and
          stubbed API implementations.
        </p>
      </div>

      <ul className="space-y-1.5 text-sm text-neutral-600 dark:text-neutral-400">
        <li>• Dark is the default theme; toggle persists your choice.</li>
        <li>
          • Data source:{" "}
          <code className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs dark:bg-neutral-800">
            NEXT_PUBLIC_DATA_SOURCE=
            {process.env.NEXT_PUBLIC_DATA_SOURCE ?? "mock"}
          </code>
        </li>
        <li>
          • Screens & design tokens are built once the design is imported.
        </li>
      </ul>
    </main>
  );
}
