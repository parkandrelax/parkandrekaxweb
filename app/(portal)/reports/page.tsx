"use client";

import { useState } from "react";
import {
  Badge,
  BarChart,
  Button,
  Card,
  CardTitle,
  DataTable,
  EmptyState,
  ErrorState,
  FilterDropdown,
  FormInput,
  Icon,
  KpiRow,
  LoadingState,
  Overlay,
  PageHead,
  ProgressBar,
  SectionLabel,
  SegControl,
} from "@/components/ui";
import { useToast } from "@/components/shell/toast";
import {
  useReports,
  useSavedReport,
  useSavedReports,
  useScheduleReport,
} from "@/lib/query/hooks";
import { downloadCsv } from "@/lib/export";
import type {
  ReportRange,
  ReportSchedule,
  SavedReport,
  SavedReportId,
} from "@/lib/data/types";

const RANGE_OPTIONS: ReportRange[] = [
  "Today",
  "Last 7 days",
  "Last 30 days",
  "This month",
  "This quarter",
  "This year",
];

const FREQUENCIES: ReportSchedule["frequency"][] = [
  "Daily",
  "Weekly",
  "Monthly",
];

const REPORT_ICON: Record<SavedReportId, "globe" | "building" | "chart" | "x"> =
  {
    "revenue-by-region": "globe",
    "top-hosts": "building",
    "booking-funnel": "chart",
    "cancellation-reasons": "x",
  };

function slug(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

export default function ReportsPage() {
  const toast = useToast();
  const [range, setRange] = useState<ReportRange>("Last 30 days");
  const [openId, setOpenId] = useState<SavedReportId | null>(null);
  const reports = useReports(range);
  const saved = useSavedReports();

  const exportCsv = () => {
    if (!reports.data) return;
    const rows: (string | number)[][] = [
      ...reports.data.kpis.map((k) => ["KPI", k.label, k.value, k.delta ?? ""]),
      ...reports.data.revenueSeries.map((v, i) => [
        "Revenue series",
        `Period ${i + 1}`,
        v,
        "",
      ]),
    ];
    downloadCsv(
      `reports-${slug(range)}.csv`,
      ["Section", "Metric", "Value", "Change"],
      rows,
    );
    toast("Report exported to CSV");
  };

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
              label="Download CSV"
              kind="dark"
              disabled={!reports.data}
              icon={<Icon name="download" size={15} className="text-white" />}
              onClick={exportCsv}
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

      {/* Saved reports */}
      <div className="mb-3 mt-6 text-[16px] font-extrabold tracking-[-.3px] text-ink">
        Saved reports
      </div>
      {saved.isPending ? (
        <Card>
          <LoadingState />
        </Card>
      ) : saved.isError ? (
        <Card>
          <ErrorState onRetry={() => saved.refetch()} />
        </Card>
      ) : saved.data.length === 0 ? (
        <Card>
          <EmptyState title="No saved reports" />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {saved.data.map((r) => (
            <SavedReportCard key={r.id} report={r} onOpen={setOpenId} />
          ))}
        </div>
      )}

      {openId ? (
        <SavedReportDrawer
          id={openId}
          initialRange={range}
          onClose={() => setOpenId(null)}
        />
      ) : null}
    </div>
  );
}

function SavedReportCard({
  report,
  onOpen,
}: {
  report: SavedReport;
  onOpen: (id: SavedReportId) => void;
}) {
  return (
    <Card>
      <div className="flex h-full flex-col p-[18px]">
        <div className="mb-3 flex h-[38px] w-[38px] items-center justify-center rounded-[10px] bg-badge-blue-bg">
          <Icon name={REPORT_ICON[report.id]} size={19} className="text-blue" />
        </div>
        <div className="text-[14.5px] font-extrabold text-ink">
          {report.title}
        </div>
        <div className="mt-1 flex-1 text-[12.5px] leading-normal text-sub">
          {report.description}
        </div>
        {report.schedule ? (
          <div className="mt-3">
            <Badge
              label={`Scheduled · ${report.schedule.frequency} to ${report.schedule.email}`}
              kind="purple"
            />
          </div>
        ) : null}
        <div className="mt-3.5">
          <Button
            label="Open"
            sm
            icon={<Icon name="chevron" size={14} className="text-sub" />}
            onClick={() => onOpen(report.id)}
          />
        </div>
      </div>
    </Card>
  );
}

