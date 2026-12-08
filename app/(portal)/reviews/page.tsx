"use client";

import { useState } from "react";
import {
  Avatar,
  Badge,
  Button,
  Card,
  ErrorState,
  Icon,
  LoadingState,
  Overlay,
  PageHead,
  PillTabs,
  ReasonDialog,
  Switch,
} from "@/components/ui";
import { useToast } from "@/components/shell/toast";
import {
  useApproveReview,
  useBanReviewer,
  useRemoveReview,
  useReviews,
} from "@/lib/query/hooks";
import type { Review } from "@/lib/data/types";

const REMOVE_PRESETS = [
  "Abusive language",
  "False claims",
  "Off-topic",
  "Personal data",
];

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <svg
          key={i}
          width={14}
          height={14}
          viewBox="0 0 24 24"
          fill={i <= rating ? "#EAB308" : "#E5E7EB"}
        >
          <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 17l-5.2 2.6 1-5.8L3.5 9.7l5.9-.9L12 3.5Z" />
        </svg>
      ))}
    </div>
  );
}

function HostReply({ text }: { text: string }) {
  return (
    <div className="mb-3 ml-4 border-l-[3px] border-line pl-3">
      <div className="text-[11.5px] font-bold uppercase tracking-[.5px] text-faint">
        Host reply
      </div>
      <div className="mt-1 text-[13px] leading-relaxed text-sub">{text}</div>
    </div>
  );
}

