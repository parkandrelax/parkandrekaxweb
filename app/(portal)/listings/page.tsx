"use client";

import { useState } from "react";
import {
  Badge,
  Button,
  Card,
  CardTitle,
  DataTable,
  ErrorState,
  Icon,
  LoadingState,
  PillTabs,
} from "@/components/ui";
import { useToast } from "@/components/shell/toast";
import {
  useListingAction,
  usePendingListings,
  usePublishedListings,
  useReportedListings,
} from "@/lib/query/hooks";
import type { ListingApplication } from "@/lib/data/types";

export default function ListingsPage() {
  const [tab, setTab] = useState("Pending");
  const pending = usePendingListings();
  const pendingCount = pending.data?.length ?? 0;

  return (
    <div>
      <PageHead
        title="Listings"
        sub={`1,047 published · ${pendingCount} awaiting approval`}
      />

      <PillTabs
        active={tab}
        onChange={setTab}
        tabs={[
          { key: "Pending", label: `Pending (${pendingCount})` },
          { key: "Published", label: "Published" },
          { key: "Suspended", label: "Suspended" },
          { key: "Reported", label: "Reported (2)" },
        ]}
      />

      {tab === "Pending" && <PendingTab />}
      {tab === "Published" && <PublishedTab />}
      {tab === "Suspended" && <SuspendedTab />}
      {tab === "Reported" && <ReportedTab />}
    </div>
  );
}

function PageHead({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="mb-[22px]">
      <div className="text-2xl font-extrabold tracking-[-.5px] text-ink">
        {title}
      </div>
      <div className="mt-1 text-[13.5px] text-sub">{sub}</div>
    </div>
  );
}

function PendingTab() {
  const toast = useToast();
  const pending = usePendingListings();
  const approve = useListingAction("approve");
  const hide = useListingAction("hide");
  const remove = useListingAction("remove");

  if (pending.isPending) {
    return (
      <Card>
        <LoadingState />
      </Card>
    );
  }
  if (pending.isError) {
    return (
      <Card>
        <ErrorState onRetry={() => pending.refetch()} />
      </Card>
    );
  }
  if (pending.data.length === 0) {
    return (
      <Card>
        <div className="px-10 py-10 text-center text-[13.5px] font-semibold text-faint">
          No listings awaiting review
        </div>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {pending.data.map((l) => (
        <ModerationCard
          key={l.id}
          listing={l}
          onApprove={() =>
            approve.mutate(l.id, {
              onSuccess: () => toast(`${l.title} published`),
            })
          }
          onHide={() =>
            hide.mutate(l.id, {
              onSuccess: () => toast(`${l.title} hidden`),
            })
          }
          onRemove={() =>
            remove.mutate(l.id, {
              onSuccess: () => toast(`${l.title} removed`),
            })
          }
        />
      ))}
    </div>
  );
}

function ModerationCard({
  listing,
  onApprove,
  onHide,
  onRemove,
}: {
  listing: ListingApplication;
  onApprove: () => void;
  onHide: () => void;
  onRemove: () => void;
}) {
  return (
    <Card>
      <div className="relative h-[130px] bg-line">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={listing.img}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute left-2.5 top-2.5">
          <Badge label="Pending review" kind="amber" />
        </div>
      </div>
      <div className="p-4">
        <div className="text-[15px] font-extrabold text-ink">
          {listing.title}
        </div>
        <div className="mt-0.5 text-[12.5px] text-sub">
          {listing.host} · £{listing.price}/hr
        </div>
        <div className="my-2.5 mb-3.5 flex flex-wrap gap-1.5">
          {listing.tags.map((tg) => (
            <div
              key={tg}
              className="rounded-[7px] bg-badge-blue-bg px-[9px] py-[3px] text-[11px] font-bold text-badge-blue-fg"
            >
              {tg}
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <Button
            label="Approve"
            kind="green"
            sm
            icon={
              <Icon
                name="check"
                size={14}
                strokeWidth={2.4}
                className="text-white"
              />
            }
            onClick={onApprove}
          />
          <Button label="Hide" sm onClick={onHide} />
          <Button label="Remove" kind="red" sm onClick={onRemove} />
        </div>
      </div>
    </Card>
  );
}

function PublishedTab() {
  const toast = useToast();
  const published = usePublishedListings();

  if (published.isPending) {
    return (
      <Card>
        <LoadingState />
      </Card>
    );
  }
  if (published.isError) {
    return (
      <Card>
        <ErrorState onRetry={() => published.refetch()} />
      </Card>
    );
  }

  return (
    <Card>
      <CardTitle title="Published listings · 1,047" />
      <DataTable
        columns={[
          { label: "Space", flex: 2 },
          { label: "Host", flex: 1.5 },
          { label: "Price" },
          { label: "Rating" },
          { label: "Status" },
          { label: "", right: true },
        ]}
        emptyLabel="No published listings"
        rows={published.data.map((l) => [
          l.space,
          l.host,
          l.price,
          `${l.rating} ★`,
          <Badge key="s" label={l.status} kind="green" />,
          <Button
            key="a"
            label="Edit"
            sm
            onClick={() => toast("Editing listing")}
          />,
        ])}
      />
    </Card>
  );
}

function SuspendedTab() {
  return (
    <Card>
      <div className="px-10 py-10 text-center text-[13.5px] font-semibold text-faint">
        No suspended listings
      </div>
    </Card>
  );
}

function ReportedTab() {
  const reported = useReportedListings();

  if (reported.isPending) {
    return (
      <Card>
        <LoadingState />
      </Card>
    );
  }
  if (reported.isError) {
    return (
      <Card>
        <ErrorState onRetry={() => reported.refetch()} />
      </Card>
    );
  }

  return (
    <Card>
      <CardTitle title="Reported listings · 2" />
      <DataTable
        columns={[
          { label: "Space", flex: 2 },
          { label: "Reason", flex: 2 },
          { label: "Reports" },
          { label: "", right: true },
        ]}
        emptyLabel="No reported listings"
        rows={reported.data.map((l) => [
          l.space,
          l.reason,
          String(l.reports),
          <div key="a" className="flex gap-[7px]">
            <Button label="Keep" sm />
            <Button label="Remove" sm kind="red" />
          </div>,
        ])}
      />
    </Card>
  );
}
