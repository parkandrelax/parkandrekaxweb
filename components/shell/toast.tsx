"use client";

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Icon } from "@/components/ui/icon";

const ToastContext = createContext<(msg: string) => void>(() => {});

/** `const toast = useToast(); toast("Saved")` — bottom-center, auto-dismiss. */
export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const toast = useCallback((m: string) => {
    if (timer.current) clearTimeout(timer.current);
    setMsg(m);
    timer.current = setTimeout(() => setMsg(null), 2100);
  }, []);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      {msg ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-7 left-1/2 z-[60] flex -translate-x-1/2 animate-toast items-center gap-2.5 rounded-xl bg-navy px-5 py-[13px] text-[13.5px] font-bold text-white shadow-toast"
        >
          <span className="flex h-[22px] w-[22px] flex-none items-center justify-center rounded-full bg-green">
            <Icon
              name="check"
              size={13}
              strokeWidth={3}
              className="text-white"
            />
          </span>
          {msg}
        </div>
      ) : null}
    </ToastContext.Provider>
  );
}
