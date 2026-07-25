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
} from "@/components/ui";
import { useToast } from "@/components/shell/toast";
import { useRemoveReview, useReviews } from "@/lib/query/hooks";
import type { Review } from "@/lib/data/types";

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

export default function ReviewsPage() {
  const toast = useToast();
  const reviews = useReviews();
  const removeReview = useRemoveReview();
  const [investigating, setInvestigating] = useState<Review | null>(null);

  const remove = (id: string) =>
    removeReview.mutate(id, {
      onSuccess: () => {
        setInvestigating(null);
        toast("Review removed");
      },
    });

  const flaggedCount = reviews.data?.filter((r) => r.flagged).length ?? 0;

  return (
    <div>
      <PageHead
        title="Reviews moderation"
        sub={`12,840 reviews · ${flaggedCount} reported`}
      />

      {reviews.isPending ? (
        <Card>
          <LoadingState />
        </Card>
      ) : reviews.isError ? (
        <Card>
          <ErrorState onRetry={() => reviews.refetch()} />
        </Card>
      ) : reviews.data.length === 0 ? (
        <Card>
          <div className="px-10 py-10 text-center text-[13.5px] font-semibold text-faint">
            No reviews to moderate
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {reviews.data.map((r) => (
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
                  {r.flagged ? (
                    <Badge label="Reported" kind="red" />
                  ) : (
                    <Stars rating={r.rating} />
                  )}
                </div>
                <div className="my-3 text-[13.5px] leading-relaxed text-ink">
                  {r.text}
                </div>
                <div className="flex gap-2">
                  <Button
                    label="Keep"
                    sm
                    kind="ghost"
                    onClick={() => toast("Review kept")}
                  />
                  <Button
                    label="Remove"
                    sm
                    kind="red"
                    onClick={() => remove(r.id)}
                  />
                  {r.flagged ? (
                    <Button
                      label="Investigate report"
                      sm
                      onClick={() => setInvestigating(r)}
                    />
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
            <div className="flex w-full gap-2.5">
              <Button
                label="Keep review"
                onClick={() => {
                  setInvestigating(null);
                  toast("Review kept");
                }}
              />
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
                onClick={() => remove(investigating.id)}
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
            <div>
              <div className="text-[15px] font-extrabold text-ink">
                {investigating.name}
              </div>
              <div className="mt-px text-[12.5px] text-sub">
                {investigating.space}
              </div>
            </div>
          </div>
          <div className="mb-4 rounded-xl bg-bg p-3.5 text-[14px] leading-relaxed text-ink">
            {investigating.text}
          </div>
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
    </div>
  );
}
