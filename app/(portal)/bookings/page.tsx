"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Badge,
  Button,
  Card,
  DataTable,
  ErrorState,
  Field,
  FilterDropdown,
  FormInput,
  Icon,
  KpiCard,
  LoadingState,
  NameCell,
  Overlay,
  PageHead,
  Pager,
  SearchBox,
  SectionLabel,
  SegControl,
  TextArea,
} from "@/components/ui";
import { useToast } from "@/components/shell/toast";
import {
  useAddBookingNote,
  useBookingAction,
  useBookingDetail,
  useBookings,
} from "@/lib/query/hooks";
import type { Booking, BookingStatus, Kpi } from "@/lib/data/types";
import { downloadCsv, stripeDashboardUrl } from "@/lib/export";

const PAGE_SIZE = 3;

const BOOKING_KPIS: Kpi[] = [
  {
    label: "Confirmed",
    value: "842",
    delta: "+18",
    up: true,
    icon: "check",
    tint: "#DBEAFE",
    iconColor: "blue",
  },
  {
    label: "Active now",
    value: "184",
    delta: null,
    up: true,
    icon: "car",
    tint: "#DCFCE7",
    iconColor: "green",
  },
  {
    label: "Cancelled (30d)",
    value: "76",
    delta: "−9",
    up: true,
    icon: "x",
    tint: "#FEE2E2",
    iconColor: "red",
  },
  {
    label: "Refunded (30d)",
    value: "£842",
    delta: "+4%",
    up: false,
    icon: "pound",
    tint: "#FEF3C7",
    iconColor: "amber",
  },
];

const STATUS_OPTIONS = [
  "All statuses",
  "Active",
  "Confirmed",
  "Completed",
  "Refunded",
  "Cancelled",
  "Disputed",
];

const INPUT_CLASS =
  "rounded-lg border border-line bg-card px-3 py-[8px] text-[13.5px] font-bold text-ink outline-none placeholder:text-faint focus:border-blue";

/** "£24.00" / "−£24.00" → 24 */
function parseMoney(s: string): number {
  const n = parseFloat(s.replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

function fmtMoney(n: number): string {
  return `£${n.toFixed(2)}`;
}

export default function BookingsPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <BookingsInner />
    </Suspense>
  );
}

