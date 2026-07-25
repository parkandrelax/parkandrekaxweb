"use client";

import { useState } from "react";
import { useToast } from "@/components/shell/toast";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardTitle,
  FormInput,
  Icon,
} from "@/components/ui";

export default function SettingsPage() {
  const toast = useToast();
  const [name, setName] = useState("S. Admin");
  const [email, setEmail] = useState("admin@parkandrelax.com");
  const [prefs, setPrefs] = useState({
    approvals: true,
    payments: true,
    weekly: false,
  });

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-[22px]">
        <div className="text-2xl font-extrabold tracking-[-.5px] text-ink">
          Settings
        </div>
        <div className="mt-1 text-[13.5px] text-sub">
          Manage your profile and portal preferences
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {/* Profile */}
        <Card>
          <CardTitle title="Profile" />
          <div className="p-5">
            <div className="mb-5 flex items-center gap-3.5">
              <Avatar
                initials="SA"
                color="linear-gradient(135deg,#0A84FF,#1D4ED8)"
                size={54}
              />
              <div className="flex-1">
                <div className="text-[16px] font-extrabold text-ink">
                  S. Admin
                </div>
                <div className="mt-0.5 text-[13px] text-sub">Super Admin</div>
              </div>
              <Badge label="Super Admin" kind="blue" />
            </div>
            <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
              <FormInput
                label="Full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <FormInput
                label="Work email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <Button
              label="Save changes"
              kind="primary"
              onClick={() => toast("Profile updated")}
            />
          </div>
        </Card>

        {/* Appearance */}
        <Card>
          <CardTitle title="Appearance" />
          <div className="flex items-center justify-between p-5">
            <div>
              <div className="text-[14px] font-bold text-ink">Theme</div>
              <div className="mt-0.5 text-[12.5px] text-sub">
                Dark is the default. Your choice is saved to this device.
              </div>
            </div>
            <ThemeToggle />
          </div>
        </Card>

        {/* Notifications */}
        <Card>
          <CardTitle title="Notifications" />
          <div className="divide-y divide-line2">
            <ToggleRow
              label="Approval requests"
              hint="New host and listing submissions"
              on={prefs.approvals}
              onToggle={() =>
                setPrefs((p) => ({ ...p, approvals: !p.approvals }))
              }
            />
            <ToggleRow
              label="Payment alerts"
              hint="Failed payments and payout batches"
              on={prefs.payments}
              onToggle={() =>
                setPrefs((p) => ({ ...p, payments: !p.payments }))
              }
            />
            <ToggleRow
              label="Weekly summary"
              hint="A Monday digest of platform performance"
              on={prefs.weekly}
              onToggle={() => setPrefs((p) => ({ ...p, weekly: !p.weekly }))}
            />
          </div>
        </Card>

        {/* Security */}
        <Card>
          <CardTitle title="Security" />
          <div className="flex flex-wrap gap-2.5 p-5">
            <Button
              label="Reset 2FA"
              icon={<Icon name="key" size={15} className="text-sub" />}
              onClick={() => toast("2FA reset link sent")}
            />
            <Button
              label="Change password"
              onClick={() => toast("Password reset link sent")}
            />
          </div>
        </Card>
      </div>
    </div>
  );
}

function ToggleRow({
  label,
  hint,
  on,
  onToggle,
}: {
  label: string;
  hint: string;
  on: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-center justify-between px-5 py-4">
      <div>
        <div className="text-[14px] font-bold text-ink">{label}</div>
        <div className="mt-0.5 text-[12.5px] text-sub">{hint}</div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={onToggle}
        className={`relative h-6 w-11 flex-none rounded-full transition-colors ${
          on ? "bg-blue" : "bg-line"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-all ${
            on ? "left-[22px]" : "left-0.5"
          }`}
        />
      </button>
    </div>
  );
}
