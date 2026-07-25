"use client";

import { useState } from "react";
import {
  Badge,
  Button,
  Card,
  DataTable,
  ErrorState,
  Field,
  FilterDropdown,
  Icon,
  KpiCard,
  LoadingState,
  NameCell,
  Overlay,
  PageHead,
  Pager,
  SearchBox,
  SectionLabel,
} from "@/components/ui";
import { useToast } from "@/components/shell/toast";
import { useBookingAction, useBookings } from "@/lib/query/hooks";
import type { Booking, BookingStatus, Kpi } from "@/lib/data/types";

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
];

export default function BookingsPage() {
  const toast = useToast();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All statuses");
  const [page, setPage] = useState(0);
  const [active, setActive] = useState<Booking | null>(null);

  const bookings = useBookings({
    search,
    filter: { status: status as BookingStatus | "All statuses" },
    page,
    pageSize: PAGE_SIZE,
  });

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
            onClick={() => toast("Bookings exported to CSV")}
          />
        }
      />

      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {BOOKING_KPIS.map((kpi) => (
          <KpiCard key={kpi.label} kpi={kpi} />
        ))}
      </div>

      <Card>
        <div className="flex gap-3 border-b border-line2 px-5 py-3.5">
          <SearchBox
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(0);
            }}
            placeholder="Search booking ref, driver or space"
          />
          <FilterDropdown
            value={status}
            options={STATUS_OPTIONS}
            onSelect={(v) => {
              setStatus(v);
              setPage(0);
            }}
          />
          <Button
            label="Date range"
            icon={<Icon name="clock" size={14} className="text-sub" />}
            onClick={() => toast("Date range filter")}
          />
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
                b.space,
                b.time,
                <Badge key="status" label={b.status} kind={b.kind} />,
                <b key="amount">{b.amount}</b>,
                <Button
                  key="manage"
                  label="Manage"
                  sm
                  onClick={() => setActive(b)}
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

      {active ? (
        <BookingDrawer
          booking={active}
          onClose={() => setActive(null)}
          onToast={toast}
        />
      ) : null}
    </div>
  );
}

function BookingDrawer({
  booking,
  onClose,
  onToast,
}: {
  booking: Booking;
  onClose: () => void;
  onToast: (msg: string) => void;
}) {
  const action = useBookingAction();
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
    <Overlay
      kind="drawer"
      title={`Booking ${ref}`}
      sub={booking.driver}
      onClose={onClose}
      footer={
        <div className="flex w-full justify-end gap-2.5">
          <Button
            label="Modify times"
            onClick={() => {
              onClose();
              onToast(`${ref} updated`);
            }}
          />
          <Button
            label="Cancel booking"
            onClick={() =>
              action.mutate(
                { ref, action: "cancel" },
                {
                  onSuccess: () => {
                    onClose();
                    onToast(`${ref} cancelled`);
                  },
                },
              )
            }
          />
          <Button
            label="Force refund"
            kind="redSolid"
            icon={<Icon name="rotate" size={15} className="text-white" />}
            onClick={() =>
              action.mutate(
                { ref, action: "refund" },
                {
                  onSuccess: () => {
                    onClose();
                    onToast(`${ref} refunded`);
                  },
                },
              )
            }
          />
        </div>
      }
    >
      <div className="mb-[18px] flex items-center justify-between">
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

      <div className="mb-[18px] flex gap-2.5">
        <Field label="Driver" value={booking.driver} />
        <Field label="Amount" value={booking.amount} />
      </div>

      <SectionLabel>Status timeline</SectionLabel>

      <div className="py-1">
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
    </Overlay>
  );
}
