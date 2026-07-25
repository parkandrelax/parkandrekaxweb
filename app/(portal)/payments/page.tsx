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
  KpiCard,
  LoadingState,
  NameCell,
  Overlay,
  PageHead,
} from "@/components/ui";
import { useToast } from "@/components/shell/toast";
import { usePayouts, useTransactions } from "@/lib/query/hooks";
import type { Kpi } from "@/lib/data/types";

const KPIS: Kpi[] = [
  {
    label: "Gross volume",
    value: "£48,210",
    delta: "+12%",
    up: true,
    icon: "pound",
    tint: "#DCFCE7",
    iconColor: "green",
  },
  {
    label: "Platform commission",
    value: "£7,231",
    delta: "+12%",
    up: true,
    icon: "tag",
    tint: "#DBEAFE",
    iconColor: "blue",
  },
  {
    label: "Pending payouts",
    value: "£12,480",
    delta: null,
    up: true,
    icon: "bank",
    tint: "#FFEDD5",
    iconColor: "orange",
  },
  {
    label: "Refunds (30d)",
    value: "£842",
    delta: "+4%",
    up: false,
    icon: "x",
    tint: "#FEE2E2",
    iconColor: "red",
  },
];

const BATCH = [
  {
    initials: "CP",
    host: "CityPark Group",
    color: "linear-gradient(135deg,#0A84FF,#1D4ED8)",
    amount: "£4,820",
  },
  {
    initials: "JP",
    host: "JetPark Ltd",
    color: "linear-gradient(135deg,#FB923C,#C2410C)",
    amount: "£312",
  },
  {
    initials: "RW",
    host: "Riverside Wharf",
    color: "linear-gradient(135deg,#34D399,#0F766E)",
    amount: "£1,240",
  },
];

export default function PaymentsPage() {
  const toast = useToast();
  const [payoutsOpen, setPayoutsOpen] = useState(false);
  const transactions = useTransactions();
  const payouts = usePayouts();

  return (
    <div>
      <PageHead
        title="Payments & payouts"
        sub="Gross £48,210 · commission £7,231 (15%)"
        right={
          <Button
            label="Process payouts"
            kind="primary"
            icon={<Icon name="bank" size={15} className="text-white" />}
            onClick={() => setPayoutsOpen(true)}
          />
        }
      />

      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {KPIS.map((kpi) => (
          <KpiCard key={kpi.label} kpi={kpi} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <Card>
            <CardTitle
              title="Transactions"
              right={
                <Button
                  label="Filter"
                  sm
                  icon={<Icon name="filter" size={13} className="text-sub" />}
                />
              }
            />
            {transactions.isPending ? (
              <LoadingState />
            ) : transactions.isError ? (
              <ErrorState onRetry={() => transactions.refetch()} />
            ) : (
              <DataTable
                columns={[
                  { label: "Txn" },
                  { label: "Type", flex: 1.2 },
                  { label: "Method", flex: 1.2 },
                  { label: "Status" },
                  { label: "Amount", right: true },
                ]}
                rows={transactions.data.map((tx) => [
                  tx.id,
                  tx.type,
                  tx.method,
                  <Badge key="s" label={tx.status} kind={tx.kind} />,
                  <b key="a" className={tx.negative ? "text-red" : undefined}>
                    {tx.amount}
                  </b>,
                ])}
              />
            )}
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card>
            <CardTitle title="Upcoming payouts" />
            {payouts.isPending ? (
              <LoadingState />
            ) : payouts.isError ? (
              <ErrorState onRetry={() => payouts.refetch()} />
            ) : (
              <DataTable
                columns={[
                  { label: "Host", flex: 1.6 },
                  { label: "Date" },
                  { label: "Amount", right: true },
                ]}
                rows={payouts.data.map((p) => [
                  <NameCell
                    key="h"
                    initials={p.initials}
                    name={p.host}
                    color={p.color}
                  />,
                  p.date,
                  <b key="a">{p.amount}</b>,
                ])}
              />
            )}
          </Card>
        </div>
      </div>

      {payoutsOpen && (
        <Overlay
          kind="modal"
          title="Process payouts"
          sub="Confirm the batch before sending"
          onClose={() => setPayoutsOpen(false)}
          footer={
            <div className="flex w-full gap-2.5">
              <Button label="Cancel" onClick={() => setPayoutsOpen(false)} />
              <Button
                label="Send £6,372.00"
                kind="primary"
                icon={
                  <Icon
                    name="check"
                    size={15}
                    strokeWidth={2.4}
                    className="text-white"
                  />
                }
                onClick={() => {
                  setPayoutsOpen(false);
                  toast("Payout batch of £6,372 sent");
                }}
              />
            </div>
          }
        >
          <div className="px-[22px] py-5">
            <div className="pb-[18px] pt-1.5 text-center">
              <div className="text-[13px] font-semibold text-sub">
                Total batch · 3 hosts
              </div>
              <div className="mt-1 text-[34px] font-black tracking-[-1px] text-ink">
                £6,372.00
              </div>
            </div>
            {BATCH.map((r) => (
              <div
                key={r.host}
                className="flex items-center gap-3 border-b border-line2 py-3"
              >
                <Avatar initials={r.initials} color={r.color} />
                <div className="flex-1 text-[14px] font-bold text-ink">
                  {r.host}
                </div>
                <b>{r.amount}</b>
              </div>
            ))}
            <div className="mt-4 flex gap-2.5 rounded-xl bg-badge-blue-bg p-3.5">
              <Icon name="bank" size={18} className="flex-none text-blue" />
              <div className="text-[12.5px] font-semibold leading-relaxed text-blue">
                Payouts settle to host bank accounts within 1–2 business days
                via Stripe Connect.
              </div>
            </div>
          </div>
        </Overlay>
      )}
    </div>
  );
}
