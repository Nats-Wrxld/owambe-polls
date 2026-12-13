"use client";

import { useActionState, useMemo, useState, useTransition } from "react";
import { vote } from "@/app/p/[code]/actions";
import { ConfettiCelebration } from "@/components/ConfettiCelebration";
import { LiveResults } from "@/components/LiveResults";
import { VoteOption } from "@/components/VoteOption";
import { CheckIcon, SparkIcon } from "@/components/icons";
import { Badge, LiveDot, Spinner, cn } from "@/components/ui";
import type { Poll, PollOption, ResultRow, VoteResult } from "@/lib/types";
import { parseAltUrls } from "@/lib/image-utils";

const initialState: VoteResult = { status: "idle" };

type Props = {
  poll: Poll;
  options: PollOption[];
  initialResults: ResultRow[];
  hasVoted: boolean;
  initialTotal: number;
};

export function VoteExperience({
  poll,
  options,
  initialResults,
  hasVoted,
  initialTotal,
}: Props) {
  const [state, dispatch, pending] = useActionState(vote, initialState);
  const [dispatching, startTransition] = useTransition();
  const busy = pending || dispatching;
  const [selected, setSelected] = useState<number | null>(null);

  const results = state.results ?? initialResults;
  const total = useMemo(
    () => results.reduce((sum, row) => sum + row.votes, 0),
    [results],
  );

  const closedByServer = state.message === "This poll is closed.";
  const pollClosed = !poll.is_open || closedByServer;
  const showingResults =
    hasVoted ||
    pollClosed ||
    state.status === "success" ||
    state.status === "already";
  const activeSelected = state.status === "error" ? null : selected;

  function choose(optionId: number) {
    if (busy || showingResults) return;

    setSelected(optionId);
    const data = new FormData();
    data.set("code", poll.code);
    data.set("optionId", String(optionId));
    startTransition(() => {
      dispatch(data);
    });
  }

  return (
    <div>
      <ConfettiCelebration fire={state.status === "success"} />

      <div className="text-center">
        <Badge tone={pollClosed ? "closed" : "live"}>
          {!pollClosed && <LiveDot />}
          {pollClosed ? "Voting closed" : "Live poll"}
        </Badge>

        <h1 className="mt-5 font-display text-[clamp(1.9rem,6.5vw,2.9rem)] font-extrabold leading-[1.05] text-cream">
          {poll.question}
        </h1>

        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-cream/50">
          {showingResults
            ? "Votes are anonymous. Results update live as the room votes."
            : "Tap an option to cast your vote. One vote per phone."}
        </p>

        {!showingResults && initialTotal > 0 && (
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-orange/10 bg-orange/[0.03] px-3 py-1 text-[11px] font-semibold text-cream/45">
            <SparkIcon className="h-3 w-3 text-gold" />
            {initialTotal.toLocaleString()}{" "}
            {initialTotal === 1 ? "vote" : "votes"} so far
          </p>
        )}
      </div>

      {state.status === "success" && (
        <div
          role="status"
          className="animate-pop mt-6 flex items-start gap-3 rounded-2xl border border-lime/25 bg-lime/10 px-4 py-3.5 text-left"
        >
          <span className="mt-0.5 grid h-6 w-6 shrink-0 animate-pop place-items-center rounded-full bg-lime text-ink">
            <CheckIcon className="h-3.5 w-3.5" />
          </span>
          <div>
            <p className="text-sm font-extrabold text-lime">Vote counted!</p>
            <p className="mt-0.5 text-xs leading-relaxed text-lime/70">
              Thank you for voting. The results below move live.
            </p>
          </div>
        </div>
      )}

      {state.status === "error" && (
        <div
          role="alert"
          className="animate-pop mt-6 rounded-2xl border border-coral/30 bg-coral/10 px-4 py-3.5 text-sm font-semibold leading-relaxed text-coral"
        >
          {state.message}
        </div>
      )}

      {state.status === "already" && (
        <div
          role="status"
          className="mt-6 rounded-2xl border border-gold/25 bg-gold/10 px-4 py-3.5 text-sm font-semibold leading-relaxed text-gold"
        >
          You&apos;ve already voted on this poll. Here are the live results.
        </div>
      )}

      {hasVoted && state.status === "idle" && (
        <div
          role="status"
          className="mt-6 rounded-2xl border border-gold/25 bg-gold/10 px-4 py-3.5 text-sm font-semibold leading-relaxed text-gold"
        >
          You&apos;ve already voted on this poll. Here are the live results.
        </div>
      )}

      {pollClosed && !hasVoted && state.status === "idle" && (
        <div
          role="status"
          className="mt-6 rounded-2xl border border-orange/15 bg-orange/[0.04] px-4 py-3.5 text-sm font-semibold leading-relaxed text-cream/65"
        >
          This poll is closed. Here are the final results.
        </div>
      )}

      {showingResults ? (
        <LiveResults
          pollId={poll.id}
          initialResults={results}
          className="mt-5"
          images={Object.fromEntries(
            options.map((o) => [
              o.id,
              o.media_type !== "video" && o.media_url
                ? [o.media_url, ...parseAltUrls(o.media_alt_urls)]
                : [],
            ]),
          )}
        />
      ) : (
        <>
          <ul className="mt-6 space-y-3" aria-busy={busy}>
            {options.map((option, index) => (
              <VoteOption
                key={option.id}
                option={option}
                index={index}
                selected={activeSelected === option.id}
                disabled={busy}
                onSelect={choose}
              />
            ))}
          </ul>

          <div
            className={cn(
              "mt-4 flex min-h-6 items-center justify-center gap-2 text-xs font-semibold",
              busy ? "text-gold" : "text-cream/30",
            )}
            aria-live="polite"
          >
            {busy ? (
              <>
                <Spinner className="h-3.5 w-3.5" />
                Casting your vote…
              </>
            ) : (
              <>One vote per phone. Choose carefully.</>
            )}
          </div>
        </>
      )}

      {showingResults && total >= 0 && (
        <p className="mt-4 text-center text-[11px] font-semibold text-cream/25">
          {pollClosed
            ? "Voting is closed. These are the final counts."
            : "Results refresh automatically. No need to reload."}
        </p>
      )}
    </div>
  );
}
