"use client";

import { useState, useTransition } from "react";
import { setPollOpen } from "@/app/dashboard/actions";
import { Spinner, cn } from "@/components/ui";

export function PollActions({
  pollId,
  isOpen,
  question,
}: {
  pollId: number;
  isOpen: boolean;
  question: string;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function toggle() {
    setError(null);
    startTransition(async () => {
      const result = await setPollOpen(pollId, !isOpen);
      if (result.error) setError(result.error);
    });
  }

  return (
    <div className="flex flex-col items-start gap-1.5">
      <button
        type="button"
        onClick={toggle}
        disabled={pending}
        aria-label={`${isOpen ? "Close" : "Reopen"} voting for ${question}`}
        className={cn(
          "inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold transition disabled:opacity-60",
          isOpen
            ? "text-cream/55 hover:bg-coral/10 hover:text-coral"
            : "text-lime hover:bg-lime/10",
        )}
      >
        {pending && <Spinner className="h-3.5 w-3.5" />}
        {pending ? "Saving…" : isOpen ? "Close voting" : "Reopen poll"}
      </button>
      {error && (
        <p role="alert" className="text-xs font-semibold text-coral">
          {error}
        </p>
      )}
    </div>
  );
}
