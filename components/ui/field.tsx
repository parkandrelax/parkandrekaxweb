"use client";

import type { InputHTMLAttributes, ReactNode } from "react";

/** Read-only labelled value (the design's `field`). */
export function Field({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="mb-3.5 flex-1">
      <div className="mb-1.5 text-[12px] font-semibold text-sub">{label}</div>
      <div className="rounded-lg border border-line bg-bg px-[13px] py-[11px] text-[14px] font-semibold text-ink">
        {value}
      </div>
    </div>
  );
}

export function FieldLabel({ children }: { children: ReactNode }) {
  return (
    <div className="mb-1.5 text-[12px] font-semibold text-sub">{children}</div>
  );
}

/** Labelled text input for create/edit forms. */
export function FormInput({
  label,
  className = "",
  ...rest
}: { label?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="mb-3.5">
      {label ? <FieldLabel>{label}</FieldLabel> : null}
      <input
        className={`w-full rounded-lg border border-line bg-card px-[13px] py-[11px] text-[14px] font-bold text-ink outline-none focus:border-blue ${className}`}
        {...rest}
      />
    </div>
  );
}

/** Segmented single-select control (design's `seg`). */
export function SegControl({
  options,
  value,
  onChange,
}: {
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex gap-2">
      {options.map((o) => {
        const on = o === value;
        return (
          <button
            key={o}
            type="button"
            onClick={() => onChange(o)}
            className={`flex-1 rounded-lg border py-[9px] text-center text-[13px] font-bold ${
              on ? "border-ink bg-ink text-bg" : "border-line bg-card text-sub"
            }`}
          >
            {o}
          </button>
        );
      })}
    </div>
  );
}

/** Chip-style single-select (design's role picker). */
export function ChipSelect({
  options,
  value,
  onChange,
}: {
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = o === value;
        return (
          <button
            key={o}
            type="button"
            onClick={() => onChange(o)}
            className={`rounded-full border px-[13px] py-2 text-[13px] font-bold ${
              on ? "border-ink bg-ink text-bg" : "border-line bg-card text-sub"
            }`}
          >
            {o}
          </button>
        );
      })}
    </div>
  );
}
