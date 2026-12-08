import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonKind =
  "primary" | "dark" | "ghost" | "green" | "red" | "redSolid";

const KIND: Record<ButtonKind, string> = {
  primary: "bg-solid-blue text-white border border-transparent",
  // navy is dark in both themes, so white text reads correctly light & dark.
  dark: "bg-navy text-white border border-transparent",
  ghost: "bg-card text-ink border border-line",
  green: "bg-solid-green text-white border border-transparent",
  red: "bg-card text-red border border-[#FECACA] dark:border-line",
  redSolid: "bg-solid-red text-white border border-transparent",
};

export function Button({
  label,
  kind = "ghost",
  sm,
  icon,
  className = "",
  ...rest
}: {
  label: ReactNode;
  kind?: ButtonKind;
  sm?: boolean;
  icon?: ReactNode;
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  const size = sm
    ? "px-[13px] py-[7px] text-[12.5px]"
    : "px-4 py-[9px] text-[13.5px]";
  return (
    <button
      type="button"
      className={`focus-visible:ring-blue/60 inline-flex cursor-pointer items-center justify-center gap-[7px] whitespace-nowrap rounded-lg font-bold transition-[filter] duration-100 hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 disabled:cursor-default disabled:opacity-50 ${size} ${KIND[kind]} ${className}`}
      {...rest}
    >
      {icon}
      {label}
    </button>
  );
}
