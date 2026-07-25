"use client";

import { Icon } from "./icon";

/** Pagination footer. `page` is 0-based. */
export function Pager({
  total,
  page,
  pageSize,
  onPage,
}: {
  total: number;
  page: number;
  pageSize: number;
  onPage: (page: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const cur = Math.min(page, pages - 1);
  const from = total ? cur * pageSize + 1 : 0;
  const to = Math.min(total, (cur + 1) * pageSize);

  const arrow = (dir: -1 | 1, disabled: boolean) => (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onPage(cur + dir)}
      aria-label={dir < 0 ? "Previous page" : "Next page"}
      className="flex h-8 w-8 items-center justify-center rounded-[9px] border border-line bg-card disabled:opacity-35"
      style={{ transform: dir < 0 ? "scaleX(-1)" : undefined }}
    >
      <Icon name="chevron" size={16} className="text-sub" />
    </button>
  );

  return (
    <div className="flex items-center justify-between border-t border-line2 px-5 py-3">
      <div className="text-[12.5px] font-semibold text-sub">
        {from}–{to} of {total}
      </div>
      <div className="flex items-center gap-2">
        {arrow(-1, cur === 0)}
        <div className="text-[12.5px] font-bold text-ink">
          Page {cur + 1} of {pages}
        </div>
        {arrow(1, cur >= pages - 1)}
      </div>
    </div>
  );
}
