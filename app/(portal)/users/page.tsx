"use client";

import { useState } from "react";
import {
  Avatar,
  Badge,
  Button,
  Card,
  DataTable,
  ErrorState,
  Field,
  FilterDropdown,
  Icon,
  LoadingState,
  NameCell,
  Overlay,
  PageHead,
  Pager,
  SearchBox,
  SectionLabel,
} from "@/components/ui";
import { useToast } from "@/components/shell/toast";
import { useSetUserStatus, useUsers } from "@/lib/query/hooks";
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
            onClick={() => toast("Users exported to CSV")}
          />
        }
      />

      <Card>
        <div className="flex gap-3 border-b border-line2 px-5 py-3.5">
          <SearchBox
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(0);
            }}
            placeholder="Search by name or email"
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
          onResetPassword={() => {
            setActive(null);
            toast("Password reset link sent");
          }}
        />
      ) : null}
    </div>
  );
}

function UserDrawer({
  user,
  onClose,
  onStatus,
  onResetPassword,
}: {
  user: User;
  onClose: () => void;
  onStatus: (id: string, status: UserStatus) => void;
  onResetPassword: () => void;
}) {
  return (
    <Overlay
      kind="drawer"
      title={user.name}
      sub={`User · ${user.id.toUpperCase()}`}
      onClose={onClose}
      footer={
        <div className="flex w-full gap-2.5">
          <Button
            label="Reset password"
            icon={<Icon name="key" size={15} className="text-sub" />}
            onClick={onResetPassword}
          />
          <div className="flex-1" />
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
        <div className="flex-1">
          <div className="text-[18px] font-extrabold text-ink">{user.name}</div>
          <div className="mt-0.5 text-[13px] text-sub">{user.email}</div>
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
            <div className="text-[19px] font-extrabold text-ink">{s.value}</div>
            <div className="mt-0.5 text-[11.5px] font-semibold text-sub">
              {s.label}
            </div>
          </div>
        ))}
      </div>

      <SectionLabel>Account</SectionLabel>
      <Field label="Phone" value={user.phone} />
      <Field label="Member since" value={user.joined} />
      <div className="mb-[18px] flex gap-2">
        {user.roles.map((r) => (
          <Badge key={r} label={r} kind="blue" />
        ))}
      </div>

      <SectionLabel>Recent bookings</SectionLabel>
      <Card>
        <DataTable
          columns={[
            { label: "Space", flex: 2 },
            { label: "Date" },
            { label: "Amount", right: true },
          ]}
          rows={[
            ["Heathrow T5 Secure", "13 May", <b key="a">£11.90</b>],
            ["Kew Riverside Lot", "05 May", <b key="a">£18.00</b>],
          ]}
        />
      </Card>
    </Overlay>
  );
}
