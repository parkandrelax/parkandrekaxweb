"use client";

import { useState } from "react";
import {
  Badge,
  Button,
  Card,
  CardTitle,
  DataTable,
  ErrorState,
  FormInput,
  Icon,
  LoadingState,
  Overlay,
  PageHead,
  PillTabs,
  ReasonDialog,
} from "@/components/ui";
import { useToast } from "@/components/shell/toast";
import {
  useListingAction,
  useModerateListing,
  usePendingListings,
  usePublishedListings,
  useRejectedListings,
  useReportedListings,
  useSetListingFeatured,
  useSuspendedListings,
  useUpdateListing,
} from "@/lib/query/hooks";
import type { ListingApplication, PublishedListing } from "@/lib/data/types";

const REJECT_PRESETS = [
  "Photos don't match location",
  "Missing access instructions",
  "Pricing outside platform limits",
  "Prohibited location",
];

const SUSPEND_PRESETS = [
  "Multiple guest complaints",
  "Safety concern reported",
  "Listing details inaccurate",
  "Host unresponsive",
];

type Target = { id: string; name: string };

function countLabel(label: string, n: number | undefined) {
  return n === undefined ? label : `${label} (${n})`;
}

export default function ListingsPage() {
  const [tab, setTab] = useState("Pending");
  const pending = usePendingListings();
  const published = usePublishedListings();
  const suspended = useSuspendedListings();
  const rejected = useRejectedListings();
  const reported = useReportedListings();
  const pendingCount = pending.data?.length ?? 0;
  const publishedCount = published.data?.length;

  return (
    <div>
      <PageHead
        title="Listings"
        sub={`${
          publishedCount === undefined
            ? "—"
            : publishedCount.toLocaleString("en-GB")
        } published · ${pendingCount} awaiting approval`}
      />

      <PillTabs
        active={tab}
        onChange={setTab}
        tabs={[
          {
            key: "Pending",
            label: countLabel("Pending", pending.data?.length),
          },
          { key: "Published", label: "Published" },
          {
            key: "Suspended",
            label: countLabel("Suspended", suspended.data?.length),
          },
          {
            key: "Rejected",
            label: countLabel("Rejected", rejected.data?.length),
          },
          {
            key: "Reported",
            label: countLabel("Reported", reported.data?.length),
          },
        ]}
      />

      {tab === "Pending" && <PendingTab />}
      {tab === "Published" && <PublishedTab />}
      {tab === "Suspended" && <SuspendedTab />}
      {tab === "Rejected" && <RejectedTab />}
      {tab === "Reported" && <ReportedTab />}
    </div>
  );
}

function EmptyCard({ label }: { label: string }) {
  return (
    <Card>
      <div className="px-10 py-10 text-center text-[13.5px] font-semibold text-faint">
        {label}
      </div>
    </Card>
  );
}

function PendingTab() {
  const toast = useToast();
  const pending = usePendingListings();
  const approve = useListingAction("approve");
  const hide = useListingAction("hide");
  const remove = useListingAction("remove");
  const reject = useModerateListing("reject");
  const [rejectTarget, setRejectTarget] = useState<Target | null>(null);
  const [photoListing, setPhotoListing] = useState<ListingApplication | null>(
    null,
  );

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
    return <EmptyCard label="No listings awaiting review" />;
  }

  return (
    <>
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
            onReject={() => setRejectTarget({ id: l.id, name: l.title })}
            onPhotos={() => setPhotoListing(l)}
          />
        ))}
      </div>

      {rejectTarget ? (
        <ReasonDialog
          title="Reject listing"
          sub={rejectTarget.name}
          confirmLabel="Reject listing"
          presets={REJECT_PRESETS}
          pending={reject.isPending}
          onConfirm={(reason) =>
            reject.mutate(
              { id: rejectTarget.id, reason },
              {
                onSuccess: () => {
                  toast(`${rejectTarget.name} rejected`);
                  setRejectTarget(null);
                },
              },
            )
          }
          onClose={() => setRejectTarget(null)}
        />
      ) : null}

      {photoListing ? (
        <Overlay
          kind="modal"
          title="Photo moderation"
          sub={photoListing.title}
          onClose={() => setPhotoListing(null)}
          footer={
            <div className="flex w-full flex-wrap gap-2.5">
              <Button
                label="Remove photo"
                kind="red"
                onClick={() => {
                  toast("Photo removed — host asked to re-upload");
                  setPhotoListing(null);
                }}
              />
              <div className="flex-1" />
              <Button
                label="Looks fine"
                kind="green"
                onClick={() => {
                  toast("Photo approved");
                  setPhotoListing(null);
                }}
              />
            </div>
          }
        >
          <div className="overflow-hidden rounded-xl bg-line">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photoListing.img}
              alt={`${photoListing.title} listing photo`}
              className="block max-h-[60vh] w-full object-cover"
            />
          </div>
          <div className="mt-3 text-[12.5px] text-sub">
            Check the photo matches the location and shows no people, plates or
            personal details.
          </div>
        </Overlay>
      ) : null}
    </>
  );
}

