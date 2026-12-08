"use client";

import { useState, type TextareaHTMLAttributes } from "react";
import { Button } from "./button";
import { FieldLabel } from "./field";
import { Overlay } from "./modal";

/** Labelled multi-line input, styled like `FormInput`. */
export function TextArea({
  label,
  className = "",
  ...rest
}: { label?: string } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <div className="mb-3.5">
      {label ? <FieldLabel>{label}</FieldLabel> : null}
      <textarea
        className={`w-full resize-y rounded-lg border border-line bg-card px-[13px] py-[11px] text-[14px] font-semibold leading-relaxed text-ink outline-none placeholder:text-faint focus:border-blue ${className}`}
        {...rest}
      />
    </div>
  );
}

/** iOS-style on/off switch. */
export function Switch({
  on,
  onToggle,
  label,
  disabled,
}: {
  on: boolean;
  onToggle: () => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={onToggle}
      className={`relative h-6 w-11 flex-none rounded-full transition-colors disabled:opacity-50 ${
        on ? "bg-blue" : "bg-line"
      }`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-all ${
          on ? "left-[22px]" : "left-0.5"
        }`}
      />
    </button>
  );
}

/**
 * Confirmation dialog that collects a reason (reject / suspend / request info
 * / remove). Optional preset reasons render as quick-pick chips. The confirm
 * button stays disabled until a reason is entered.
 */
export function ReasonDialog({
  title,
  sub,
  confirmLabel,
  danger = true,
  presets = [],
  placeholder = "Explain the decision — this is shared with the user",
  extra,
  pending,
  onConfirm,
  onClose,
}: {
  title: string;
  sub?: string;
  confirmLabel: string;
  danger?: boolean;
  presets?: string[];
  placeholder?: string;
  /** Extra controls rendered under the reason (e.g. a "notify user" switch). */
  extra?: React.ReactNode;
  pending?: boolean;
  onConfirm: (reason: string) => void;
  onClose: () => void;
}) {
  const [reason, setReason] = useState("");
  return (
    <Overlay
      kind="modal"
      title={title}
      sub={sub}
      onClose={onClose}
      footer={
        <div className="flex w-full gap-2.5">
          <Button label="Cancel" onClick={onClose} />
          <div className="flex-1" />
          <Button
            label={confirmLabel}
            kind={danger ? "redSolid" : "primary"}
            disabled={!reason.trim() || pending}
            onClick={() => onConfirm(reason.trim())}
          />
        </div>
      }
    >
      {presets.length ? (
        <div className="mb-3 flex flex-wrap gap-2">
          {presets.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setReason(p)}
              className={`rounded-full border px-3 py-1.5 text-[12.5px] font-bold ${
                reason === p
                  ? "border-ink bg-ink text-bg"
                  : "border-line bg-card text-sub"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      ) : null}
      <TextArea
        label="Reason"
        rows={4}
        value={reason}
        placeholder={placeholder}
        onChange={(e) => setReason(e.target.value)}
      />
      {extra}
    </Overlay>
  );
}
