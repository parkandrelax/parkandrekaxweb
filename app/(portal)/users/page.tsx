"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Avatar,
  Badge,
  Button,
  Card,
  DataTable,
  EmptyState,
  ErrorState,
  Field,
  FilterDropdown,
  FormInput,
  Icon,
  LoadingState,
  NameCell,
  Overlay,
  PageHead,
  Pager,
  SearchBox,
  SectionLabel,
  TextArea,
} from "@/components/ui";
import { useToast } from "@/components/shell/toast";
import {
  useSetUserStatus,
  useUserAction,
  useUserDetail,
  useUsers,
} from "@/lib/query/hooks";
import { downloadCsv, downloadJson } from "@/lib/export";
import type { User, UserRole, UserStatus } from "@/lib/data/types";

const PAGE_SIZE = 4;

function statusKind(status: UserStatus): "green" | "amber" | "red" {
  if (status === "Active") return "green";
  if (status === "Suspended") return "amber";
  return "red";
}

export default function UsersPage() {
  const toast = useToast();

  const [search, setSearch] = useState("");
  const [role, setRole] = useState<UserRole | "All roles">("All roles");
  const [status, setStatus] = useState<UserStatus | "All status">("All status");
  const [page, setPage] = useState(0);
  const [active, setActive] = useState<User | null>(null);

  const users = useUsers({
    search,
    filter: { role, status },
    page,
    pageSize: PAGE_SIZE,
  });
  const setUserStatus = useSetUserStatus();

  const changeStatus = (id: string, next: UserStatus) =>
    setUserStatus.mutate(
      { id, status: next },
      { onSuccess: () => toast(`User ${next.toLowerCase()}`) },
    );

  const exportCsv = () => {
    const items = users.data?.items ?? [];
    downloadCsv(
      "users.csv",
      [
        "ID",
        "Name",
        "Email",
        "Phone",
        "Roles",
        "Status",
        "Bookings",
        "Spend",
        "Joined",
      ],
      items.map((u) => [
        u.id,
        u.name,
        u.email,
        u.phone,
        u.roles.join(" / "),
        u.status,
        u.bookings,
        u.spend,
        u.joined,
      ]),
    );
    toast(`${items.length} users exported to CSV`);
  };

  return (
    <div>
      <PageHead
        title="Users"
        sub={`${users.data?.total ?? 0} shown · 8,640 accounts · 312 hosts`}
        right={
          <Button
            label="Export CSV"
            kind="dark"
            icon={<Icon name="download" size={15} className="text-white" />}
            disabled={!users.data}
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
            placeholder="Search by name, email or phone"
          />
          <FilterDropdown
            value={role}
            options={["All roles", "Driver", "Host"]}
            onSelect={(v) => {
              setRole(v as UserRole | "All roles");
              setPage(0);
            }}
          />
          <FilterDropdown
            value={status}
            icon="filter"
            options={["All status", "Active", "Suspended", "Banned"]}
            onSelect={(v) => {
              setStatus(v as UserStatus | "All status");
              setPage(0);
            }}
          />
        </div>

        {users.isPending ? (
          <LoadingState />
        ) : users.isError ? (
          <ErrorState onRetry={() => users.refetch()} />
        ) : (
          <>
            <DataTable
              emptyLabel="No users match"
              columns={[
                { label: "User", flex: 2.4 },
                { label: "Roles", flex: 1.3 },
                { label: "Status" },
                { label: "Bookings" },
                { label: "Joined", flex: 1.2 },
                { label: "", flex: 1.3, right: true },
              ]}
              rows={users.data.items.map((u) => [
                <NameCell
                  key="user"
                  initials={u.initials}
                  name={u.name}
                  sub={u.email}
                  color={u.color}
                />,
                <div key="roles" className="flex gap-[5px]">
                  {u.roles.map((r) => (
                    <Badge key={r} label={r} kind="blue" />
                  ))}
                </div>,
                <Badge
                  key="status"
                  label={u.status}
                  kind={statusKind(u.status)}
                />,
                String(u.bookings),
                u.joined,
                <div key="actions" className="flex justify-end gap-[7px]">
                  {u.status === "Banned" || u.status === "Suspended" ? (
                    <Button
                      label="Reinstate"
                      sm
                      onClick={() => changeStatus(u.id, "Active")}
                    />
                  ) : (
                    <Button
                      label="Suspend"
                      sm
                      onClick={() => changeStatus(u.id, "Suspended")}
                    />
                  )}
                  <Button
                    label="View"
                    sm
                    kind="dark"
                    onClick={() => setActive(u)}
                  />
                </div>,
              ])}
            />
            <Pager
              total={users.data.total}
              page={page}
              pageSize={PAGE_SIZE}
              onPage={setPage}
            />
          </>
        )}
      </Card>

      {active ? (
        <UserDrawer
          user={active}
          onClose={() => setActive(null)}
          onStatus={changeStatus}
        />
      ) : null}
    </div>
  );
}

function UserDrawer({
  user: initialUser,
  onClose,
  onStatus,
}: {
  user: User;
  onClose: () => void;
  onStatus: (id: string, status: UserStatus) => void;
}) {
  const toast = useToast();
  const router = useRouter();
  const detail = useUserDetail(initialUser.id);
  const userAction = useUserAction();
  const [note, setNote] = useState("");
  const [confirmErase, setConfirmErase] = useState(false);

  // Prefer the freshest copy of the user (status / verification change live).
  const user = detail.data?.user ?? initialUser;
  const id = user.id;
  const busy = userAction.isPending;

  const toggleVerified = (verified: boolean) =>
    userAction.mutate(
      { id, action: "verify", verified },
      {
        onSuccess: () => toast(verified ? "User verified" : "User unverified"),
      },
    );

  const resetPassword = () =>
    userAction.mutate(
      { id, action: "resetPassword" },
      { onSuccess: () => toast("Password reset forced — user emailed") },
    );

  const exportData = () =>
    userAction.mutate(
      { id, action: "exportData" },
      {
        onSuccess: (result) => {
          downloadJson(`gdpr-export-${id}.json`, result);
          toast("GDPR export downloaded");
        },
      },
    );

  const eraseData = () =>
    userAction.mutate(
      { id, action: "eraseData" },
      {
        onSuccess: () => {
          setConfirmErase(false);
          toast("Personal data erased");
          onClose();
        },
      },
    );

  const addNote = () => {
    const text = note.trim();
    if (!text) return;
    userAction.mutate(
      { id, action: "addNote", text },
      {
        onSuccess: () => {
          setNote("");
          toast("Note added (audit-logged)");
        },
      },
    );
  };

  return (
    <>
      <Overlay
        kind="drawer"
        title={user.name}
        sub={`User · ${user.id.toUpperCase()}`}
        onClose={onClose}
        footer={
          <div className="flex w-full flex-wrap gap-2.5">
            <Button
              label="Force password reset"
              icon={<Icon name="key" size={15} className="text-sub" />}
              disabled={busy}
              onClick={resetPassword}
            />
            <Button
              label="GDPR export"
              icon={<Icon name="download" size={15} className="text-sub" />}
              disabled={busy}
              onClick={exportData}
            />
            <Button
              label="GDPR delete"
              kind="red"
              icon={<Icon name="trash" size={15} className="text-red" />}
              disabled={busy}
              onClick={() => setConfirmErase(true)}
            />
            <div className="hidden flex-1 sm:block" />
            {user.status === "Active" ? (
              <Button
                label="Suspend"
                onClick={() => onStatus(user.id, "Suspended")}
              />
            ) : (
              <Button
                label="Reinstate"
                kind="green"
                onClick={() => onStatus(user.id, "Active")}
              />
            )}
            <Button
              label="Ban account"
              kind="redSolid"
              icon={<Icon name="ban" size={15} className="text-white" />}
              onClick={() => onStatus(user.id, "Banned")}
            />
          </div>
        }
      >
        <div className="mb-[18px] flex items-center gap-3.5">
          <Avatar initials={user.initials} color={user.color} size={54} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <div className="text-[18px] font-extrabold text-ink">
                {user.name}
              </div>
              {detail.data ? (
                detail.data.verified ? (
                  <Badge label="Verified" kind="blue" />
                ) : (
                  <Badge label="Unverified" kind="gray" />
                )
              ) : null}
            </div>
            <div className="mt-0.5 truncate text-[13px] text-sub">
              {user.email}
            </div>
            {detail.data ? (
              <div className="mt-0.5 text-[12px] text-faint">
                Last active · {detail.data.lastActive}
              </div>
            ) : null}
          </div>
          <Badge label={user.status} kind={statusKind(user.status)} />
        </div>

        <div className="mb-[18px] flex gap-2.5">
          {[
            { label: "Bookings", value: String(user.bookings) },
            { label: "Lifetime spend", value: user.spend },
            { label: "Roles", value: String(user.roles.length) },
          ].map((s) => (
            <div
              key={s.label}
              className="flex-1 rounded-xl bg-bg px-2 py-[13px] text-center"
            >
              <div className="text-[19px] font-extrabold text-ink">
                {s.value}
              </div>
              <div className="mt-0.5 text-[11.5px] font-semibold text-sub">
                {s.label}
              </div>
            </div>
          ))}
        </div>

        <SectionLabel>Account</SectionLabel>
        <Field label="Phone" value={user.phone} />
        <Field label="Member since" value={user.joined} />
        <div className="mb-[18px] flex flex-wrap items-center gap-2">
          {user.roles.map((r) => (
            <Badge key={r} label={r} kind="blue" />
          ))}
          <div className="flex-1" />
          {detail.data ? (
            detail.data.verified ? (
              <Button
                label="Unverify"
                sm
                disabled={busy}
                onClick={() => toggleVerified(false)}
              />
            ) : (
              <Button
                label="Verify"
                sm
                kind="primary"
                icon={
                  <Icon name="userCheck" size={14} className="text-white" />
                }
                disabled={busy}
                onClick={() => toggleVerified(true)}
              />
            )
          ) : null}
        </div>

        {detail.isPending ? (
          <LoadingState />
        ) : detail.isError ? (
          <ErrorState onRetry={() => detail.refetch()} />
        ) : (
          <>
            <SectionLabel>Recent bookings</SectionLabel>
            <div className="mb-[18px]">
              <Card>
                <DataTable
                  emptyLabel="No bookings yet"
                  columns={[
                    { label: "Space", flex: 2 },
                    { label: "Date" },
                    { label: "Amount", right: true },
                    { label: "", right: true },
                  ]}
                  rows={detail.data.recentBookings.map((b) => [
                    <div key="space">
                      <div className="font-semibold text-ink">{b.space}</div>
                      <div className="text-[11.5px] text-faint">{b.ref}</div>
                    </div>,
                    b.date,
                    <b key="amount">{b.amount}</b>,
                    <Button
                      key="open"
                      label="Open"
                      sm
                      onClick={() =>
                        router.push(
                          `/bookings?ref=${encodeURIComponent(b.ref)}`,
                        )
                      }
                    />,
                  ])}
                />
              </Card>
            </div>

            <SectionLabel>Recent payments</SectionLabel>
            <div className="mb-[18px]">
              <Card>
                <DataTable
                  emptyLabel="No payments yet"
                  columns={[
                    { label: "Payment", flex: 1.6 },
                    { label: "Date" },
                    { label: "Amount", right: true },
                  ]}
                  rows={detail.data.recentPayments.map((p) => [
                    <div key="method">
                      <div className="font-semibold text-ink">{p.method}</div>
                      <div className="text-[11.5px] text-faint">{p.id}</div>
                    </div>,
                    p.date,
                    <b key="amount">{p.amount}</b>,
                  ])}
                />
              </Card>
            </div>

            <SectionLabel>Activity / audit trail</SectionLabel>
            <div className="mb-[18px]">
              {detail.data.activity.length === 0 ? (
                <div className="rounded-xl bg-bg">
                  <EmptyState title="No admin actions yet" />
                </div>
              ) : (
                <div className="rounded-xl border border-line">
                  {detail.data.activity.map((a) => (
                    <div
                      key={a.id}
                      className="flex items-start gap-2.5 border-b border-line2 px-3.5 py-2.5 last:border-b-0"
                    >
                      <Icon
                        name="history"
                        size={15}
                        className="mt-0.5 text-faint"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-[13px] text-ink">{a.text}</div>
                        <div className="text-[11.5px] text-faint">{a.at}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <SectionLabel>Admin notes</SectionLabel>
            {detail.data.notes.length ? (
              <div className="mb-3 flex flex-col gap-2">
                {detail.data.notes.map((n) => (
                  <div key={n.id} className="rounded-xl bg-bg px-3.5 py-2.5">
                    <div className="whitespace-pre-wrap text-[13px] text-ink">
                      {n.text}
                    </div>
                    <div className="mt-1 text-[11.5px] text-faint">
                      {n.author} · {n.at}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mb-3 text-[12.5px] text-faint">
                No notes on this user yet.
              </div>
            )}
            <TextArea
              rows={3}
              value={note}
              placeholder="Internal note — visible to admins only"
              onChange={(e) => setNote(e.target.value)}
            />
            <div className="flex justify-end">
              <Button
                label="Add note"
                sm
                kind="dark"
                icon={<Icon name="note" size={14} className="text-white" />}
                disabled={!note.trim() || busy}
                onClick={addNote}
              />
            </div>
          </>
        )}
      </Overlay>

      {confirmErase ? (
        <EraseDialog
          name={user.name}
          pending={busy}
          onConfirm={eraseData}
          onClose={() => setConfirmErase(false)}
        />
      ) : null}
    </>
  );
}

/** GDPR erasure confirmation — requires typing the user's name. */
function EraseDialog({
  name,
  pending,
  onConfirm,
  onClose,
}: {
  name: string;
  pending: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const [typed, setTyped] = useState("");
  const matches = typed.trim().toLowerCase() === name.trim().toLowerCase();

  return (
    <Overlay
      kind="modal"
      title="Erase personal data?"
      sub="GDPR right to erasure"
      onClose={onClose}
      footer={
        <div className="flex w-full flex-wrap gap-2.5">
          <Button label="Cancel" onClick={onClose} />
          <div className="flex-1" />
          <Button
            label="Erase permanently"
            kind="redSolid"
            icon={<Icon name="trash" size={15} className="text-white" />}
            disabled={!matches || pending}
            onClick={onConfirm}
          />
        </div>
      }
    >
      <div className="mb-4 flex gap-3 rounded-xl bg-badge-red-bg px-3.5 py-3">
        <Icon name="alert" size={18} className="mt-0.5 flex-none text-red" />
        <div className="text-[13px] leading-relaxed text-badge-red-fg">
          This is <b>irreversible</b>. The account is anonymised: name, email,
          phone and admin notes are wiped and the account is banned. Booking and
          payment records are kept (de-identified) for legal and accounting
          purposes. The action is recorded in the audit log.
        </div>
      </div>
      <FormInput
        label={`Type "${name}" to confirm`}
        value={typed}
        placeholder={name}
        onChange={(e) => setTyped(e.target.value)}
      />
    </Overlay>
  );
}