function ModerationCard({
  listing,
  onApprove,
  onHide,
  onRemove,
  onReject,
  onPhotos,
}: {
  listing: ListingApplication;
  onApprove: () => void;
  onHide: () => void;
  onRemove: () => void;
  onReject: () => void;
  onPhotos: () => void;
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
        <div className="absolute right-2.5 top-2.5">
          <Button
            label="Photos"
            sm
            icon={<Icon name="image" size={13} className="text-sub" />}
            onClick={onPhotos}
          />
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
        <div className="flex flex-wrap gap-2">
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
          <Button label="Reject" kind="red" sm onClick={onReject} />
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
  const featured = useSetListingFeatured();
  const suspend = useModerateListing("suspend");
  const [editing, setEditing] = useState<PublishedListing | null>(null);
  const [suspendTarget, setSuspendTarget] = useState<Target | null>(null);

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
    <>
      <Card>
        <CardTitle
          title={`Published listings · ${published.data.length.toLocaleString("en-GB")}`}
        />
        <DataTable
          columns={[
            { label: "Space", flex: 2 },
            { label: "Host", flex: 1.5 },
            { label: "Price" },
            { label: "Rating" },
            { label: "Featured" },
            { label: "Status" },
            { label: "", flex: 2.2, right: true },
          ]}
          emptyLabel="No published listings"
          rows={published.data.map((l) => [
            l.space,
            l.host,
            l.price,
            `${l.rating} ★`,
            l.featured ? (
              <Badge key="f" label="Featured" kind="purple" />
            ) : (
              <span key="f" className="text-faint">
                —
              </span>
            ),
            <Badge key="s" label={l.status} kind="green" />,
            <div key="a" className="flex flex-wrap justify-end gap-[7px]">
              <Button label="Edit" sm onClick={() => setEditing(l)} />
              <Button
                label={l.featured ? "Unfeature" : "Feature"}
                sm
                icon={<Icon name="star" size={13} className="text-sub" />}
                disabled={featured.isPending}
                onClick={() =>
                  featured.mutate(
                    { id: l.id, featured: !l.featured },
                    {
                      onSuccess: () =>
                        toast(
                          l.featured
                            ? `${l.space} removed from featured`
                            : `${l.space} featured`,
                        ),
                    },
                  )
                }
              />
              <Button
                label="Suspend"
                sm
                kind="red"
                onClick={() => setSuspendTarget({ id: l.id, name: l.space })}
              />
            </div>,
          ])}
        />
      </Card>

      {editing ? (
        <EditListingModal listing={editing} onClose={() => setEditing(null)} />
      ) : null}

      {suspendTarget ? (
        <ReasonDialog
          title="Suspend listing"
          sub={suspendTarget.name}
          confirmLabel="Suspend listing"
          presets={SUSPEND_PRESETS}
          pending={suspend.isPending}
          onConfirm={(reason) =>
            suspend.mutate(
              { id: suspendTarget.id, reason },
              {
                onSuccess: () => {
                  toast(`${suspendTarget.name} suspended`);
                  setSuspendTarget(null);
                },
              },
            )
          }
          onClose={() => setSuspendTarget(null)}
        />
      ) : null}
    </>
  );
}

