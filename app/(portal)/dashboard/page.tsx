"use client";

import { useRouter } from "next/navigation";
import {
  Badge,
  BarChart,
  Button,
  Card,
  CardTitle,
  DataTable,
  ErrorState,
  Icon,
  KpiRow,
  LoadingState,
  NameCell,
  ProgressBar,
  Spinner,
  type IconName,
} from "@/components/ui";
import { useToast } from "@/components/shell/toast";
import {
  useApproveHost,
  useAttention,
  useDashboard,
  useHostQueue,
  usePendingListings,
  useRejectHost,
  useListingAction,
} from "@/lib/query/hooks";
import { downloadCsv } from "@/lib/export";
import type { AttentionCounts, DashboardMetrics } from "@/lib/data/types";

const ATTENTION_TILES: {
  key: keyof AttentionCounts;
  label: string;
  href: string;
  icon: IconName;
  tint: string;
  color: string;
}[] = [
  {
    key: "pendingListings",
    label: "Pending listings",
    href: "/listings",
    icon: "pin",
    tint: "bg-badge-blue-bg",
    color: "text-blue",
  },
  {
    key: "kycQueue",
    label: "KYC queue",
    href: "/hosts",
    icon: "id",
    tint: "bg-badge-purple-bg",
    color: "text-purple",
  },
  {
    key: "flaggedReviews",
    label: "Flagged reviews",
    href: "/reviews",
    icon: "flag",
    tint: "bg-badge-amber-bg",
    color: "text-amber",
  },
  {
    key: "disputedBookings",
    label: "Disputed bookings",
    href: "/bookings",
    icon: "ticket",
    tint: "bg-badge-orange-bg",
    color: "text-orange",
  },
  {
    key: "failedPayments",
    label: "Failed payments",
    href: "/payments",
    icon: "alert",
    tint: "bg-badge-red-bg",
    color: "text-red",
  },
];

function exportDashboard(d: DashboardMetrics) {
  const rows: string[][] = [
    ...d.kpis.map((k) => ["KPI", k.label, k.value, k.delta ?? "", "", ""]),
    ...d.recentBookings.map((b) => [
      "Recent booking",
      b.ref,
      b.driver,
      b.space,
      b.status,
      b.amount,
    ]),
  ];
  downloadCsv(
    "dashboard.csv",
    [
      "Section",
      "Label / Ref",
      "Value / Driver",
      "Change / Space",
      "Status",
      "Amount",
    ],
    rows,
  );
}

