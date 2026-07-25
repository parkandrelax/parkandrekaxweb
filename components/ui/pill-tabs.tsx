"use client";

export interface PillTab {
  key: string;
  label: string;
}

export function PillTabs({
  tabs,
  active,
  onChange,
}: {
  tabs: PillTab[];
  active: string;
  onChange: (key: string) => void;
}) {
  return (
    <div className="mb-[18px] flex flex-wrap gap-2">
      {tabs.map((t) => {
        const on = t.key === active;
        return (
          <button
            key={t.key}
            type="button"
            onClick={() => onChange(t.key)}
            className={`rounded-full border px-4 py-2 text-[13px] font-bold ${
              on ? "border-ink bg-ink text-bg" : "border-line bg-card text-sub"
            }`}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
}
