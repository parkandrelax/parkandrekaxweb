"use client";

import { useState } from "react";
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardTitle,
  DataTable,
  ErrorState,
  Icon,
  LoadingState,
  NameCell,
  Overlay,
  PageHead,
  SectionLabel,
} from "@/components/ui";
import type { IconName } from "@/components/ui/icon";
import { useToast } from "@/components/shell/toast";
import {
  useApproveHost,
  useHostQueue,
  useRejectHost,
  useVerifiedHosts,
} from "@/lib/query/hooks";
import type { HostApplication } from "@/lib/data/types";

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

export default function HostsPage() {
  const toast = useToast();
  const queue = useHostQueue();
  const verified = useVerifiedHosts();
  const approveHost = useApproveHost();
  const rejectHost = useRejectHost();
  const [docsHost, setDocsHost] = useState<HostApplication | null>(null);

  const approve = (id: string, name: string) => {
    approveHost.mutate(id, {
      onSuccess: () => {
        toast(`${name} approved as host`);
        setDocsHost(null);
      },
    });
  };
  const reject = (id: string, name: string) => {
    rejectHost.mutate(id, {
      onSuccess: () => {
        toast(`${name} rejected`);
        setDocsHost(null);
      },
    });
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
            onClick={() => toast("Verification settings coming soon")}
          />
        }
      />

      <div className="mb-3 text-[13px] font-extrabold text-ink">
        Approval queue
      </div>

      {queue.isPending ? (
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
                    onClick={() => reject(host.id, host.name)}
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
      )}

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
                kind={h.status === "Verified" ? "green" : "amber"}
              />,
              <Button
                key="manage"
                label="Manage"
                sm
                onClick={() => toast(`Opening ${h.name}`)}
              />,
            ])}
          />
        )}
      </Card>

      {docsHost ? (
        <Overlay
          kind="drawer"
          title="Host verification"
          sub={docsHost.name}
          onClose={() => setDocsHost(null)}
          footer={
            <>
              <Button
                label="Reject"
                kind="red"
                onClick={() => reject(docsHost.id, docsHost.name)}
              />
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
            </>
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
    </div>
  );
}