export default function DashboardPage() {
  const toast = useToast();
  const router = useRouter();
  const dashboard = useDashboard();
  const attention = useAttention();
  const hostQueue = useHostQueue();
  const pendingListings = usePendingListings();
  const approveHost = useApproveHost();
  const rejectHost = useRejectHost();
  const approveListing = useListingAction("approve");
  const removeListing = useListingAction("remove");

  return (
    <div>
      <PageHeader
        exportDisabled={!dashboard.data}
        onExport={() => {
          if (!dashboard.data) return;
          exportDashboard(dashboard.data);
          toast("Dashboard exported to CSV");
        }}
      />

      {dashboard.isPending ? (
        <Card>
          <LoadingState />
        </Card>
      ) : dashboard.isError ? (
        <Card>
          <ErrorState onRetry={() => dashboard.refetch()} />
        </Card>
      ) : (
        <>
          <KpiRow kpis={dashboard.data.kpis} />

          <AttentionPanel
            data={attention.data}
            isPending={attention.isPending}
            isError={attention.isError}
            onRetry={() => attention.refetch()}
            onOpen={(href) => router.push(href)}
          />

          <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
            {/* Revenue & bookings */}
            <div className="lg:col-span-2">
              <Card>
                <CardTitle
                  title="Revenue & bookings"
                  right={<Badge label="+12.4% MoM" kind="green" />}
                />
                <div className="px-[22px] pb-4 pt-[22px]">
                  <BarChart
                    height={180}
                    maxBarWidth={30}
                    labels={dashboard.data.revenueSeries.map((s) => s.label)}
                    bars={dashboard.data.revenueSeries.map((s, i, arr) => ({
                      value: s.value,
                      color: i === arr.length - 1 ? "var(--blue)" : "#DBEAFE",
                    }))}
                  />
                </div>
              </Card>
            </div>

            {/* Pending approvals */}
            <Card>
              <CardTitle
                title="Pending approvals"
                right={
                  <PendingBadge
                    host={hostQueue.data?.length ?? 0}
                    listing={pendingListings.data?.length ?? 0}
                  />
                }
              />
              <div className="px-5 pb-3.5 pt-1">
                {hostQueue.isPending || pendingListings.isPending ? (
                  <div className="flex justify-center py-6">
                    <Spinner />
                  </div>
                ) : (
                  <ApprovalList
                    hosts={hostQueue.data ?? []}
                    listings={pendingListings.data ?? []}
                    onApproveHost={(id, name) =>
                      approveHost.mutate(id, {
                        onSuccess: () => toast(`${name} approved as host`),
                      })
                    }
                    onRejectHost={(id, name) =>
                      rejectHost.mutate(id, {
                        onSuccess: () => toast(`${name} rejected`),
                      })
                    }
                    onApproveListing={(id, title) =>
                      approveListing.mutate(id, {
                        onSuccess: () => toast(`${title} published`),
                      })
                    }
                    onRemoveListing={(id, title) =>
                      removeListing.mutate(id, {
                        onSuccess: () => toast(`${title} removed`),
                      })
                    }
                  />
                )}
                <button
                  type="button"
                  onClick={() => router.push("/hosts")}
                  className="w-full cursor-pointer pt-3.5 text-center text-[13px] font-bold text-blue"
                >
                  Go to approvals →
                </button>
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {/* Recent bookings */}
            <div className="lg:col-span-2">
              <Card>
                <CardTitle
                  title="Recent bookings"
                  right={
                    <Button
                      label="View all"
                      sm
                      onClick={() => router.push("/bookings")}
                    />
                  }
                />
                <DataTable
                  columns={[
                    { label: "Driver", flex: 2 },
                    { label: "Space", flex: 2 },
                    { label: "Status" },
                    { label: "Amount", right: true },
                  ]}
                  rows={dashboard.data.recentBookings.map((b) => [
                    <NameCell
                      key="d"
                      initials={b.initials}
                      name={b.driver}
                      color={b.color}
                    />,
                    b.space,
                    <Badge key="s" label={b.status} kind={b.kind} />,
                    <b key="a">{b.amount}</b>,
                  ])}
                />
              </Card>
            </div>

            {/* Side cards */}
            <div className="flex flex-col gap-4">
              <Card>
                <div className="px-5 py-[18px]">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-[38px] w-[38px] items-center justify-center rounded-[10px] bg-badge-red-bg">
                      <Icon name="alert" size={19} className="text-red" />
                    </div>
                    <div>
                      <div className="text-[14px] font-extrabold text-ink">
                        {attention.data?.failedPayments ?? 7} failed payments
                      </div>
                      <div className="mt-px text-[12px] text-sub">
                        £142.30 needs attention
                      </div>
                    </div>
                  </div>
                  <div className="mt-3.5">
                    <Button
                      label="Review failed payments"
                      kind="red"
                      sm
                      onClick={() => router.push("/payments")}
                    />
                  </div>
                </div>
              </Card>

              <Card>
                <div className="px-5 py-[18px]">
                  <div className="text-[13px] font-semibold text-sub">
                    Occupancy rate
                  </div>
                  <div className="mt-1.5 flex items-baseline gap-2">
                    <div className="text-3xl font-black tracking-[-1px] text-ink">
                      {Math.round(dashboard.data.occupancyRate * 100)}%
                    </div>
                    <Badge label="+5%" kind="green" />
                  </div>
                  <ProgressBar
                    className="mt-3.5"
                    pct={dashboard.data.occupancyRate * 100}
                  />
                </div>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function PageHeader({
  onExport,
  exportDisabled,
}: {
  onExport: () => void;
  exportDisabled?: boolean;
}) {
  return (
    <div className="mb-[22px] flex flex-wrap items-end justify-between gap-3">
      <div>
        <div className="text-2xl font-extrabold tracking-[-.5px] text-ink">
          Dashboard
        </div>
        <div className="mt-1 text-[13.5px] text-sub">
          Platform overview · May 2026
        </div>
      </div>
      <div className="flex gap-2.5">
        <Button
          label="Last 30 days"
          icon={<Icon name="clock" size={15} className="text-sub" />}
        />
        <Button
          label="Export"
          kind="dark"
          icon={<Icon name="download" size={15} className="text-white" />}
          disabled={exportDisabled}
          onClick={onExport}
        />
      </div>
    </div>
  );
}

function AttentionPanel({
  data,
  isPending,
  isError,
  onRetry,
  onOpen,
}: {
  data?: AttentionCounts;
  isPending: boolean;
  isError: boolean;
  onRetry: () => void;
  onOpen: (href: string) => void;
}) {
  return (
    <div className="mb-4">
      <div className="mb-2.5 text-[12px] font-bold uppercase tracking-[.6px] text-faint">
        Needs attention
      </div>
      {isPending ? (
        <Card>
          <div className="flex justify-center py-6">
            <Spinner />
          </div>
        </Card>
      ) : isError || !data ? (
        <Card>
          <ErrorState onRetry={onRetry} />
        </Card>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
          {ATTENTION_TILES.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => onOpen(t.href)}
              className="flex items-center gap-3 rounded-2xl border border-line bg-card px-3.5 py-3 text-left transition-colors hover:border-blue"
            >
              <div
                className={`flex h-9 w-9 flex-none items-center justify-center rounded-[10px] ${t.tint}`}
              >
                <Icon name={t.icon} size={18} className={t.color} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[18px] font-extrabold leading-tight text-ink">
                  {data[t.key]}
                </div>
                <div className="truncate text-[12px] font-semibold text-sub">
                  {t.label}
                </div>
              </div>
              <Icon name="chevron" size={16} className="flex-none text-faint" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function PendingBadge({ host, listing }: { host: number; listing: number }) {
  const count = host + listing;
  return <Badge label={String(count)} kind={count ? "amber" : "gray"} />;
}

interface ApprovalListProps {
  hosts: { id: string; name: string; place: string }[];
  listings: { id: string; title: string; host: string; tags: string[] }[];
  onApproveHost: (id: string, name: string) => void;
  onRejectHost: (id: string, name: string) => void;
  onApproveListing: (id: string, title: string) => void;
  onRemoveListing: (id: string, title: string) => void;
}

function ApprovalList({
  hosts,
  listings,
  onApproveHost,
  onRejectHost,
  onApproveListing,
  onRemoveListing,
}: ApprovalListProps) {
  const rows = [
    ...hosts.map((h) => ({ kind: "host" as const, d: h })),
    ...listings.map((l) => ({ kind: "listing" as const, d: l })),
  ].slice(0, 3);

  if (rows.length === 0) {
    return (
      <div className="py-6 text-center text-[13px] font-semibold text-faint">
        All caught up — nothing pending
      </div>
    );
  }

  return (
    <>
      {rows.map((row) => {
        const isHost = row.kind === "host";
        const d = row.d;
        const title = isHost
          ? (d as { name: string }).name
          : (d as { title: string }).title;
        const sub = isHost
          ? (d as { place: string }).place
          : `${(d as { host: string }).host} · ${(d as { tags: string[] }).tags.at(-1)}`;
        return (
          <div
            key={d.id}
            className="flex items-center gap-3 border-b border-line2 py-3.5 last:border-0"
          >
            <div className="flex h-10 w-10 flex-none items-center justify-center rounded-[11px] bg-badge-blue-bg">
              <Icon
                name={isHost ? "building" : "pin"}
                size={19}
                className={isHost ? "text-orange" : "text-blue"}
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[13.5px] font-bold text-ink">{title}</div>
              <div className="mt-px text-[12px] text-sub">{sub}</div>
            </div>
            <Badge label={isHost ? "Host" : "Listing"} kind="blue" />
            <div className="ml-1.5 flex gap-1.5">
              <button
                type="button"
                aria-label="Approve"
                onClick={() =>
                  isHost
                    ? onApproveHost(d.id, title)
                    : onApproveListing(d.id, title)
                }
                className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-badge-green-bg"
              >
                <Icon
                  name="check"
                  size={16}
                  strokeWidth={2.4}
                  className="text-green"
                />
              </button>
              <button
                type="button"
                aria-label="Reject"
                onClick={() =>
                  isHost
                    ? onRejectHost(d.id, title)
                    : onRemoveListing(d.id, title)
                }
                className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-badge-red-bg"
              >
                <Icon
                  name="x"
                  size={16}
                  strokeWidth={2.4}
                  className="text-red"
                />
              </button>
            </div>
          </div>
        );
      })}
    </>
  );
}
