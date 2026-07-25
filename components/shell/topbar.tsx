"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { SearchBox } from "@/components/ui/search-box";
import { NotificationBell } from "./notification-bell";
import { ThemeToggle } from "./theme-toggle";

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const [q, setQ] = useState("");
  return (
    <div className="flex h-16 flex-none items-center gap-4 border-b border-line bg-card px-4 sm:px-7">
      <button
        type="button"
        onClick={onMenu}
        aria-label="Open menu"
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-sub lg:hidden"
      >
        <Menu size={18} />
      </button>

      <div className="hidden max-w-[420px] flex-1 sm:block">
        <SearchBox
          value={q}
          onChange={setQ}
          placeholder="Search users, bookings, listings…"
        />
      </div>

      <div className="ml-auto flex items-center gap-4">
        <ThemeToggle />
        <NotificationBell />
        <Link
          href="/settings"
          className="flex items-center gap-[9px] border-l border-line pl-4"
          aria-label="Profile and settings"
        >
          <Avatar
            initials="SA"
            color="linear-gradient(135deg,#0A84FF,#1D4ED8)"
          />
          <div className="hidden md:block">
            <div className="text-[13px] font-bold text-ink">S. Admin</div>
            <div className="text-[11px] text-sub">admin@parkandrelax.com</div>
          </div>
        </Link>
      </div>
    </div>
  );
}
