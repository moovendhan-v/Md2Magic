import type { ReactNode } from "react";
import { Icon } from "@/components/common/icon";
import { Button } from "@/components/ui/button";

/**
 * While it is not known yet who is here. With `onRetry` it is an error: a "Try again" button instead of endless waiting.
 * The app gives it a `head`; an exported deck, which shows this too, has none. */
export function BootScreen({ label, head, onRetry, retrying }: { label: string; head?: ReactNode; onRetry?: () => void; retrying?: boolean }) {
  return (
    <div className="flex h-dvh flex-col bg-background p-3">
      {head}
      <div className="grid flex-1 place-items-center">
        {onRetry ? (
          <div className="flex max-w-md flex-col items-center gap-4 px-6 text-center text-sm text-muted-foreground">
            <span role="alert" className="flex items-center gap-2"><Icon name="warning" />{label}</span>
            <Button size="sm" variant="outline" disabled={retrying} onClick={onRetry}>{retrying ? "Trying again…" : "Try again"}</Button>
          </div>
        ) : (
          <span role="status" className="block h-[3px] w-28 overflow-hidden rounded-full bg-muted">
            <span aria-hidden className="boot-bar block h-full w-2/5 rounded-full bg-primary" />
            <span className="sr-only">{label}</span>
          </span>
        )}
      </div>
    </div>
  );
}
