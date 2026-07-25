import type { ReactNode } from "react";

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`overflow-hidden rounded-2xl border border-line bg-card shadow-soft ${className}`}
    >
      {children}
    </div>
  );
}

export function CardTitle({
  title,
  right,
}: {
  title: ReactNode;
  right?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between border-b border-line2 px-5 py-4">
      <div className="text-[15px] font-extrabold text-ink">{title}</div>
      {right}
    </div>
  );
}
