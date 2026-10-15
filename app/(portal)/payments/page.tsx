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
  FilterDropdown,
  FormInput,
  Icon,
  KpiCard,
  LoadingState,
  NameCell,
  Overlay,
  PageHead,
  PillTabs,
  Switch,
  TextArea,
} from "@/components/ui";
import { useToast } from "@/components/shell/toast";
import {
  usePayouts,
  useProcessPayouts,
  useReconciliation,
  useRefundTransaction,
  useResolveMismatch,
  useTransactions,
} from "@/lib/query/hooks";
import type { Kpi, Transaction, TransactionStatus } from "@/lib/data/types";
import { downloadCsv, stripeDashboardUrl } from "@/lib/export";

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

const STATUS_OPTIONS = ["All statuses", "Settled", "Processed", "Failed"];

const INPUT_CLASS =
  "rounded-lg border border-line bg-card px-3 py-[8px] text-[13.5px] font-bold text-ink outline-none focus:border-blue";

type Tab = "transactions" | "reconciliation" | "payouts";

/** "£24.00" / "−£24.00" → 24 */
function parseMoney(s: string): number {
  const n = parseFloat(s.replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

function StripeLink({ id }: { id?: string }) {
  if (!id) return <span className="text-faint">—</span>;
  return (
    <a
      href={stripeDashboardUrl(id)}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1 text-[12.5px] font-bold text-blue hover:underline"
    >
      Stripe
      <Icon name="external" size={12} className="text-blue" />
    </a>
  );
}

export default function PaymentsPage() {
  const toast = useToast();
  const [tab, setTab] = useState<Tab>("transactions");
  const [payoutsOpen, setPayoutsOpen] = useState(false);
  const reconciliation = useReconciliation();
  const processPayouts = useProcessPayouts();

  const unresolved = reconciliation.data?.filter((r) => !r.resolved).length;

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

      <PillTabs
        tabs={[
          { key: "transactions", label: "Transactions" },
          {
            key: "reconciliation",
            label:
              unresolved === undefined
                ? "Reconciliation"
                : `Reconciliation (${unresolved} unresolved)`,
          },
          { key: "payouts", label: "Payouts" },
        ]}
        active={tab}
        onChange={(k) => setTab(k as Tab)}
      />

      {tab === "transactions" ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
          <div className="min-w-0 lg:col-span-3">
            <TransactionsCard onToast={toast} />
          </div>
          <div className="min-w-0 lg:col-span-2">
            <PayoutsCard />
          </div>
        </div>
      ) : tab === "reconciliation" ? (
        <ReconciliationCard onToast={toast} />
      ) : (
        <PayoutsCard />
      )}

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
                label={processPayouts.isPending ? "Sending…" : "Send £6,372.00"}
                kind="primary"
                disabled={processPayouts.isPending}
                icon={
                  <Icon
                    name="check"
                    size={15}
                    strokeWidth={2.4}
                    className="text-white"
                  />
                }
                onClick={() =>
                  processPayouts.mutate(undefined, {
                    onSuccess: () => {
                      setPayoutsOpen(false);
                      toast("Payout batch of £6,372 sent");
                    },
                  })
                }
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

function TransactionsCard({ onToast }: { onToast: (msg: string) => void }) {
  const [status, setStatus] = useState("All statuses");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [mismatchOnly, setMismatchOnly] = useState(false);
  const [refunding, setRefunding] = useState<Transaction | null>(null);

  const transactions = useTransactions({
    status: status as TransactionStatus | "All statuses",
    from: from || undefined,
    to: to || undefined,
    mismatchOnly: mismatchOnly || undefined,
  });

  const exportCsv = () => {
    const rows = transactions.data ?? [];
    downloadCsv(
      "transactions.csv",
      [
        "Txn",
        "Booking",
        "Type",
        "Method",
        "Status",
        "Amount",
        "Fee",
        "Payout",
        "Refunded",
        "Stripe id",
        "Date",
        "Mismatch",
      ],
      rows.map((tx) => [
        tx.id,
        tx.bookingRef ?? "",
        tx.type,
        tx.method,
        tx.status,
        tx.amount,
        tx.fee ?? "",
        tx.payoutStatus ?? "",
        tx.refunded ?? "",
        tx.stripeId ?? "",
        tx.date ?? "",
        tx.mismatch ? "Yes" : "",
      ]),
    );
    onToast("Transactions exported to CSV");
  };

  return (
    <Card>
      <CardTitle
        title="Transactions"
        right={
          <Button
            label="Export CSV"
            sm
            disabled={!transactions.data}
            icon={<Icon name="download" size={13} className="text-sub" />}
            onClick={exportCsv}
          />
        }
      />
      <div className="flex flex-wrap items-center gap-3 border-b border-line2 px-5 py-3.5">
        <FilterDropdown
          value={status}
          options={STATUS_OPTIONS}
          onSelect={setStatus}
        />
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={from}
            max={to || undefined}
            aria-label="From date"
            onChange={(e) => setFrom(e.target.value)}
            className={INPUT_CLASS}
          />
          <span className="text-[12.5px] font-semibold text-faint">to</span>
          <input
            type="date"
            value={to}
            min={from || undefined}
            aria-label="To date"
            onChange={(e) => setTo(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <label className="flex items-center gap-2 text-[13px] font-bold text-ink">
          <Switch
            on={mismatchOnly}
            onToggle={() => setMismatchOnly((v) => !v)}
            label="Stripe mismatches only"
          />
          Stripe mismatches only
        </label>
      </div>

      {transactions.isPending ? (
        <LoadingState />
      ) : transactions.isError ? (
        <ErrorState onRetry={() => transactions.refetch()} />
      ) : (
        <DataTable
          columns={[
            { label: "Txn", flex: 1.3 },
            { label: "Booking" },
            { label: "Type" },
            { label: "Status" },
            { label: "Amount", right: true },
            { label: "Fee", right: true },
            { label: "Payout" },
            { label: "Refunded", right: true },
            { label: "", right: true, flex: 1.4 },
          ]}
          emptyLabel="No transactions match your filters"
          rows={transactions.data.map((tx) => {
            const refundable =
              tx.status === "Settled" &&
              (tx.type === "Booking" || tx.type === "Top-up");
            return [
              <span key="id" className="inline-flex items-center gap-1.5">
                {tx.id}
                {tx.mismatch ? <Badge label="Mismatch" kind="amber" /> : null}
              </span>,
              tx.bookingRef ?? "—",
              tx.type,
              <Badge key="s" label={tx.status} kind={tx.kind} />,
              <b key="a" className={tx.negative ? "text-red" : undefined}>
                {tx.amount}
              </b>,
              tx.fee ?? "—",
              tx.payoutStatus ?? "—",
              tx.refunded ?? "—",
              <span key="act" className="inline-flex items-center gap-2.5">
                <StripeLink id={tx.stripeId} />
                {refundable ? (
                  <Button label="Refund" sm onClick={() => setRefunding(tx)} />
                ) : null}
              </span>,
            ];
          })}
        />
      )}

      {refunding ? (
        <RefundTxnModal
          tx={refunding}
          onClose={() => setRefunding(null)}
          onToast={onToast}
        />
      ) : null}
    </Card>
  );
}

function RefundTxnModal({
  tx,
  onClose,
  onToast,
}: {
  tx: Transaction;
  onClose: () => void;
  onToast: (msg: string) => void;
}) {
  const refund = useRefundTransaction();
  const total = parseMoney(tx.amount) - parseMoney(tx.refunded ?? "£0");
  const [amount, setAmount] = useState(total.toFixed(2));
  const [reason, setReason] = useState("");
  const amountNum = Number(amount);
  const valid =
    amount !== "" && amountNum > 0 && amountNum <= total && !!reason.trim();

  return (
    <Overlay
      kind="modal"
      title="Refund transaction"
      sub={`${tx.id}${tx.bookingRef ? ` · ${tx.bookingRef}` : ""} · ${tx.amount}`}
      onClose={onClose}
      footer={
        <div className="flex w-full flex-wrap gap-2.5">
          <Button label="Cancel" onClick={onClose} />
          <div className="flex-1" />
          <Button
            label="Issue refund"
            kind="redSolid"
            disabled={!valid || refund.isPending}
            onClick={() =>
              refund.mutate(
                {
                  id: tx.id,
                  input: {
                    amount: amountNum.toFixed(2),
                    reason: reason.trim(),
                  },
                },
                {
                  onSuccess: () => {
                    onClose();
                    onToast(`${tx.id} refunded £${amountNum.toFixed(2)}`);
                  },
                },
              )
            }
          />
        </div>
      }
    >
      <FormInput
        label={`Amount (max £${total.toFixed(2)})`}
        type="number"
        min={0.01}
        max={total}
        step="0.01"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
      />
      <TextArea
        label="Reason"
        rows={3}
        value={reason}
        placeholder="Why is this transaction being refunded?"
        onChange={(e) => setReason(e.target.value)}
      />
    </Overlay>
  );
}

function ReconciliationCard({ onToast }: { onToast: (msg: string) => void }) {
  const reconciliation = useReconciliation();
  const resolve = useResolveMismatch();

  const downloadReport = () => {
    downloadCsv(
      "reconciliation-report.csv",
      ["Txn", "Stripe id", "Ledger", "Stripe", "Issue", "Status"],
      (reconciliation.data ?? []).map((r) => [
        r.txn,
        r.stripeId,
        r.ledgerAmount,
        r.stripeAmount,
        r.issue,
        r.resolved ? "Resolved" : "Open",
      ]),
    );
    onToast("Reconciliation report downloaded");
  };

  return (
    <Card>
      <CardTitle
        title="Reconciliation"
        right={
          <Button
            label="Download report"
            sm
            disabled={!reconciliation.data}
            icon={<Icon name="download" size={13} className="text-sub" />}
            onClick={downloadReport}
          />
        }
      />
      <div className="border-b border-line2 px-5 py-3 text-[13px] text-sub">
        Mismatches between the backend ledger and Stripe. Investigate each one
        in Stripe, correct the ledger if needed, then mark it resolved.
      </div>
      {reconciliation.isPending ? (
        <LoadingState />
      ) : reconciliation.isError ? (
        <ErrorState onRetry={() => reconciliation.refetch()} />
      ) : (
        <DataTable
          columns={[
            { label: "Txn" },
            { label: "Stripe id", flex: 1.6 },
            { label: "Ledger", right: true },
            { label: "Stripe", right: true },
            { label: "Issue", flex: 2 },
            { label: "Status" },
            { label: "", right: true, flex: 1.3 },
          ]}
          emptyLabel="No mismatches — the ledger matches Stripe"
          rows={reconciliation.data.map((r) => [
            r.txn,
            <a
              key="sid"
              href={stripeDashboardUrl(r.stripeId)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-mono text-[12.5px] font-semibold text-blue hover:underline"
            >
              {r.stripeId}
              <Icon name="external" size={12} className="text-blue" />
            </a>,
            r.ledgerAmount,
            r.stripeAmount,
            r.issue,
            <Badge
              key="st"
              label={r.resolved ? "Resolved" : "Open"}
              kind={r.resolved ? "green" : "amber"}
            />,
            r.resolved ? (
              <span key="act" className="text-faint">
                —
              </span>
            ) : (
              <Button
                key="act"
                label="Mark resolved"
                sm
                disabled={resolve.isPending}
                onClick={() =>
                  resolve.mutate(r.id, {
                    onSuccess: () => onToast(`${r.txn} marked resolved`),
                  })
                }
              />
            ),
          ])}
        />
      )}
    </Card>
  );
}

function PayoutsCard() {
  const payouts = usePayouts();
  return (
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
          emptyLabel="No upcoming payouts"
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
  );
}
