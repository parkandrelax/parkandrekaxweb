"use client";

import { useEffect, useRef, useState } from "react";
import { Icon, type IconName } from "./icon";

export function FilterDropdown({
  value,
  options,
  onSelect,
  icon = "chevron",
}: {
  value: string;
  options: string[];
  onSelect: (value: string) => void;
  icon?: IconName;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`inline-flex items-center gap-[7px] whitespace-nowrap rounded-lg border bg-card px-4 py-[9px] text-[13.5px] font-bold text-ink ${
          open ? "border-blue" : "border-line"
        }`}
      >
        {value}
        <Icon name={icon} size={14} className="text-sub" />
      </button>
      {open ? (
        <div className="absolute right-0 top-[calc(100%+6px)] z-20 min-w-[170px] animate-pop rounded-xl border border-line bg-card p-1.5 shadow-pop">
          {options.map((o) => (
            <button
              key={o}
              type="button"
              onClick={() => {
                onSelect(o);
                setOpen(false);
              }}
              className={`flex w-full items-center justify-between gap-2.5 rounded-lg px-[11px] py-[9px] text-[13px] font-semibold text-ink ${
                o === value ? "bg-bg" : "bg-transparent"
              }`}
            >
              {o}
              {o === value ? (
                <Icon
                  name="check"
                  size={14}
                  strokeWidth={2.4}
                  className="text-blue"
                />
              ) : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
