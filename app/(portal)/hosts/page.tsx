"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardTitle,
  DataTable,
  EmptyState,
  ErrorState,
  Icon,
  LoadingState,
  NameCell,
  Overlay,
  PageHead,
  PillTabs,
  ProgressBar,
  ReasonDialog,
  SectionLabel,
} from "@/components/ui";
import type { IconName } from "@/components/ui/icon";
import { useToast } from "@/components/shell/toast";
import {
  useApproveHost,
  useHostDetail,
  useHostQueue,
  useRejectHost,
  useRequestHostInfo,
  useSetHostStatus,
  useVerifiedHosts,
} from "@/lib/query/hooks";
import type { HostApplication, HostDetail } from "@/lib/data/types";

const CHECKLIST: { key: keyof HostApplication["docs"]; label: string }[] = [
  { key: "id", label: "Photo ID verified" },
  { key: "addr", label: "Address confirmed" },
  { key: "bank", label: "Bank account" },
  { key: "terms", label: "Terms accepted" },
];

const DOCS: {
  key: keyof HostApplication["docs"];
  icon: IconName;
  label: string;
}[] = [
  { key: "id", icon: "id", label: "Government photo ID" },
  { key: "addr", icon: "pin", label: "Proof of address" },
  { key: "bank", icon: "bank", label: "Bank account details" },
  { key: "terms", icon: "shield", label: "Host terms acceptance" },
];

const REJECT_PRESETS = [
  "ID document unreadable",
  "Address doesn't match ID",
  "Bank account name mismatch",
  "Duplicate account",
];

const INFO_PRESETS = [
  "Please upload a clearer photo ID",
  "Please provide a recent proof of address",
  "Please confirm your bank account holder name",
];

type Target = { id: string; name: string };