export default function ReviewsPage() {
  const toast = useToast();
  const reviews = useReviews();
  const removeReview = useRemoveReview();
  const approveReview = useApproveReview();
  const banReviewer = useBanReviewer();
  const [tab, setTab] = useState<"flagged" | "all">("flagged");
  const [investigating, setInvestigating] = useState<Review | null>(null);
  const [removing, setRemoving] = useState<Review | null>(null);
  const [notify, setNotify] = useState(true);
  const [banning, setBanning] = useState<Review | null>(null);

  const all = reviews.data ?? [];
  const flagged = all.filter((r) => r.flagged);
  const visible = tab === "flagged" ? flagged : all;

  const approve = (r: Review) =>
    approveReview.mutate(r.id, {
      onSuccess: () => {
        setInvestigating(null);
        toast("Review approved — flag cleared");
      },
    });

  const openRemove = (r: Review) => {
    setNotify(true);
    setRemoving(r);
  };

  const confirmRemove = (reason: string) => {
    if (!removing) return;
    const sendEmail = notify;
    removeReview.mutate(
      { id: removing.id, notify: sendEmail, reason },
      {
        onSuccess: () => {
          setRemoving(null);
          setInvestigating(null);
          toast(
            sendEmail ? "Review removed · reviewer emailed" : "Review removed",
          );
        },
      },
    );
  };

  const confirmBan = () => {
    if (!banning) return;
    const name = banning.name;
    banReviewer.mutate(banning.id, {
      onSuccess: () => {
        setBanning(null);
        setInvestigating(null);
        toast(`${name} banned`);
      },
    });
  };

  return (
    <div>
      <PageHead
        title="Reviews moderation"
        sub={`12,840 reviews · ${flagged.length} reported`}
      />

      <PillTabs
        tabs={[
          { key: "flagged", label: `Flagged (${flagged.length})` },
          { key: "all", label: `All reviews (${all.length})` },
        ]}
        active={tab}
        onChange={(k) => setTab(k as "flagged" | "all")}
      />

      {reviews.isPending ? (
        <Card>
          <LoadingState />
        </Card>
      ) : reviews.isError ? (
        <Card>
          <ErrorState onRetry={() => reviews.refetch()} />
        </Card>
      ) : visible.length === 0 ? (
        <Card>
          <div className="px-10 py-10 text-center text-[13.5px] font-semibold text-faint">
            {tab === "flagged"
              ? "No flagged reviews — queue is clear"
              : "No reviews to moderate"}
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {visible.map((r) => (
            <Card key={r.id}>
              <div className="p-[18px]">
                <div className="flex items-center gap-[11px]">
                  <Avatar initials={r.initials} color={r.color} />
                  <div className="min-w-0 flex-1">
                    <div className="text-[14px] font-bold text-ink">
                      {r.name}
                    </div>
                    <div className="mt-px text-[12px] text-sub">{r.space}</div>
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-1.5">
                    {r.profanity ? (
                      <Badge
                        label="Profanity"
                        kind={r.flagged ? "red" : "amber"}
                      />
                    ) : null}
                    {r.flagged ? (
                      <Badge label="Reported" kind="red" />
                    ) : (
                      <Stars rating={r.rating} />
                    )}
                  </div>
                </div>
                <div className="my-3 text-[13.5px] leading-relaxed text-ink">
                  {r.text}
                </div>
                {r.flagged ? (
                  <div className="mb-3 flex items-start gap-2 rounded-lg bg-badge-red-bg px-3 py-2 text-[12.5px] leading-normal text-badge-red-fg">
                    <Icon
                      name="flag"
                      size={14}
                      className="mt-0.5 flex-none text-red"
                    />
                    <span>
                      <b>Reported:</b>{" "}
                      {r.reason || "Flagged by automated content filter"}
                    </span>
                  </div>
                ) : null}
                {r.hostReply ? <HostReply text={r.hostReply} /> : null}
                <div className="flex flex-wrap gap-2">
                  <Button
                    label="Approve"
                    sm
                    kind="ghost"
                    disabled={approveReview.isPending}
                    onClick={() => approve(r)}
                  />
                  <Button
                    label="Remove"
                    sm
                    kind="red"
                    onClick={() => openRemove(r)}
                  />
                  {r.flagged ? (
                    <>
                      <Button
                        label="Ban reviewer"
                        sm
                        kind="red"
                        icon={
                          <Icon name="ban" size={14} className="text-red" />
                        }
                        onClick={() => setBanning(r)}
                      />
                      <Button
                        label="Investigate report"
                        sm
                        onClick={() => setInvestigating(r)}
                      />
                    </>
                  ) : null}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {investigating ? (
        <Overlay
          kind="modal"
          title="Investigate report"
          sub={investigating.space}
          onClose={() => setInvestigating(null)}
          footer={
            <div className="flex w-full flex-wrap gap-2.5">
              <Button
                label="Approve review"
                disabled={approveReview.isPending}
                onClick={() => approve(investigating)}
              />
              <Button
                label="Ban reviewer"
                kind="red"
                onClick={() => setBanning(investigating)}
              />
              <div className="flex-1" />
              <Button
                label="Remove review"
                kind="redSolid"
                icon={
                  <Icon
                    name="x"
                    size={15}
                    strokeWidth={2.4}
                    className="text-white"
                  />
                }
                onClick={() => openRemove(investigating)}
              />
            </div>
          }
        >
          <div className="mb-4 flex items-center gap-3">
            <Avatar
              initials={investigating.initials}
              color={investigating.color}
              size={44}
            />
            <div className="min-w-0 flex-1">
              <div className="text-[15px] font-extrabold text-ink">
                {investigating.name}
              </div>
              <div className="mt-px text-[12.5px] text-sub">
                {investigating.space}
              </div>
            </div>
            {investigating.profanity ? (
              <Badge label="Profanity" kind="red" />
            ) : null}
          </div>
          <div className="mb-4 rounded-xl bg-bg p-3.5 text-[14px] leading-relaxed text-ink">
            {investigating.text}
          </div>
          {investigating.hostReply ? (
            <HostReply text={investigating.hostReply} />
          ) : null}
          <div className="flex gap-2.5 rounded-xl bg-badge-red-bg p-3.5">
            <Icon name="alert" size={18} className="text-red" />
            <div>
              <div className="text-[13px] font-extrabold text-badge-red-fg">
                Why it was reported
              </div>
              <div className="mt-[3px] text-[12.5px] leading-normal text-badge-red-fg">
                {investigating.reason || "Flagged by automated content filter"}
              </div>
            </div>
          </div>
        </Overlay>
      ) : null}

      {removing ? (
        <ReasonDialog
          title="Remove review"
          sub={`${removing.name} · ${removing.space}`}
          confirmLabel="Remove review"
          presets={REMOVE_PRESETS}
          pending={removeReview.isPending}
          onClose={() => setRemoving(null)}
          onConfirm={confirmRemove}
          extra={
            <div className="flex items-center justify-between gap-3 rounded-lg bg-bg px-3.5 py-3">
              <div className="text-[13px] font-semibold text-ink">
                Email the reviewer with this reason
              </div>
              <Switch
                on={notify}
                onToggle={() => setNotify((v) => !v)}
                label="Email the reviewer with this reason"
              />
            </div>
          }
        />
      ) : null}

      {banning ? (
        <Overlay
          kind="modal"
          title="Ban reviewer"
          sub={banning.name}
          onClose={() => setBanning(null)}
          footer={
            <div className="flex w-full gap-2.5">
              <Button label="Cancel" onClick={() => setBanning(null)} />
              <div className="flex-1" />
              <Button
                label={`Ban ${banning.name}`}
                kind="redSolid"
                disabled={banReviewer.isPending}
                icon={<Icon name="ban" size={15} className="text-white" />}
                onClick={confirmBan}
              />
            </div>
          }
        >
          <div className="flex gap-2.5 rounded-xl bg-badge-red-bg p-3.5">
            <Icon name="alert" size={18} className="flex-none text-red" />
            <div className="text-[13px] leading-normal text-badge-red-fg">
              <b>{banning.name}</b> will be banned from Park &amp; Relax and
              this review will be removed. They will no longer be able to book
              spaces or post reviews. This can be reversed from the Users
              screen.
            </div>
          </div>
        </Overlay>
      ) : null}
    </div>
  );
}