function SavedReportDrawer({
  id,
  initialRange,
  onClose,
}: {
  id: SavedReportId;
  initialRange: ReportRange;
  onClose: () => void;
}) {
  const toast = useToast();
  const [range, setRange] = useState<ReportRange>(initialRange);
  const report = useSavedReport(id, range);
  const scheduleReport = useScheduleReport();

  return (
    <Overlay
      kind="drawer"
      title={report.data?.title ?? "Saved report"}
      sub={report.data?.description ?? range}
      onClose={onClose}
      footer={
        <div className="flex w-full gap-2.5">
          <Button label="Close" onClick={onClose} />
          <div className="flex-1" />
          <Button
            label="Download CSV"
            kind="dark"
            disabled={!report.data}
            icon={<Icon name="download" size={15} className="text-white" />}
            onClick={() => {
              if (!report.data) return;
              downloadCsv(
                `${id}-${slug(range)}.csv`,
                report.data.columns,
                report.data.rows,
              );
              toast("Report downloaded as CSV");
            }}
          />
        </div>
      }
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <SectionLabel>Date range</SectionLabel>
        <FilterDropdown
          value={range}
          options={RANGE_OPTIONS}
          onSelect={(v) => setRange(v as ReportRange)}
        />
      </div>

      {report.isPending ? (
        <LoadingState />
      ) : report.isError ? (
        <ErrorState onRetry={() => report.refetch()} />
      ) : (
        <>
          <ReportChart chart={report.data.chart} />

          <div className="mb-5 overflow-hidden rounded-xl border border-line">
            <DataTable
              columns={report.data.columns.map((c, i) => ({
                label: c,
                flex: i === 0 ? 2 : 1,
                right: i > 0,
              }))}
              rows={report.data.rows}
              emptyLabel="No data for this range"
            />
          </div>

          <ScheduleSection
            key={`${id}-${report.data.schedule?.email ?? ""}-${report.data.schedule?.frequency ?? ""}`}
            schedule={report.data.schedule}
            pending={scheduleReport.isPending}
            onSave={(schedule) =>
              scheduleReport.mutate(
                { id, schedule },
                {
                  onSuccess: () =>
                    toast(
                      `Scheduled ${schedule.frequency.toLowerCase()} email to ${schedule.email}`,
                    ),
                },
              )
            }
            onStop={() =>
              scheduleReport.mutate(
                { id, schedule: null },
                { onSuccess: () => toast("Report schedule stopped") },
              )
            }
          />
        </>
      )}
    </Overlay>
  );
}

function ReportChart({ chart }: { chart: SavedReport["chart"] }) {
  if (chart.length === 0) return null;
  const max = Math.max(...chart.map((c) => c.value), 1);
  return (
    <div className="mb-5 rounded-xl border border-line p-4">
      <BarChart
        height={160}
        maxBarWidth={36}
        labels={chart.map((c) => c.label)}
        bars={chart.map((c, i) => ({
          value: Math.max(2, (c.value / max) * 100),
          color: i === 0 ? "var(--blue)" : "#DBEAFE",
        }))}
      />
    </div>
  );
}

function ScheduleSection({
  schedule,
  pending,
  onSave,
  onStop,
}: {
  schedule?: ReportSchedule;
  pending: boolean;
  onSave: (schedule: ReportSchedule) => void;
  onStop: () => void;
}) {
  const [email, setEmail] = useState(schedule?.email ?? "");
  const [frequency, setFrequency] = useState<ReportSchedule["frequency"]>(
    schedule?.frequency ?? "Weekly",
  );
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  return (
    <div className="rounded-xl bg-bg p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <SectionLabel>Schedule email</SectionLabel>
        {schedule ? (
          <Badge label={`Scheduled · ${schedule.frequency}`} kind="purple" />
        ) : null}
      </div>
      <FormInput
        label="Send to"
        type="email"
        placeholder="finance@parkandrelax.co.uk"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <div className="mb-3.5">
        <SegControl
          options={FREQUENCIES}
          value={frequency}
          onChange={(v) => setFrequency(v as ReportSchedule["frequency"])}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          label={schedule ? "Update schedule" : "Save schedule"}
          kind="primary"
          sm
          disabled={!valid || pending}
          icon={<Icon name="mail" size={14} className="text-white" />}
          onClick={() => onSave({ email: email.trim(), frequency })}
        />
        {schedule ? (
          <Button
            label="Stop schedule"
            kind="red"
            sm
            disabled={pending}
            onClick={onStop}
          />
        ) : null}
      </div>
    </div>
  );
}
