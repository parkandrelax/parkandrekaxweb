import type { BadgeKind } from "@/lib/data/types";

/** Literal class pairs so Tailwind JIT keeps them (no dynamic name building). */
const KIND: Record<BadgeKind, string> = {
  green: "bg-badge-green-bg text-badge-green-fg",
  blue: "bg-badge-blue-bg text-badge-blue-fg",
  amber: "bg-badge-amber-bg text-badge-amber-fg",
  red: "bg-badge-red-bg text-badge-red-fg",
  gray: "bg-badge-gray-bg text-badge-gray-fg",
  purple: "bg-badge-purple-bg text-badge-purple-fg",
  orange: "bg-badge-orange-bg text-badge-orange-fg",
};

export function Badge({
  label,
  kind = "gray",
  dot,
}: {
  label: string;
  kind?: BadgeKind;
  /** Show a status dot (the design shows one on `green` badges). */
  dot?: boolean;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-[3px] text-[11.5px] font-bold ${KIND[kind]}`}
    >
      {(dot ?? kind === "green") && (
        <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
      )}
      {label}
    </span>
  );
}
