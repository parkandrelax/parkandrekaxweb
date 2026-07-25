import type { ReactNode } from "react";

export function PageHead({
  title,
  sub,
  right,
}: {
  title: ReactNode;
  sub?: ReactNode;
  right?: ReactNode;
}) {
  return (
    <div className="mb-[22px] flex flex-wrap items-end justify-between gap-3">
      <div>
        <div className="text-2xl font-extrabold tracking-[-.5px] text-ink">
          {title}
        </div>
        {sub ? <div className="mt-1 text-[13.5px] text-sub">{sub}</div> : null}
      </div>
      {right}
    </div>
  );
}
