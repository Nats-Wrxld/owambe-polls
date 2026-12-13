"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { percentage } from "@/lib/validation";
import type { ResultRow } from "@/lib/types";
import { LiveDot, cn } from "@/components/ui";
import { OptionImage } from "@/components/OptionImage";

const BAR_COLORS = [
  "from-[#ffd1e6] to-[#ff2e7e]",
  "from-[#ff7ab0] to-[#d18cff]",
  "from-[#d18cff] to-[#ff5c8a]",
  "from-[#ff5c8a] to-[#ffd1e6]",
  "from-[#ffa8cf] to-[#ff3d8f]",
  "from-[#9ec7ff] to-[#d18cff]",
];

type Props = {
  pollId: number;
  initialResults: ResultRow[];
  variant?: "card" | "present";
  className?: string;
  images?: Record<number, string | string[]>;
};

export function LiveResults({
  pollId,
  initialResults,
  variant = "card",
  className,
  images,
}: Props) {
  const [results, setResults] = useState<ResultRow[]>(initialResults);
  const [live, setLive] = useState(false);
  const isPresent = variant === "present";

  useEffect(() => {
    let cancelled = false;
    let channel:
      | ReturnType<ReturnType<typeof createClient>["channel"]>
      | null = null;
    let timer: number | null = null;
    let debounce: number | null = null;

    let supabase: ReturnType<typeof createClient> | null = null;
    try {
      supabase = createClient();
    } catch {
      return;
    }

    async function refresh() {
      try {
        const { data } = await supabase!
          .from("poll_results")
          .select("option_id, votes")
          .eq("poll_id", pollId);

        if (cancelled || !data) return;

        setResults((current) =>
          current.map((row) => {
            const found = (
              data as { option_id: number; votes: number }[]
            ).find((item) => item.option_id === row.optionId);
            return found
              ? { ...row, votes: Number(found.votes ?? 0) }
              : row;
          }),
        );
      } catch {
        // The 5-second fallback below retries. Keep the current numbers.
      }
    }

    function scheduleRefresh() {
      if (debounce) window.clearTimeout(debounce);
      debounce = window.setTimeout(() => void refresh(), 220);
    }

    void refresh();

    try {
      channel = supabase
        .channel(`owambe-poll-${pollId}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "votes",
            filter: `poll_id=eq.${pollId}`,
          },
          scheduleRefresh,
        )
        .subscribe((status: string) => {
          if (cancelled) return;
          if (status === "SUBSCRIBED") setLive(true);
          if (
            status === "CHANNEL_ERROR" ||
            status === "TIMED_OUT" ||
            status === "CLOSED"
          ) {
            setLive(false);
          }
        });
    } catch {
      // The 5-second fallback still keeps the numbers fresh.
    }

    timer = window.setInterval(() => void refresh(), 5000);

    return () => {
      cancelled = true;
      if (debounce) window.clearTimeout(debounce);
      if (timer) window.clearInterval(timer);
      if (channel) supabase?.removeChannel(channel);
    };
  }, [pollId]);

  const total = useMemo(
    () => results.reduce((sum, row) => sum + row.votes, 0),
    [results],
  );
  const { topVotes, hasLeader } = useMemo(() => {
    const sorted = results
      .map((row) => row.votes)
      .sort((a, b) => b - a);
    const top = sorted[0] ?? 0;
    const second = sorted[1] ?? 0;
    return { topVotes: top, hasLeader: top > 0 && top > second };
  }, [results]);

  return (
    <section
      className={cn(
        "glass-soft rounded-[1.6rem] p-5 sm:p-6",
        isPresent && "glass rounded-[2rem] p-6 sm:p-8",
        className,
      )}
      aria-label="Live poll results"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p
            className={cn(
              "flex items-center gap-2 font-bold uppercase tracking-[0.18em] text-cream/45",
              isPresent ? "text-xs" : "text-[10px]",
            )}
          >
            <span className={cn("text-coral", live ? "opacity-100" : "opacity-40")}>
              <LiveDot />
            </span>
            {live ? "Live results" : "Results"}
          </p>
          <p
            className={cn(
              "mt-1 font-display font-extrabold text-cream",
              isPresent ? "text-5xl sm:text-6xl" : "text-3xl",
            )}
          >
            <span key={total} className="inline-block animate-tick">
              {total.toLocaleString()}
            </span>
            <span
              className={cn(
                "ml-2 font-sans font-bold uppercase tracking-[0.14em] text-cream/40",
                isPresent ? "text-sm" : "text-[11px]",
              )}
            >
              {total === 1 ? "vote" : "votes"}
            </span>
          </p>
        </div>
        {!live && (
          <span className="text-[10px] font-semibold text-cream/30">
            Refreshing every 5s
          </span>
        )}
      </div>

      {total === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-orange/15 px-5 py-8 text-center">
          <p className="font-display text-lg font-bold text-cream/70">
            No votes yet.
          </p>
          <p className="mt-1.5 text-sm text-cream/40">
            Scan the QR code and be the first to vote.
          </p>
        </div>
      ) : (
        <ul
          className={cn("mt-6 space-y-4", isPresent && "space-y-5 sm:space-y-6")}
        >
          {results.map((row, index) => {
            const percent = percentage(row.votes, total);
            const leading = hasLeader && row.votes === topVotes;

            return (
              <li key={row.optionId}>
                <div className="mb-2 flex items-baseline justify-between gap-3">
                  <span
                    className={cn(
                      "flex min-w-0 items-center gap-2 font-bold leading-snug",
                      isPresent
                        ? "text-xl sm:text-2xl"
                        : "text-sm sm:text-[15px]",
                      leading ? "text-gold" : "text-cream/80",
                    )}
                  >
                    <OptionImage
                      urls={(() => {
                        const value = images?.[row.optionId];
                        if (!value) return [];
                        return Array.isArray(value) ? value : [value];
                      })()}
                      alt={row.label}
                      containerClassName="h-8 w-8 shrink-0 overflow-hidden rounded-lg border border-orange/10 bg-orange/[0.04] sm:h-9 sm:w-9"
                      label={row.label}
                    />
                    <span className="truncate">{row.label}</span>
                    {leading && (
                      <span
                        className={cn(
                          "shrink-0 rounded-full bg-gold/15 font-extrabold uppercase tracking-[0.12em] text-gold",
                          isPresent
                            ? "px-2.5 py-1 text-[10px]"
                            : "px-2 py-0.5 text-[9px]",
                        )}
                      >
                        Leading
                      </span>
                    )}
                  </span>
                  <span
                    className={cn(
                      "shrink-0 text-right font-bold tabular-nums",
                      isPresent
                        ? "text-xl sm:text-2xl"
                        : "text-sm",
                      leading ? "text-gold" : "text-cream/60",
                    )}
                  >
                    {percent}%
                    <span
                      className={cn(
                        "ml-2 font-semibold text-cream/35",
                        isPresent ? "text-sm" : "text-[11px]",
                      )}
                    >
                      {row.votes.toLocaleString()}
                    </span>
                  </span>
                </div>
                <div
                  className={cn(
                    "overflow-hidden rounded-full bg-orange/[0.08]",
                    isPresent ? "h-5 sm:h-6" : "h-3",
                  )}
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={percent}
                  aria-label={`${row.label}: ${row.votes} votes, ${percent}%`}
                >
                  <div
                    className={cn(
                      "bar-grow h-full rounded-full bg-gradient-to-r transition-[width] duration-700 ease-out",
                      BAR_COLORS[index % BAR_COLORS.length],
                      leading && "bar-shimmer",
                    )}
                    style={{
                      width: `${percent > 0 ? Math.max(percent, 2) : 0}%`,
                      animationDelay: `${index * 90}ms`,
                    }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
