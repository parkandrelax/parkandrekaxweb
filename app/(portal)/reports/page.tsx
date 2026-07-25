"use client";

import { useState } from "react";
import {
  BarChart,
  Button,
  Card,
  CardTitle,
  ErrorState,
  FilterDropdown,
  Icon,
  KpiRow,
  LoadingState,
  PageHead,
  ProgressBar,
} from "@/components/ui";
import { useToast } from "@/components/shell/toast";
import { useReports } from "@/lib/query/hooks";
import type { ReportRange } from "@/lib/data/types";

const RANGE_OPTIONS: ReportRange[] = [
  "Today",
  "Last 7 days",
  "Last 30 days",
  "This month",
  "This quarter",
  "This year",
];

export default function ReportsPage() {
  const toast = useToast();
  const [range, setRange] = useState<ReportRange>("Last 30 days");
  const reports = useReports(range);

  return (
    <div>
      <PageHead
        title="Reports & analytics"
        sub={`Business performance · ${range}`}
        right={
          <div className="flex gap-2.5">
            <FilterDropdown
              value={range}
              options={RANGE_OPTIONS}
              onSelect={(v) => setRange(v as ReportRange)}
            />
            <Button
              label="Export PDF"
              kind="dark"
              icon={<Icon name="download" size={15} className="text-white" />}
              onClick={() => toast("Report exported to PDF")}
            />
          </div>
        }
      />

      {reports.isPending ? (
        <Card>
          <LoadingState />
        </Card>
      ) : reports.isError ? (
        <Card>
          <ErrorState onRetry={() => reports.refetch()} />
        </Card>
      ) : (
        <>
          <KpiRow kpis={reports.data.kpis} />

          <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
            {/* Revenue trend */}
            <div className="lg:col-span-2">
              <Card>
                <CardTitle title="Revenue trend" />
                <div className="p-[22px]">
                  <BarChart
                    height={160}
                    bars={reports.data.revenueSeries.map((v, i, arr) => ({
                      value: v,
                      color: i === arr.length - 1 ? "var(--blue)" : "#DBEAFE",
                    }))}
                  />
                </div>
              </Card>
            </div>

            {/* Peak booking hours */}
            <div className="lg:col-span-1">
              <Card>
                <CardTitle title="Peak booking hours" />
                <div className="p-[22px]">
                  <BarChart
                    height={160}
                    radius={3}
                    bars={reports.data.peakHours.map((v) => ({
                      value: v,
                      color: v > 85 ? "var(--orange)" : "#E5E7EB",
                    }))}
                  />
                  <div className="mt-2 flex justify-between text-[11px] font-semibold text-faint">
                    <span>00:00</span>
                    <span>12:00</span>
                    <span>23:00</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>

          {/* Most popular locations */}
          <Card>
            <CardTitle title="Most popular locations" />
            <div className="px-5 pb-4 pt-2">
              {reports.data.popularLocations.map((loc) => (
                <div key={loc.name} className="flex items-center gap-3 py-2.5">
                  <div className="w-[140px] flex-none text-[13px] font-semibold text-ink">
                    {loc.name}
                  </div>
                  <ProgressBar className="flex-1" pct={loc.pct} />
                  <div className="w-[60px] flex-none text-right text-[13px] font-bold text-ink">
                    {loc.value}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