function BookingsInner() {
  const toast = useToast();
  const searchParams = useSearchParams();
  // Deep link: /bookings?ref=PR-1234 pre-fills the search and opens the drawer.
  const [deepRef] = useState(() => searchParams.get("ref"));
  const [search, setSearch] = useState(deepRef ?? "");
  const [status, setStatus] = useState("All statuses");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [host, setHost] = useState("");
  const [page, setPage] = useState(0);
  const [activeRef, setActiveRef] = useState<string | null>(deepRef);

  const bookings = useBookings({
    search,
    filter: {
      status: status as BookingStatus | "All statuses",
      from: from || undefined,
      to: to || undefined,
      host: host || undefined,
    },
    page,
    pageSize: PAGE_SIZE,
  });

  const anyFilter =
    !!search || status !== "All statuses" || !!from || !!to || !!host;

  const clearFilters = () => {
    setSearch("");
    setStatus("All statuses");
    setFrom("");
    setTo("");
    setHost("");
    setPage(0);
  };

  const exportCsv = () => {
    const rows = bookings.data?.items ?? [];
    downloadCsv(
      "bookings.csv",
      ["Ref", "Driver", "Host", "Space", "Time", "Status", "Amount"],
      rows.map((b) => [
        b.ref,
        b.driver,
        b.host ?? "",
        b.space,
        b.time,
        b.status,
        b.amount,
      ]),
    );
    toast("Bookings exported to CSV");
  };

  return (
    <div>
      <PageHead
        title="Bookings"
        sub="1,284 active · 38,210 all-time"
        right={
          <Button
            label="Export CSV"
            kind="dark"
            icon={<Icon name="download" size={15} className="text-white" />}
            disabled={!bookings.data}
            onClick={exportCsv}
          />
        }
      />

      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {BOOKING_KPIS.map((kpi) => (
          <KpiCard key={kpi.label} kpi={kpi} />
        ))}
      </div>

      <Card>
        <div className="flex flex-wrap items-center gap-3 border-b border-line2 px-5 py-3.5">
          <div className="flex min-w-[220px] flex-1">
            <SearchBox
              value={search}
              onChange={(v) => {
                setSearch(v);
                setPage(0);
              }}
              placeholder="Search booking ref, driver or space"
            />
          </div>
          <FilterDropdown
            value={status}
            options={STATUS_OPTIONS}
            onSelect={(v) => {
              setStatus(v);
              setPage(0);
            }}
          />
          <input
            type="text"
            value={host}
            placeholder="Host"
            aria-label="Filter by host"
            onChange={(e) => {
              setHost(e.target.value);
              setPage(0);
            }}
            className={`${INPUT_CLASS} w-[150px]`}
          />
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={from}
              max={to || undefined}
              aria-label="From date"
              onChange={(e) => {
                setFrom(e.target.value);
                setPage(0);
              }}
              className={INPUT_CLASS}
            />
            <span className="text-[12.5px] font-semibold text-faint">to</span>
            <input
              type="date"
              value={to}
              min={from || undefined}
              aria-label="To date"
              onChange={(e) => {
                setTo(e.target.value);
                setPage(0);
              }}
              className={INPUT_CLASS}
            />
          </div>
          {anyFilter ? (
            <button
              type="button"
              onClick={clearFilters}
              className="text-[13px] font-bold text-blue hover:underline"
            >
              Clear
            </button>
          ) : null}
        </div>

        {bookings.isPending ? (
          <LoadingState />
        ) : bookings.isError ? (
          <ErrorState onRetry={() => bookings.refetch()} />
        ) : (
          <>
            <DataTable
              columns={[
                { label: "Ref" },
                { label: "Driver", flex: 1.6 },
                { label: "Host", flex: 1.3 },
                { label: "Space", flex: 1.6 },
                { label: "Time", flex: 1.5 },
                { label: "Status" },
                { label: "Amount", right: true },
                { label: "", right: true, flex: 1.3 },
              ]}
              emptyLabel="No bookings match your filters"
              rows={bookings.data.items.map((b) => [
                b.ref,
                <NameCell
                  key="driver"
                  initials={b.initials}
                  name={b.driver}
                  color={b.color}
                />,
                b.host ?? "—",
                b.space,
                b.time,
                <Badge key="status" label={b.status} kind={b.kind} />,
                <b key="amount">{b.amount}</b>,
                <Button
                  key="manage"
                  label="Manage"
                  sm
                  onClick={() => setActiveRef(b.ref)}
                />,
              ])}
            />
            <Pager
              total={bookings.data.total}
              page={bookings.data.page}
              pageSize={PAGE_SIZE}
              onPage={setPage}
            />
          </>
        )}
      </Card>

      {activeRef ? (
        <BookingDrawer
          bookingRef={activeRef}
          onClose={() => setActiveRef(null)}
          onToast={toast}
        />
      ) : null}
    </div>
  );
}

type RefundMode = "refund" | "cancelAndRefund";

