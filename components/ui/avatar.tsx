import type { ReactNode } from "react";

const DEFAULT_GRAD = "linear-gradient(135deg,#0A84FF,#1D4ED8)";

export function Avatar({
  initials,
  color,
  size = 34,
}: {
  initials: string;
  color?: string | null;
  size?: number;
}) {
  return (
    <div
      className="flex flex-none items-center justify-center rounded-full font-bold text-white"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.37,
        background: color || DEFAULT_GRAD,
      }}
    >
      {initials}
    </div>
  );
}

/** Avatar + name (+ optional sub line) — the design's `nameCell`. */
export function NameCell({
  initials,
  name,
  sub,
  color,
}: {
  initials: string;
  name: ReactNode;
  sub?: ReactNode;
  color?: string | null;
}) {
  return (
    <div className="flex items-center gap-[11px]">
      <Avatar initials={initials} color={color} />
      <div className="min-w-0">
        <div className="truncate text-[13.5px] font-bold text-ink">{name}</div>
        {sub ? (
          <div className="mt-px truncate text-[12px] text-sub">{sub}</div>
        ) : null}
      </div>
    </div>
  );
}
