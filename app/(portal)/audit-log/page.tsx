"use client";

import { useState } from "react";
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  FilterDropdown,
  Icon,
  LoadingState,
  PageHead,
  Pager,
  SearchBox,
} from "@/components/ui";
import { useToast } from "@/components/shell/toast";
import { useAudit } from "@/lib/query/hooks";
import { downloadCsv } from "@/lib/export";
import type { AuditEvent } from "@/lib/data/types";

const PAGE_SIZE = 6;

/** Actors present in the audit trail (from the seeded events). */
const ACTORS = [
  "All actors",
  "S. Admin",
  "F. Nartey",
  "R. Mensah",
  "O. Park",
  "T. Kwame",
];

const CATEGORIES = [
  "All actions",
  "Approval",
  "Refund",
  "User",
  "Listing",
  "Booking",
  "Dispute",
  "Note",
  "GDPR",
  "Security",
  "Host",
  "Team",
  "Marketing",
  "Content",
  "Settings",
  "Report",
  "Finance",
  "Payout",
  "Review",
];

function diffSummary(diff: AuditEvent["diff"]): string {
  return (diff ?? [])
    .map((d) => `${d.field}: ${d.before} -> ${d.after}`)
    .join("; ");
}

/** "When" portion of the meta line (before the acting-as role). */
function when(e: AuditEvent): string {
  return e.meta.split("·")[0]?.trim() ?? e.meta;
}

export default function AuditLogPage() {
  const toast = useToast();
  const [search, setSearch] = useState("");
  const [actor, setActor] = useState("All actors");
  const [category, setCategory] = useState("All actions");
  const [page, setPage] = useState(0);
  const audit = useAudit({
    search,
    filter: { actor, category },
    page,
    pageSize: PAGE_SIZE,
  });

  const filtered =
    search.trim() !== "" ||
    actor !== "All actors" ||
    category !== "All actions";

  const exportCsv = () => {
    const items = audit.data?.items ?? [];
    downloadCsv(
      "audit-log.csv",
      ["When", "Actor", "Acting as", "Action", "Target", "IP", "Changes"],
      items.map((e) => [
        when(e),
        e.actor,
        e.actingAs ?? "",
        e.action,
        e.target,
        e.ip ?? "",
        diffSummary(e.diff),
      ]),
    );
    toast(`${items.length} audit events exported to CSV`);
  };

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
            disabled={!audit.data}
            onClick={exportCsv}
          />
        }
      />

      <Card>
        <div className="flex flex-wrap gap-3 border-b border-line2 px-5 py-3.5">
          <SearchBox
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(0);
            }}
            placeholder="Search actor, action or target"
          />
          <FilterDropdown
            value={actor}
            options={ACTORS}
            onSelect={(v) => {
              setActor(v);
              setPage(0);
            }}
          />
          <FilterDropdown
            value={category}
            icon="filter"
            options={CATEGORIES}
            onSelect={(v) => {
              setCategory(v);
              setPage(0);
            }}
          />
        </div>

        {audit.isPending ? (
          <LoadingState />
        ) : audit.isError ? (
          <ErrorState onRetry={() => audit.refetch()} />
        ) : audit.data.items.length === 0 ? (
          <EmptyState
            title={
              filtered ? "No events match these filters" : "No audit events"
            }
            hint={filtered ? "Try a different actor or action type" : undefined}
          />
        ) : (
          <div>
            {audit.data.items.map((e) => (
              <AuditRow key={e.id} event={e} />
            ))}
            <Pager
              total={audit.data.total}
              page={page}
              pageSize={PAGE_SIZE}
              onPage={setPage}
            />
          </div>
        )}
      </Card>
    </div>
  );
}

function AuditRow({ event: e }: { event: AuditEvent }) {
  const [open, setOpen] = useState(false);
  const hasDiff = !!e.diff?.length;

  return (
    <div className="border-b border-line2 px-5 py-3.5">
      <div className="flex items-center gap-[13px]">
        <Avatar initials={e.initials} color={e.color} />
        <div className="min-w-0 flex-1">
          <div className="text-[13.5px] text-ink">
            <b>{e.actor}</b>
            {" " + e.action + " "}
            <b>{e.target}</b>
          </div>
          <div className="mt-px flex flex-wrap items-center gap-x-1.5 text-[12px] text-faint">
            <span>{when(e)}</span>
            {e.actingAs ? <span>· acting as {e.actingAs}</span> : null}
            {e.ip ? <span>· IP {e.ip}</span> : null}
            {hasDiff ? (
              <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                aria-expanded={open}
                className="ml-1 inline-flex items-center gap-1 font-bold text-blue"
              >
                {open ? "Hide changes" : "Show changes"}
                <Icon
                  name={open ? "up" : "down"}
                  size={13}
                  className="text-blue"
                />
              </button>
            ) : null}
          </div>
        </div>
        <Badge label={e.badge.label} kind={e.badge.kind} />
      </div>

      {open && hasDiff ? (
        <div className="ml-0 mt-3 overflow-x-auto rounded-xl border border-line sm:ml-[53px]">
          <table className="w-full text-left text-[12.5px]">
            <thead className="bg-thead text-[11.5px] font-bold text-sub">
              <tr>
                <th className="px-3 py-2">Field</th>
                <th className="px-3 py-2">Before</th>
                <th className="px-3 py-2" aria-hidden="true" />
                <th className="px-3 py-2">After</th>
              </tr>
            </thead>
            <tbody>
              {e.diff!.map((d) => (
                <tr key={d.field} className="border-t border-line2">
                  <td className="px-3 py-2 font-semibold text-ink">
                    {d.field}
                  </td>
                  <td className="px-3 py-2 text-red line-through">
                    {d.before || "—"}
                  </td>
                  <td className="px-1 py-2 text-faint">→</td>
                  <td className="px-3 py-2 font-semibold text-green">
                    {d.after || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
