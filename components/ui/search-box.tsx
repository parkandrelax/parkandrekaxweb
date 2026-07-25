"use client";

import { Icon } from "./icon";

export function SearchBox({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="flex flex-1 items-center gap-[9px] rounded-lg bg-bg px-[13px] py-[9px]">
      <Icon name="search" size={17} className="text-faint" />
      <input
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="min-w-0 flex-1 border-none bg-transparent text-[13.5px] font-semibold text-ink outline-none placeholder:text-faint"
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="flex cursor-pointer"
        >
          <Icon name="x" size={15} className="text-faint" />
        </button>
      ) : null}
    </div>
  );
}
