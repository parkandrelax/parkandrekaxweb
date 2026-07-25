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
  PageHead,
  Pager,
} from "@/components/ui";
import { useToast } from "@/components/shell/toast";
import { useAudit } from "@/lib/query/hooks";

const PAGE_SIZE = 6;

export default function AuditLogPage() {
  const toast = useToast();
  const [page, setPage] = useState(0);
  const audit = useAudit({ page, pageSize: PAGE_SIZE });

  return (
    <div>
      <PageHead
        title="Audit log"
        sub={`${audit.data?.total ?? 0} recent actions · immutably recorded`}
        right={
          <Button
            label="Export"
            kind="dark"
            icon={<Icon name="download" size={15} className="text-white" />}
            onClick={() => toast("Audit log exported")}
          />
        }
      />

      {audit.isPending ? (
        <Card>
          <LoadingState />
        </Card>
      ) : audit.isError ? (
        <Card>
          <ErrorState onRetry={() => audit.refetch()} />
        </Card>
      ) : audit.data.items.length === 0 ? (
        <Card>
          <div className="py-12 text-center text-[13px] font-semibold text-faint">
            No audit events
          </div>
        </Card>
      ) : (
        <Card>
          <div>
            {audit.data.items.map((e) => (
              <div
                key={e.id}
                className="flex items-center gap-[13px] border-b border-line2 px-5 py-3.5"
              >
                <Avatar initials={e.initials} color={e.color} />
                <div className="min-w-0 flex-1">
                  <div className="text-[13.5px] text-ink">
                    <b>{e.actor}</b>
                    {" " + e.action + " "}
                    <b>{e.target}</b>
                  </div>
                  <div className="mt-px text-[12px] text-faint">{e.meta}</div>
                </div>
                <Badge label={e.badge.label} kind={e.badge.kind} />
              </div>
            ))}
            <Pager
              total={audit.data.total}
              page={page}
              pageSize={PAGE_SIZE}
              onPage={setPage}
            />
          </div>
        </Card>
      )}
    </div>
  );
}
