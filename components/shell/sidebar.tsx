"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Avatar } from "@/components/ui/avatar";
import { Icon } from "@/components/ui/icon";
import { data } from "@/lib/data";
import { canAccess, endSession } from "@/lib/auth/session";
import { useSession } from "@/lib/auth/use-session";
import { useToast } from "./toast";
import { NAV } from "./nav";

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const toast = useToast();
  const router = useRouter();
  const session = useSession();
  const role = session?.role ?? "Super Admin";
  const initials = (session?.name ?? "S. Admin")
    .split(/[\s.]+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const signOut = async () => {
    await data.auth.signOut().catch(() => undefined);
    endSession();
    toast("Signed out");
    router.push("/login");
  };

  const groups = NAV.map((g) => ({
    ...g,
    items: g.items.filter((i) => canAccess(role, i.href)),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="flex h-full w-full flex-col overflow-y-auto bg-navy px-4 py-[22px]">
      {/* Brand */}
      <div className="flex items-center gap-[11px] px-2 pb-[22px]">
        <div className="flex h-[38px] w-[38px] items-center justify-center rounded-[10px] bg-white text-[13px] font-black text-navy">
          P&amp;R
        </div>
        <div>
          <div className="text-[14.5px] font-extrabold tracking-[-.2px] text-white">
            Park &amp; Relax
          </div>
          <div className="text-[11px] font-bold tracking-[.5px] text-[#5DAFF6]">
            ADMIN PORTAL
          </div>
        </div>
      </div>

      {/* Nav */}
      <div className="flex-1">
        {groups.map((group) => (
          <div key={group.group} className="mb-4">
            <div className="px-3.5 pb-2 text-[10.5px] font-bold uppercase tracking-[.8px] text-[#5A7286]">
              {group.group}
            </div>
            {group.items.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={`relative mb-0.5 flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13.5px] ${
                    active
                      ? "bg-[rgba(10,132,255,0.18)] font-bold text-white"
                      : "font-semibold text-[#9FB3C8] hover:bg-[rgba(255,255,255,0.05)]"
                  }`}
                >
                  {active ? (
                    <span className="absolute -left-2.5 top-1/2 h-[18px] w-1 -translate-y-1/2 rounded-full bg-blue" />
                  ) : null}
                  <Icon
                    name={item.icon}
                    size={19}
                    strokeWidth={active ? 2 : 1.7}
                    className={active ? "text-[#5DAFF6]" : "text-[#7E96AE]"}
                  />
                  {item.label}
                </Link>
              );
            })}
          </div>
        ))}
      </div>

      {/* Account footer */}
      <div className="flex items-center gap-[11px] border-t border-[rgba(255,255,255,0.08)] pt-3.5">
        <Link
          href="/settings"
          onClick={onNavigate}
          className="flex min-w-0 flex-1 items-center gap-[11px]"
        >
          <Avatar
            initials={initials}
            color="linear-gradient(135deg,#0A84FF,#1D4ED8)"
          />
          <div className="min-w-0 flex-1">
            <div className="truncate text-[13px] font-bold text-white">
              {session?.name ?? "S. Admin"}
            </div>
            <div className="text-[11px] text-[#7E96AE]">{role}</div>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => void signOut()}
          aria-label="Sign out"
          className="flex cursor-pointer"
        >
          <Icon name="logout" size={18} className="text-[#7E96AE]" />
        </button>
      </div>
    </div>
  );
}