function EditListingModal({
  listing,
  onClose,
}: {
  listing: PublishedListing;
  onClose: () => void;
}) {
  const toast = useToast();
  const update = useUpdateListing();
  const [space, setSpace] = useState(listing.space);
  const [price, setPrice] = useState(listing.price);
  const [address, setAddress] = useState(listing.address ?? "");

  const save = () =>
    update.mutate(
      {
        id: listing.id,
        input: {
          space: space.trim(),
          price: price.trim(),
          address: address.trim(),
        },
      },
      {
        onSuccess: () => {
          toast(`${space.trim()} updated`);
          onClose();
        },
      },
    );

  return (
    <Overlay
      kind="modal"
      title="Edit listing"
      sub={listing.space}
      onClose={onClose}
      footer={
        <div className="flex w-full gap-2.5">
          <Button label="Cancel" onClick={onClose} />
          <div className="flex-1" />
          <Button
            label="Save changes"
            kind="primary"
            disabled={!space.trim() || !price.trim() || update.isPending}
            onClick={save}
          />
        </div>
      }
    >
      <FormInput
        label="Space name"
        value={space}
        onChange={(e) => setSpace(e.target.value)}
      />
      <FormInput
        label="Price"
        value={price}
        placeholder="£3.50/hr"
        onChange={(e) => setPrice(e.target.value)}
      />
      <FormInput
        label="Address"
        value={address}
        onChange={(e) => setAddress(e.target.value)}
      />
      <div className="flex gap-2.5 rounded-xl bg-badge-amber-bg p-3.5">
        <Icon name="alert" size={18} className="flex-none text-amber" />
        <div className="text-[12.5px] font-semibold leading-[1.5] text-badge-amber-fg">
          Admin override — changes are audit-logged and the host is notified
        </div>
      </div>
    </Overlay>
  );
}

function SuspendedTab() {
  const toast = useToast();
  const suspended = useSuspendedListings();
  const reinstate = useListingAction("reinstate");

  if (suspended.isPending) {
    return (
      <Card>
        <LoadingState />
      </Card>
    );
  }
  if (suspended.isError) {
    return (
      <Card>
        <ErrorState onRetry={() => suspended.refetch()} />
      </Card>
    );
  }
  if (suspended.data.length === 0) {
    return <EmptyCard label="No suspended listings" />;
  }

  return (
    <Card>
      <CardTitle title={`Suspended listings · ${suspended.data.length}`} />
      <DataTable
        columns={[
          { label: "Space", flex: 2 },
          { label: "Host", flex: 1.5 },
          { label: "Reason", flex: 2 },
          { label: "", right: true },
        ]}
        emptyLabel="No suspended listings"
        rows={suspended.data.map((l) => [
          l.space,
          l.host,
          <span key="r" className="text-sub">
            {l.reason ?? "—"}
          </span>,
          <Button
            key="a"
            label="Reinstate"
            sm
            kind="green"
            disabled={reinstate.isPending}
            onClick={() =>
              reinstate.mutate(l.id, {
                onSuccess: () => toast(`${l.space} reinstated`),
              })
            }
          />,
        ])}
      />
    </Card>
  );
}

function RejectedTab() {
  const toast = useToast();
  const rejected = useRejectedListings();
  const reinstate = useListingAction("reinstate");

  if (rejected.isPending) {
    return (
      <Card>
        <LoadingState />
      </Card>
    );
  }
  if (rejected.isError) {
    return (
      <Card>
        <ErrorState onRetry={() => rejected.refetch()} />
      </Card>
    );
  }
  if (rejected.data.length === 0) {
    return <EmptyCard label="No rejected listings" />;
  }

  return (
    <Card>
      <CardTitle title={`Rejected listings · ${rejected.data.length}`} />
      <DataTable
        columns={[
          { label: "Space", flex: 2 },
          { label: "Host", flex: 1.5 },
          { label: "Reason", flex: 2 },
          { label: "", right: true },
        ]}
        emptyLabel="No rejected listings"
        rows={rejected.data.map((l) => [
          l.space,
          l.host,
          <span key="r" className="text-sub">
            {l.reason ?? "—"}
          </span>,
          <Button
            key="a"
            label="Reinstate"
            sm
            kind="green"
            disabled={reinstate.isPending}
            onClick={() =>
              reinstate.mutate(l.id, {
                onSuccess: () => toast(`${l.space} re-approved`),
              })
            }
          />,
        ])}
      />
    </Card>
  );
}

function ReportedTab() {
  const toast = useToast();
  const reported = useReportedListings();
  const dismiss = useListingAction("dismissReport");
  const takeDown = useListingAction("removeReported");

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
      <CardTitle title={`Reported listings · ${reported.data.length}`} />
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
          <div key="a" className="flex flex-wrap justify-end gap-[7px]">
            <Button
              label="Keep"
              sm
              disabled={dismiss.isPending}
              onClick={() =>
                dismiss.mutate(l.id, {
                  onSuccess: () => toast("Reports dismissed"),
                })
              }
            />
            <Button
              label="Remove"
              sm
              kind="red"
              disabled={takeDown.isPending}
              onClick={() =>
                takeDown.mutate(l.id, {
                  onSuccess: () => toast("Listing taken down"),
                })
              }
            />
          </div>,
        ])}
      />
    </Card>
  );
}
