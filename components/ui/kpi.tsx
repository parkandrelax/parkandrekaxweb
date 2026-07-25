import type { Kpi as KpiData } from "@/lib/data/types";
import { ACCENT_TEXT } from "./accent";
import { Icon, type IconName } from "./icon";

export function KpiCard({ kpi }: { kpi: KpiData }) {
  const accent = ACCENT_TEXT[kpi.iconColor] ?? "text-blue";
  return (
    <div className="flex-1 rounded-2xl border border-line bg-card px-5 py-[18px] shadow-soft">
      <div className="flex items-start justify-between">
        <div className="text-[13px] font-semibold text-sub">{kpi.label}</div>
        <div
          className="flex h-9 w-9 items-center justify-center rounded-[10px]"
          style={{ background: kpi.tint }}
        >
          <Icon name={kpi.icon as IconName} size={18} className={accent} />
        </div>
      </div>
      <div className="mt-3 text-[28px] font-black tracking-[-1px] text-ink">
        {kpi.value}
      </div>
      {kpi.delta ? (
        <div
          className={`mt-2 inline-flex items-center gap-1 text-[12px] font-bold ${
            kpi.up ? "text-green" : "text-red"
          }`}
        >
          <Icon name={kpi.up ? "up" : "down"} size={13} strokeWidth={2.4} />
          {kpi.delta}
          <span className="font-medium text-faint"> vs last month</span>
        </div>
      ) : null}
    </div>
  );
}

/** Row wrapper for the standard 4-up KPI grid. */
export function KpiRow({ kpis }: { kpis: KpiData[] }) {
  return (
    <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {kpis.map((k) => (
        <KpiCard key={k.label} kpi={k} />
      ))}
    </div>
  );
}
