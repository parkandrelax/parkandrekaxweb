"use client";

import { useEffect, useRef, useState } from "react";
import {
  Badge,
  Button,
  Card,
  CardTitle,
  ChipSelect,
  DataTable,
  ErrorState,
  FieldLabel,
  FormInput,
  Icon,
  LoadingState,
  NameCell,
  Overlay,
  Pager,
  PageHead,
} from "@/components/ui";
import { useToast } from "@/components/shell/toast";
import {
  useCapabilities,
  useInviteMember,
  useRemoveMember,
  useSetMemberRole,
  useTeam,
} from "@/lib/query/hooks";
import type { BadgeKind, StaffRole } from "@/lib/data/types";

const ROLES: StaffRole[] = [
  "Super Admin",
  "Operations",
  "Finance",
  "Customer Support",
  "Marketing",
  "Read-Only Auditor",
];

const ROLE_KIND: Record<StaffRole, BadgeKind> = {
  "Super Admin": "blue",
  Operations: "green",
  Finance: "amber",
  "Customer Support": "purple",
  Marketing: "orange",
  "Read-Only Auditor": "gray",
};

export default function TeamPage() {
  const toast = useToast();
  const [page, setPage] = useState(0);
  const [inviteOpen, setInviteOpen] = useState(false);

  const team = useTeam({ page, pageSize: 5 });
  const capabilities = useCapabilities();
  const setRole = useSetMemberRole();
  const removeMember = useRemoveMember();

  const total = team.data?.total ?? 0;

  return (
    <div>
      <PageHead
        title="Team & roles"
        sub={`${total} admin accounts · 6 role types · RBAC`}
        right={
          <Button
            label="Invite member"
            kind="primary"
            icon={<Icon name="plus" size={15} className="text-white" />}
            onClick={() => setInviteOpen(true)}
          />
        }
      />

      <Card className="mb-4">
        <CardTitle title="Admin accounts" />
        {team.isPending ? (
          <LoadingState />
        ) : team.isError ? (
          <ErrorState onRetry={() => team.refetch()} />
        ) : (
          <>
            <DataTable
              columns={[
                { label: "Member", flex: 2.4 },
                { label: "Role", flex: 1.5 },
                { label: "Last active", flex: 1.2 },
                { label: "", right: true, flex: 1.4 },
              ]}
              rows={team.data.items.map((m) => [
                <NameCell
                  key="m"
                  initials={m.initials}
                  name={m.name}
                  sub={m.email}
                  color={m.color}
                />,
                <RolePicker
                  key="r"
                  role={m.role}
                  onSelect={(role) =>
                    setRole.mutate(
                      { id: m.id, role },
                      { onSuccess: () => toast(`Role updated to ${role}`) },
                    )
                  }
                />,
                <span key="l" className="text-sub">
                  {m.last}
                </span>,
                <div key="a" className="flex justify-end gap-[7px]">
                  <Button
                    label="Reset 2FA"
                    sm
                    onClick={() => toast(`2FA reset for ${m.name}`)}
                  />
                  {m.role !== "Super Admin" ? (
                    <Button
                      label="Remove"
                      sm
                      kind="red"
                      onClick={() =>
                        removeMember.mutate(m.id, {
                          onSuccess: () => toast(`${m.name} removed from team`),
                        })
                      }
                    />
                  ) : null}
                </div>,
              ])}
            />
            <Pager total={total} page={page} pageSize={5} onPage={setPage} />
          </>
        )}
      </Card>

      <Card>
        <CardTitle
          title="Permissions matrix"
          right={<Badge label="Role-based access" kind="blue" />}
        />
        {capabilities.isPending ? (
          <LoadingState />
        ) : capabilities.isError ? (
          <ErrorState onRetry={() => capabilities.refetch()} />
        ) : (
          <div>
            <div className="flex border-b border-line2 bg-thead px-5 py-3">
              <div className="flex-[2.2] text-[11.5px] font-bold uppercase tracking-[.4px] text-faint">
                Capability
              </div>
              {ROLES.map((r) => (
                <div
                  key={r}
                  className="flex-1 text-center text-[10px] font-bold leading-[1.3] text-faint"
                >
                  {r.replace("Customer ", "").replace("Read-Only ", "R/O ")}
                </div>
              ))}
            </div>
            {capabilities.data.map((c, ci) => (
              <div
                key={c.label}
                className={`flex items-center px-5 py-[13px] ${
                  ci < capabilities.data.length - 1
                    ? "border-b border-line2"
                    : ""
                }`}
              >
                <div className="flex-[2.2] text-[13.5px] font-semibold text-ink">
                  {c.label}
                </div>
                {c.roles.map((on, i) => (
                  <div key={ROLES[i] ?? i} className="flex-1">
                    <MatrixDot on={on} />
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </Card>

      {inviteOpen ? (
        <InviteModal
          onClose={() => setInviteOpen(false)}
          onSent={(email) => {
            setInviteOpen(false);
            toast(`Invitation sent to ${email || "new admin"}`);
          }}
        />
      ) : null}
    </div>
  );
}

function MatrixDot({ on }: { on: boolean }) {
  if (on) {
    return (
      <div className="mx-auto flex h-[22px] w-[22px] items-center justify-center rounded-full bg-badge-green-bg">
        <Icon name="check" size={13} strokeWidth={3} className="text-green" />
      </div>
    );
  }
  return <div className="mx-auto h-0.5 w-2.5 rounded-[2px] bg-[#D1D5DB]" />;
}

function RolePicker({
  role,
  onSelect,
}: {
  role: StaffRole;
  onSelect: (role: StaffRole) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex cursor-pointer items-center gap-[5px]"
      >
        <Badge label={role} kind={ROLE_KIND[role]} />
        <Icon
          name="chevron"
          size={13}
          strokeWidth={2.2}
          className="text-faint"
        />
      </button>
      {open ? (
        <div className="absolute left-0 top-[calc(100%+6px)] z-20 min-w-[200px] animate-pop rounded-xl border border-line bg-card p-1.5 shadow-pop">
          {ROLES.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => {
                onSelect(r);
                setOpen(false);
              }}
              className={`flex w-full items-center justify-between gap-2.5 rounded-lg px-[11px] py-[9px] text-[13px] font-semibold text-ink ${
                r === role ? "bg-bg" : "bg-transparent"
              }`}
            >
              {r}
              {r === role ? (
                <Icon
                  name="check"
                  size={14}
                  strokeWidth={2.4}
                  className="text-blue"
                />
              ) : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function InviteModal({
  onClose,
  onSent,
}: {
  onClose: () => void;
  onSent: (email: string) => void;
}) {
  const invite = useInviteMember();
  const [iname, setIname] = useState("");
  const [iemail, setIemail] = useState("");
  const [irole, setIrole] = useState<StaffRole>("Operations");

  return (
    <Overlay
      kind="modal"
      title="Invite team member"
      sub="They'll receive an email to set up access"
      onClose={onClose}
      footer={
        <>
          <Button label="Cancel" onClick={onClose} />
          <Button
            label="Send invite"
            kind="primary"
            icon={<Icon name="mail" size={15} className="text-white" />}
            onClick={() =>
              invite.mutate(
                { name: iname, email: iemail, role: irole },
                { onSuccess: () => onSent(iemail) },
              )
            }
          />
        </>
      }
    >
      <FormInput
        label="Full name"
        placeholder="e.g. K. Asante"
        value={iname}
        onChange={(e) => setIname(e.target.value)}
      />
      <FormInput
        label="Work email"
        placeholder="name@parkandrelax.com"
        value={iemail}
        onChange={(e) => setIemail(e.target.value)}
      />
      <FieldLabel>Assign role</FieldLabel>
      <ChipSelect
        options={ROLES}
        value={irole}
        onChange={(v) => setIrole(v as StaffRole)}
      />
    </Overlay>
  );
}