function BookingDrawer({
  bookingRef,
  onClose,
  onToast,
}: {
  bookingRef: string;
  onClose: () => void;
  onToast: (msg: string) => void;
}) {
  const detail = useBookingDetail(bookingRef);
  const action = useBookingAction();
  const addNote = useAddBookingNote();
  const [note, setNote] = useState("");
  const [refundMode, setRefundMode] = useState<RefundMode | null>(null);

  const booking = detail.data?.booking;

  const run = (
    arg: Parameters<typeof action.mutate>[0],
    msg: string,
    close = true,
  ) =>
    action.mutate(arg, {
      onSuccess: () => {
        if (close) onClose();
        onToast(msg);
      },
    });

  const footer = booking ? (
    <div className="flex w-full flex-wrap justify-end gap-2.5">
      <Button
        label="Modify times"
        onClick={() => {
          onClose();
          onToast(`${bookingRef} updated`);
        }}
      />
      {booking.status !== "Disputed" ? (
        <Button
          label="Mark as disputed"
          disabled={action.isPending}
          icon={<Icon name="flag" size={14} className="text-orange" />}
          onClick={() =>
            run(
              { ref: bookingRef, action: "markDisputed" },
              `${bookingRef} marked as disputed`,
              false,
            )
          }
        />
      ) : null}
      <Button
        label="Cancel booking"
        disabled={action.isPending}
        onClick={() =>
          run({ ref: bookingRef, action: "cancel" }, `${bookingRef} cancelled`)
        }
      />
      <Button
        label="Cancel + refund"
        kind="red"
        disabled={action.isPending}
        onClick={() => setRefundMode("cancelAndRefund")}
      />
      <Button
        label="Refund…"
        kind="redSolid"
        disabled={action.isPending}
        icon={<Icon name="rotate" size={15} className="text-white" />}
        onClick={() => setRefundMode("refund")}
      />
    </div>
  ) : undefined;

  return (
    <>
      <Overlay
        kind="drawer"
        title={`Booking ${bookingRef}`}
        sub={booking?.driver}
        onClose={onClose}
        footer={footer}
      >
        {detail.isPending ? (
          <LoadingState />
        ) : detail.isError || !booking ? (
          <ErrorState onRetry={() => detail.refetch()} />
        ) : (
          <DrawerBody
            booking={booking}
            stripePaymentIntent={detail.data.stripePaymentIntent}
            refundedAmount={detail.data.refundedAmount}
            messages={detail.data.messages}
            notes={detail.data.notes}
            note={note}
            onNoteChange={setNote}
            notePending={addNote.isPending}
            onAddNote={() =>
              addNote.mutate(
                { ref: bookingRef, text: note.trim() },
                {
                  onSuccess: () => {
                    setNote("");
                    onToast("Note added");
                  },
                },
              )
            }
            resolvePending={action.isPending}
            onResolve={(outcome) =>
              run(
                { ref: bookingRef, action: "resolveDispute", outcome },
                `Dispute on ${bookingRef} resolved · ${outcome.toLowerCase()}`,
              )
            }
          />
        )}
      </Overlay>

      {refundMode && booking ? (
        <RefundModal
          booking={booking}
          alreadyRefunded={parseMoney(detail.data?.refundedAmount ?? "£0")}
          mode={refundMode}
          pending={action.isPending}
          onClose={() => setRefundMode(null)}
          onConfirm={(refund, amountLabel) =>
            action.mutate(
              { ref: bookingRef, action: refundMode, refund },
              {
                onSuccess: () => {
                  setRefundMode(null);
                  onClose();
                  onToast(
                    refundMode === "cancelAndRefund"
                      ? `${bookingRef} cancelled and refunded ${amountLabel}`
                      : `${bookingRef} refunded ${amountLabel}`,
                  );
                },
              },
            )
          }
        />
      ) : null}
    </>
  );
}

