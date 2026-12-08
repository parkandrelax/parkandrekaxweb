"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon, type IconName } from "@/components/ui/icon";
import { Spinner } from "@/components/ui/states";
import { useNotifications } from "@/lib/query/hooks";
import { useToast } from "./toast";

export function NotificationBell() {
  const { data: notifs, isPending } = useNotifications();
  const [open, setOpen] = useState(false);
  const [read, setRead] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const toast = useToast();

  const unread = read ? 0 : (notifs?.filter((n) => n.unread).length ?? 0);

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
        aria-label="Notifications"
        onClick={() => {
          setOpen((o) => !o);
          setRead(true);
        }}
        className="relative flex"
      >
        <Icon
          name="bell"
          size={21}
          className={open ? "text-blue" : "text-sub"}
        />
        {unread ? (
          <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full border-2 border-card bg-solid-red px-1 text-[9.5px] font-extrabold text-white">
            {unread}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="absolute right-0 top-[calc(100%+12px)] z-40 w-[366px] animate-pop overflow-hidden rounded-2xl border border-line bg-card shadow-panel">
          <div className="flex items-center justify-between border-b border-line2 px-4 py-3.5">
            <div className="text-[14.5px] font-extrabold text-ink">
              Notifications
            </div>
            <button
              type="button"
              onClick={() => toast("All marked read")}
              className="cursor-pointer text-[12.5px] font-bold text-blue"
            >
              Mark all read
            </button>
          </div>

          <div className="ap-scroll max-h-[348px] overflow-y-auto">
            {isPending ? (
              <div className="flex justify-center py-8">
                <Spinner />
              </div>
            ) : (
              notifs?.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => toast("Opening notification")}
                  className={`flex w-full gap-3 border-b border-line2 px-4 py-3.5 text-left ${
                    n.unread ? "bg-blue/[0.04]" : ""
                  }`}
                >
                  <div
                    className="flex h-[38px] w-[38px] flex-none items-center justify-center rounded-[10px]"
                    style={{ background: n.tint, color: n.icColor }}
                  >
                    <Icon name={n.ic as IconName} size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-2">
                      <div className="text-[13px] font-bold text-ink">
                        {n.title}
                      </div>
                      <div className="flex-none text-[11px] font-semibold text-faint">
                        {n.time}
                      </div>
                    </div>
                    <div className="mt-0.5 text-[12px] leading-[1.4] text-sub">
                      {n.body}
                    </div>
                  </div>
                  {n.unread ? (
                    <span className="mt-1 h-2 w-2 flex-none self-center rounded-full bg-blue" />
                  ) : null}
                </button>
              ))
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setOpen(false);
              router.push("/audit-log");
            }}
            className="w-full cursor-pointer border-t border-line2 px-4 py-3 text-center text-[13px] font-bold text-blue"
          >
            View all activity
          </button>
        </div>
      ) : null}
    </div>
  );
}
