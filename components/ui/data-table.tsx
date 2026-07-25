import type { ReactNode } from "react";

export interface Column {
  label: ReactNode;
  /** Flex weight for the column (design default 1). */
  flex?: number;
  right?: boolean;
}

/**
 * Flex-based data table matching the design's `table()` helper. Cells are
 * arbitrary nodes; column flex weights control width. Horizontally scrolls on
 * narrow viewports so the page body never scrolls sideways.
 */
export function DataTable({
  columns,
  rows,
  emptyLabel = "No rows",
}: {
  columns: Column[];
  rows: ReactNode[][];
  emptyLabel?: string;
}) {
  return (
    <div className="w-full overflow-x-auto">
      <div className="min-w-[640px]">
        <div className="flex bg-thead px-5 py-[11px]">
          {columns.map((c, i) => (
            <div
              key={i}
              className={`text-[11.5px] font-bold uppercase tracking-[.4px] text-faint ${
                c.right ? "text-right" : "text-left"
              }`}
              style={{ flex: c.flex ?? 1 }}
            >
              {c.label}
            </div>
          ))}
        </div>
        {rows.length === 0 ? (
          <div className="px-5 py-10 text-center text-[13px] font-semibold text-faint">
            {emptyLabel}
          </div>
        ) : (
          rows.map((row, ri) => (
            <div
              key={ri}
              className="flex items-center border-b border-line2 px-5 py-[13px] transition-colors last:border-0 hover:bg-row-hover"
            >
              {row.map((cell, ci) => (
                <div
                  key={ci}
                  className={`flex items-center text-[13.5px] font-medium text-ink ${
                    columns[ci]?.right
                      ? "justify-end text-right"
                      : "justify-start"
                  }`}
                  style={{ flex: columns[ci]?.flex ?? 1 }}
                >
                  {cell}
                </div>
              ))}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
