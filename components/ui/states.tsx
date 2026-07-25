import type { ReactNode } from "react";
import { Button } from "./button";
import { Icon } from "./icon";

export function Spinner({ size = 20 }: { size?: number }) {
  return (
    <span
      className="inline-block animate-spin rounded-full border-2 border-line border-t-blue"
      style={{ width: size, height: size }}
      role="status"
      aria-label="Loading"
    />
  );
}

function Center({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      {children}
    </div>
  );
}

/** Loading state driven by Query `isPending`. */
export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <Center>
      <Spinner />
      <div className="text-[13px] font-semibold text-sub">{label}</div>
    </Center>
  );
}

/** Empty state driven by an empty result set. */
export function EmptyState({
  title = "Nothing here yet",
  hint,
}: {
  title?: string;
  hint?: string;
}) {
  return (
    <Center>
      <div className="text-[13.5px] font-semibold text-faint">{title}</div>
      {hint ? <div className="text-[12.5px] text-faint">{hint}</div> : null}
    </Center>
  );
}

/** Error state driven by Query `isError`, with an optional retry. */
export function ErrorState({
  message = "Something went wrong loading this data.",
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <Center>
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-badge-red-bg">
        <Icon name="alert" size={20} className="text-badge-red-fg" />
      </div>
      <div className="text-[13.5px] font-semibold text-ink">{message}</div>
      {onRetry ? <Button label="Retry" sm onClick={onRetry} /> : null}
    </Center>
  );
}
