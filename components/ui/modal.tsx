"use client";

import { useEffect, type ReactNode } from "react";
import { Icon } from "./icon";

/** Open overlays, innermost last — Escape closes only the top one. */
const stack: symbol[] = [];

/**
 * Overlay dialog — `modal` (centered) or `drawer` (right sheet). Handles the
 * backdrop click, Escape to close, and body scroll lock. Mirrors the design's
 * `shell()` helper.
 */
export function Overlay({
  kind = "modal",
  title,
  sub,
  onClose,
  children,
  footer,
}: {
  kind?: "modal" | "drawer";
  title: ReactNode;
  sub?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const drawer = kind === "drawer";

  useEffect(() => {
    const id = Symbol("overlay");
    stack.push(id);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && stack[stack.length - 1] === id) onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      stack.splice(stack.indexOf(id), 1);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      className={`fixed inset-0 z-50 flex animate-fade bg-[rgba(8,22,40,0.55)] backdrop-blur-[3px] ${
        drawer ? "items-stretch justify-end" : "items-center justify-center p-4"
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={typeof title === "string" ? title : undefined}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`flex flex-col overflow-hidden bg-card shadow-drawer ${
          drawer
            ? "h-full w-full max-w-[520px] animate-slide"
            : "max-h-[88vh] w-full max-w-[460px] animate-pop rounded-3xl"
        }`}
      >
        <div className="flex items-start justify-between gap-3 border-b border-line2 px-[22px] py-5">
          <div>
            <div className="text-[17px] font-extrabold tracking-[-.3px] text-ink">
              {title}
            </div>
            {sub ? (
              <div className="mt-[3px] text-[13px] text-sub">{sub}</div>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-[34px] w-[34px] flex-none items-center justify-center rounded-[9px] bg-bg"
          >
            <Icon name="x" size={18} className="text-sub" />
          </button>
        </div>
        <div className="ap-scroll flex-1 overflow-y-auto p-[22px]">
          {children}
        </div>
        {footer ? (
          <div className="flex justify-end gap-2.5 border-t border-line2 bg-thead px-[22px] py-4">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}

/** Uppercase section label used inside drawers. */
export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <div className="mb-2.5 text-[12px] font-bold uppercase tracking-[.6px] text-faint">
      {children}
    </div>
  );
}