function DrawerBody({
  booking,
  stripePaymentIntent,
  refundedAmount,
  messages,
  notes,
  note,
  onNoteChange,
  notePending,
  onAddNote,
  resolvePending,
  onResolve,
}: {
  booking: Booking;
  stripePaymentIntent: string;
  refundedAmount: string;
  messages: { from: string; text: string; at: string }[];
  notes: { id: string; author: string; text: string; at: string }[];
  note: string;
  onNoteChange: (v: string) => void;
  notePending: boolean;
  onAddNote: () => void;
  resolvePending: boolean;
  onResolve: (outcome: "Refund driver" | "Pay host") => void;
}) {
  const { ref, status } = booking;
  const checkedIn = status === "Active" || status === "Completed";
  const completed = status === "Completed";

  const steps = [
    {
      label: "Confirmed",
      time: "Booked & paid · 09:42",
      done: true,
      last: false,
    },
    {
      label: "Checked in at gate",
      time: "10:12 · QR redeemed",
      done: checkedIn,
      last: false,
    },
    {
      label: "Completed",
      time: completed ? "14:03" : "In progress",
      done: completed,
      last: true,
    },
  ];

  return (
    <>
      <div className="mb-[18px] flex items-center justify-between gap-3">
        <div>
          <div className="text-[20px] font-black tracking-[-.5px] text-ink">
            {ref}
          </div>
          <div className="mt-0.5 text-[13px] text-sub">
            {booking.space} · {booking.time}
          </div>
        </div>
        <Badge label={status} kind={booking.kind} />
      </div>

      {status === "Disputed" ? (
        <div className="mb-[18px] rounded-xl bg-badge-orange-bg p-3.5">
          <div className="flex gap-2.5">
            <Icon
              name="alert"
              size={18}
              className="flex-none text-badge-orange-fg"
            />
            <div className="text-[12.5px] font-semibold leading-relaxed text-badge-orange-fg">
              This booking is under dispute. Review the messages and notes, then
              resolve it in favour of the driver or the host.
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              label="Resolve: refund driver"
              sm
              disabled={resolvePending}
              onClick={() => onResolve("Refund driver")}
            />
            <Button
              label="Resolve: pay host"
              sm
              disabled={resolvePending}
              onClick={() => onResolve("Pay host")}
            />
          </div>
        </div>
      ) : null}

      <div className="flex flex-wrap gap-x-2.5">
        <Field label="Driver" value={booking.driver} />
        <Field label="Host" value={booking.host ?? "—"} />
      </div>
      <div className="flex flex-wrap gap-x-2.5">
        <Field label="Amount" value={booking.amount} />
        <Field label="Refunded so far" value={refundedAmount} />
      </div>
      <Field
        label="Stripe PaymentIntent"
        value={
          <div className="flex items-center justify-between gap-3">
            <span className="truncate font-mono text-[13px]">
              {stripePaymentIntent}
            </span>
            <a
              href={stripeDashboardUrl(stripePaymentIntent)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex flex-none items-center gap-1 text-[12.5px] font-bold text-blue hover:underline"
            >
              Open in Stripe
              <Icon name="external" size={13} className="text-blue" />
            </a>
          </div>
        }
      />

      <div className="mt-1">
        <SectionLabel>Status timeline</SectionLabel>
      </div>

      <div className="mb-[18px] py-1">
        {steps.map((s) => (
          <div
            key={s.label}
            className="flex gap-[13px]"
            style={{ paddingBottom: s.last ? 0 : 16 }}
          >
            <div className="flex flex-col items-center">
              <div
                className="flex h-5 w-5 flex-none items-center justify-center rounded-full"
                style={{ background: s.done ? "var(--green)" : "#E5E7EB" }}
              >
                {s.done ? (
                  <Icon
                    name="check"
                    size={12}
                    strokeWidth={3}
                    className="text-white"
                  />
                ) : null}
              </div>
              {s.last ? null : (
                <div
                  className="mt-0.5 w-0.5 flex-1"
                  style={{ background: s.done ? "var(--green)" : "#E5E7EB" }}
                />
              )}
            </div>
            <div>
              <div className="text-[13.5px] font-bold text-ink">{s.label}</div>
              <div className="mt-px text-[12px] text-sub">{s.time}</div>
            </div>
          </div>
        ))}
      </div>

      <SectionLabel>Messages</SectionLabel>
      <div className="mb-[18px] flex flex-col gap-2">
        {messages.length === 0 ? (
          <div className="text-[13px] text-faint">No messages</div>
        ) : (
          messages.map((m, i) => {
            const fromDriver = m.from === booking.driver;
            return (
              <div
                key={`${m.at}-${i}`}
                className={`max-w-[85%] rounded-xl px-3 py-2 ${
                  fromDriver ? "self-start bg-bg" : "self-end bg-badge-blue-bg"
                }`}
              >
                <div
                  className={`text-[11.5px] font-bold ${
                    fromDriver ? "text-sub" : "text-badge-blue-fg opacity-80"
                  }`}
                >
                  {m.from} · {m.at}
                </div>
                <div
                  className={`mt-0.5 text-[13px] font-semibold ${
                    fromDriver ? "text-ink" : "text-badge-blue-fg"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            );
          })
        )}
      </div>

      <SectionLabel>Admin notes</SectionLabel>
      {notes.length ? (
        <div className="mb-3 flex flex-col gap-2">
          {notes.map((n) => (
            <div
              key={n.id}
              className="rounded-lg border border-line2 px-3 py-2"
            >
              <div className="text-[11.5px] font-bold text-sub">
                {n.author} · {n.at}
              </div>
              <div className="mt-0.5 text-[13px] font-semibold text-ink">
                {n.text}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mb-3 text-[13px] text-faint">No notes yet</div>
      )}
      <TextArea
        rows={3}
        value={note}
        placeholder="Add an internal note (visible to staff only)"
        onChange={(e) => onNoteChange(e.target.value)}
      />
      <div className="flex justify-end">
        <Button
          label="Add note"
          sm
          kind="dark"
          icon={<Icon name="note" size={13} className="text-white" />}
          disabled={!note.trim() || notePending}
          onClick={onAddNote}
        />
      </div>
    </>
  );
}

function RefundModal({
  booking,
  alreadyRefunded,
  mode,
  pending,
  onClose,
  onConfirm,
}: {
  booking: Booking;
  /** Already refunded (£) — only the remainder can be refunded. */
  alreadyRefunded: number;
  mode: RefundMode;
  pending: boolean;
  onClose: () => void;
  onConfirm: (
    refund: { amount?: string; reason: string },
    amountLabel: string,
  ) => void;
}) {
  // Remaining refundable balance, not the original booking total.
  const total = Math.max(0, parseMoney(booking.amount) - alreadyRefunded);
  const [type, setType] = useState("Full refund");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const partial = type === "Partial refund";
  const amountNum = Number(amount);
  const amountValid =
    !partial || (amount !== "" && amountNum > 0 && amountNum <= total);

  return (
    <Overlay
      kind="modal"
      title={mode === "cancelAndRefund" ? "Cancel + refund" : "Refund booking"}
      sub={`${booking.ref} · ${booking.driver} · ${booking.amount}`}
      onClose={onClose}
      footer={
        <div className="flex w-full flex-wrap gap-2.5">
          <Button label="Cancel" onClick={onClose} />
          <div className="flex-1" />
          <Button
            label={
              mode === "cancelAndRefund" ? "Cancel and refund" : "Issue refund"
            }
            kind="redSolid"
            disabled={!amountValid || !reason.trim() || pending}
            onClick={() =>
              onConfirm(
                {
                  amount: partial ? amountNum.toFixed(2) : undefined,
                  reason: reason.trim(),
                },
                fmtMoney(partial ? amountNum : total),
              )
            }
          />
        </div>
      }
    >
      <div className="mb-3.5">
        <SegControl
          options={["Full refund", "Partial refund"]}
          value={type}
          onChange={setType}
        />
      </div>
      {partial ? (
        <FormInput
          label={`Amount (max ${fmtMoney(total)})`}
          type="number"
          min={0.01}
          max={total}
          step="0.01"
          value={amount}
          placeholder="0.00"
          onChange={(e) => setAmount(e.target.value)}
        />
      ) : (
        <div className="mb-3.5 text-[13px] font-semibold text-sub">
          The driver will be refunded the full {fmtMoney(total)}.
        </div>
      )}
      <TextArea
        label="Reason"
        rows={3}
        value={reason}
        placeholder="Why is this booking being refunded?"
        onChange={(e) => setReason(e.target.value)}
      />
    </Overlay>
  );
}