export default function HostsPage() {
  const toast = useToast();
  const router = useRouter();
  const queue = useHostQueue();
  const verified = useVerifiedHosts();
  const approveHost = useApproveHost();
  const rejectHost = useRejectHost();
  const requestInfo = useRequestHostInfo();
  const [tab, setTab] = useState("queue");
  const [docsHost, setDocsHost] = useState<HostApplication | null>(null);
  const [rejectTarget, setRejectTarget] = useState<Target | null>(null);
  const [infoTarget, setInfoTarget] = useState<Target | null>(null);
  const [manageId, setManageId] = useState<string | null>(null);

  const approve = (id: string, name: string) => {
    approveHost.mutate(id, {
      onSuccess: () => {
        toast(`${name} approved as host`);
        setDocsHost(null);
      },
    });
  };
  const reject = (reason: string) => {
    if (!rejectTarget) return;
    const { id, name } = rejectTarget;
    rejectHost.mutate(
      { id, reason },
      {
        onSuccess: () => {
          toast(`${name} rejected`);
          setRejectTarget(null);
          setDocsHost(null);
        },
      },
    );
  };
  const sendInfoRequest = (message: string) => {
    if (!infoTarget) return;
    const { id, name } = infoTarget;
    requestInfo.mutate(
      { id, message },
      {
        onSuccess: () => {
          toast(`Request sent to ${name}`);
          setInfoTarget(null);
        },
      },
    );
  };

  const queueLen = queue.data?.length ?? 0;

  return (
    <div>
      <PageHead
        title="Hosts"
        sub={`312 active · ${queueLen} pending verification`}
        right={
          <Button
            label="Verification settings"
            icon={<Icon name="settings" size={15} className="text-sub" />}
            onClick={() => router.push("/platform")}
          />
        }
      />

      <PillTabs
        active={tab}
        onChange={setTab}
        tabs={[
          { key: "queue", label: `KYC queue (${queueLen})` },
          { key: "all", label: "All hosts" },
        ]}
      />

      {tab === "queue" ? (
        queue.isPending ? (
          <Card className="mb-6">
            <LoadingState />
          </Card>
        ) : queue.isError ? (
          <Card className="mb-6">
            <ErrorState onRetry={() => queue.refetch()} />
          </Card>
        ) : queue.data.length === 0 ? (
          <Card className="mb-6">
            <div className="px-7 py-7 text-center text-[13.5px] font-semibold text-faint">
              Queue clear — no hosts awaiting verification
            </div>
          </Card>
        ) : (
          <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {queue.data.map((host) => (
              <Card key={host.id}>
                <div className="p-[18px]">
                  <div className="flex items-center gap-3">
                    <Avatar initials={host.initials} color={host.color} />
                    <div className="min-w-0 flex-1">
                      <div className="text-[15px] font-extrabold text-ink">
                        {host.name}
                      </div>
                      <div className="mt-px text-[12.5px] text-sub">
                        {host.place}
                      </div>
                    </div>
                    <Badge label="Pending" kind="amber" />
                  </div>

                  <div className="my-4 flex flex-wrap gap-x-3.5 gap-y-3 border-y border-line2 py-3.5">
                    {CHECKLIST.map((item) => {
                      const done = host.docs[item.key];
                      return (
                        <div
                          key={item.key}
                          className={`flex items-center gap-2 text-[12.5px] font-semibold ${
                            done ? "text-ink" : "text-faint"
                          }`}
                        >
                          <span
                            className={`flex h-5 w-5 items-center justify-center rounded-full ${
                              done ? "bg-badge-green-bg" : "bg-line"
                            }`}
                          >
                            {done ? (
                              <Icon
                                name="check"
                                size={12}
                                strokeWidth={3}
                                className="text-green"
                              />
                            ) : null}
                          </span>
                          {item.label}
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <Button
                      label="Approve host"
                      kind="green"
                      icon={
                        <Icon
                          name="check"
                          size={15}
                          strokeWidth={2.4}
                          className="text-white"
                        />
                      }
                      onClick={() => approve(host.id, host.name)}
                    />
                    <Button
                      label="Reject"
                      kind="red"
                      onClick={() =>
                        setRejectTarget({ id: host.id, name: host.name })
                      }
                    />
                    <Button
                      label="Request info"
                      icon={<Icon name="send" size={15} className="text-sub" />}
                      onClick={() =>
                        setInfoTarget({ id: host.id, name: host.name })
                      }
                    />
                    <Button
                      label="View documents"
                      icon={<Icon name="eye" size={15} className="text-sub" />}
                      onClick={() => setDocsHost(host)}
                    />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )
      ) : (
        <Card>
          <CardTitle title="Verified hosts" />
          {verified.isPending ? (
            <LoadingState />
          ) : verified.isError ? (
            <ErrorState onRetry={() => verified.refetch()} />
          ) : (
            <DataTable
              columns={[
                { label: "Host", flex: 2.2 },
                { label: "Spaces" },
                { label: "Earnings (MTD)", flex: 1.2 },
                { label: "Rating" },
                { label: "Status" },
                { label: "", right: true },
              ]}
              emptyLabel="No verified hosts"
              rows={verified.data.map((h) => [
                <NameCell
                  key="host"
                  initials={h.initials}
                  name={h.name}
                  color={h.color}
                />,
                h.spaces,
                <b key="earn">{h.earnings}</b>,
                `${h.rating} ★`,
                <Badge
                  key="status"
                  label={h.status}
                  kind={h.status === "Verified" ? "green" : "red"}
                />,
                <Button
                  key="manage"
                  label="Manage"
                  sm
                  onClick={() => setManageId(h.id)}
                />,
              ])}
            />
          )}
        </Card>
      )}

      {docsHost ? (
        <Overlay
          kind="drawer"
          title="Host verification"
          sub={docsHost.name}
          onClose={() => setDocsHost(null)}
          footer={
            <div className="flex w-full flex-wrap gap-2.5">
              <Button
                label="Reject"
                kind="red"
                onClick={() =>
                  setRejectTarget({ id: docsHost.id, name: docsHost.name })
                }
              />
              <Button
                label="Request info"
                onClick={() =>
                  setInfoTarget({ id: docsHost.id, name: docsHost.name })
                }
              />
              <div className="flex-1" />
              <Button
                label="Approve host"
                kind="green"
                icon={
                  <Icon
                    name="check"
                    size={15}
                    strokeWidth={2.4}
                    className="text-white"
                  />
                }
                onClick={() => approve(docsHost.id, docsHost.name)}
              />
            </div>
          }
        >
          <div className="mb-5 flex items-center gap-3.5">
            <Avatar
              initials={docsHost.initials}
              color={docsHost.color}
              size={48}
            />
            <div>
              <div className="text-[16px] font-extrabold text-ink">
                {docsHost.name}
              </div>
              <div className="mt-0.5 text-[13px] text-sub">
                {docsHost.place}
              </div>
            </div>
          </div>

          <div className="mb-5 flex items-center gap-3 rounded-xl border border-line p-3.5">
            <Icon name="shield" size={18} className="flex-none text-blue" />
            <div className="flex-1 text-[13.5px] font-bold text-ink">
              Stripe KYC status
            </div>
            {Object.values(docsHost.docs).every(Boolean) ? (
              <Badge label="Verified" kind="green" />
            ) : (
              <Badge label="Action required" kind="amber" />
            )}
          </div>

          <SectionLabel>Verification documents</SectionLabel>

          {DOCS.map((d) => {
            const done = docsHost.docs[d.key];
            return (
              <div
                key={d.key}
                className="mb-2.5 flex items-center gap-3.5 rounded-xl border border-line p-3.5"
              >
                <div className="flex h-[46px] w-[46px] flex-none items-center justify-center rounded-[10px] bg-badge-blue-bg">
                  <Icon name={d.icon} size={22} className="text-blue" />
                </div>
                <div className="flex-1">
                  <div className="text-[14px] font-bold text-ink">
                    {d.label}
                  </div>
                  <div className="mt-px text-[12px] text-sub">
                    {done
                      ? "Uploaded · auto-checks passed"
                      : "Not provided yet"}
                  </div>
                </div>
                {done ? (
                  <Button
                    label="View"
                    sm
                    icon={<Icon name="eye" size={13} className="text-sub" />}
                    onClick={() => toast("Opening document")}
                  />
                ) : (
                  <Badge label="Missing" kind="amber" />
                )}
              </div>
            );
          })}

          <div className="mt-1.5 flex gap-2.5 rounded-xl bg-badge-amber-bg p-3.5">
            <Icon name="alert" size={18} className="flex-none text-amber" />
            <div className="text-[12.5px] font-semibold leading-[1.5] text-badge-amber-fg">
              Identity and address auto-verified. Confirm the bank account
              holder name matches before approving.
            </div>
          </div>
        </Overlay>
      ) : null}

      {manageId ? (
        <HostDetailDrawer
          id={manageId}
          onClose={() => setManageId(null)}
          onViewListings={() => router.push("/listings")}
        />
      ) : null}

      {rejectTarget ? (
        <ReasonDialog
          title="Reject host"
          sub={rejectTarget.name}
          confirmLabel="Reject host"
          presets={REJECT_PRESETS}
          pending={rejectHost.isPending}
          onConfirm={reject}
          onClose={() => setRejectTarget(null)}
        />
      ) : null}

      {infoTarget ? (
        <ReasonDialog
          title="Request more information"
          sub={infoTarget.name}
          confirmLabel="Send request"
          danger={false}
          presets={INFO_PRESETS}
          placeholder="What does the host need to provide?"
          pending={requestInfo.isPending}
          onConfirm={sendInfoRequest}
          onClose={() => setInfoTarget(null)}
        />
      ) : null}
    </div>
  );
}

function HostDetailDrawer({
  id,
  onClose,
  onViewListings,
}: {
  id: string;
  onClose: () => void;
  onViewListings: () => void;
}) {
  const toast = useToast();
  const detail = useHostDetail(id);
  const setStatus = useSetHostStatus();
  const d = detail.data;

  const toggleStatus = (dd: HostDetail) => {
    const suspend = dd.host.status === "Verified";
    setStatus.mutate(
      { id: dd.host.id, status: suspend ? "Suspended" : "Verified" },
      {
        onSuccess: () => {
          toast(
            suspend
              ? `${dd.host.name} suspended`
              : `${dd.host.name} reinstated`,
          );
          void detail.refetch();
        },
      },
    );
  };

  return (
    <Overlay
      kind="drawer"
      title="Host details"
      sub={d?.host.name}
      onClose={onClose}
      footer={
        d ? (
          <div className="flex w-full flex-wrap gap-2.5">
            {d.host.status === "Verified" ? (
              <Button
                label="Suspend host"
                kind="red"
                disabled={setStatus.isPending}
                onClick={() => toggleStatus(d)}
              />
            ) : (
              <Button
                label="Reinstate host"
                kind="green"
                disabled={setStatus.isPending}
                onClick={() => toggleStatus(d)}
              />
            )}
            <div className="flex-1" />
            <Button
              label="View listings"
              kind="primary"
              onClick={onViewListings}
            />
          </div>
        ) : undefined
      }
    >
      {detail.isPending ? (
        <LoadingState />
      ) : detail.isError ? (
        <ErrorState onRetry={() => detail.refetch()} />
      ) : (
        <HostDetailBody d={detail.data} />
      )}
    </Overlay>
  );
}

function HostDetailBody({ d }: { d: HostDetail }) {
  const kycKind =
    d.kycStatus === "Verified"
      ? "green"
      : d.kycStatus === "Pending"
        ? "amber"
        : "red";
  return (
    <div>
      <div className="mb-5 flex items-center gap-3.5">
        <Avatar initials={d.host.initials} color={d.host.color} size={48} />
        <div className="min-w-0 flex-1">
          <div className="text-[16px] font-extrabold text-ink">
            {d.host.name}
          </div>
          <div className="mt-0.5 truncate text-[13px] text-sub">{d.email}</div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Badge
              label={d.host.status}
              kind={d.host.status === "Verified" ? "green" : "red"}
            />
            <Badge label={`KYC: ${d.kycStatus}`} kind={kycKind} />
          </div>
        </div>
      </div>

      <SectionLabel>Performance</SectionLabel>
      <div className="mb-5 rounded-xl border border-line p-4">
        <div className="flex items-baseline gap-1">
          <span className="text-[32px] font-extrabold tracking-[-1px] text-ink">
            {d.performanceScore}
          </span>
          <span className="text-[14px] font-bold text-faint">/100</span>
        </div>
        <ProgressBar pct={d.performanceScore} className="mt-2" />
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Metric label="Acceptance rate" value={`${d.acceptanceRate}%`} />
          <Metric label="Cancellation rate" value={`${d.cancellationRate}%`} />
          <Metric label="Response time" value={d.responseTime} />
          <Metric label="Rating" value={`${d.host.rating} ★`} />
        </div>
      </div>

      <SectionLabel>Listings</SectionLabel>
      <div className="mb-5 rounded-xl border border-line">
        {d.listings.length === 0 ? (
          <EmptyState title="No listings yet" />
        ) : (
          d.listings.map((name, i) => (
            <div
              key={name}
              className={`flex items-center gap-2.5 px-3.5 py-3 text-[13.5px] font-bold text-ink ${
                i > 0 ? "border-t border-line" : ""
              }`}
            >
              <Icon name="pin" size={15} className="text-blue" />
              {name}
            </div>
          ))
        )}
      </div>

      <SectionLabel>Payout history</SectionLabel>
      <div className="rounded-xl border border-line">
        <DataTable
          columns={[
            { label: "Date", flex: 1.4 },
            { label: "Amount" },
            { label: "Status", right: true },
          ]}
          emptyLabel="No payouts yet"
          rows={d.payouts.map((p) => [
            p.date,
            <b key="amt">{p.amount}</b>,
            <Badge
              key="st"
              label={p.status}
              kind={p.status === "Paid" ? "green" : "amber"}
            />,
          ])}
        />
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[11.5px] font-bold uppercase tracking-[.4px] text-faint">
        {label}
      </div>
      <div className="mt-0.5 text-[15px] font-extrabold text-ink">{value}</div>
    </div>
  );
}
