"use client";

import { useEffect, useState } from "react";
import { LiveResults } from "@/components/LiveResults";
import { QRCodeDisplay } from "@/components/QRCodeDisplay";
import { FullscreenIcon, MinimizeIcon } from "@/components/icons";
import { Badge, Brand, LiveDot, cn } from "@/components/ui";
import type { Poll, ResultRow } from "@/lib/types";

export function PresentationScreen({
  poll,
  results,
  voteUrl,
  images,
}: {
  poll: Poll;
  results: ResultRow[];
  voteUrl: string;
  images?: Record<number, string | string[]>;
}) {
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    const onChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onChange);
    onChange();
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // Some browsers block fullscreen; the screen still works as-is.
    }
  }

  return (
    <main className="page-glow relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 dot-grid opacity-[0.14]" />
      <div className="pointer-events-none absolute -left-40 top-1/4 h-[28rem] w-[28rem] animate-drift rounded-full bg-orange/25 blur-[120px]" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-[26rem] w-[26rem] animate-drift-slow rounded-full bg-violet/25 blur-[120px]" />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[100rem] flex-col px-5 py-5 sm:px-10 sm:py-8">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <Brand />
          <div className="flex items-center gap-2 sm:gap-3">
            <Badge tone={poll.is_open ? "live" : "closed"}>
              {poll.is_open && <LiveDot />}
              {poll.is_open ? "Voting open" : "Voting closed"}
            </Badge>
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-pressed={fullscreen}
              className="inline-flex items-center gap-2 rounded-full border border-orange/15 bg-orange/[0.06] px-4 py-2 text-xs font-bold text-cream/60 backdrop-blur-md transition hover:border-orange/30 hover:text-cream"
            >
              {fullscreen ? (
                <MinimizeIcon className="h-4 w-4" />
              ) : (
                <FullscreenIcon className="h-4 w-4" />
              )}
              <span className="hidden sm:inline">
                {fullscreen ? "Exit fullscreen" : "Fullscreen"}
              </span>
            </button>
          </div>
        </header>

        <div className="grid flex-1 items-center gap-8 py-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14 lg:py-10">
          <section>
            <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-gold">
              Owambe Polls · Live
            </p>
            <h1 className="animate-rise mt-4 max-w-[18ch] font-display text-[clamp(2.5rem,5.4vw,5.2rem)] font-extrabold leading-[0.98] tracking-[-0.035em] text-cream">
              {poll.question}
            </h1>

            <div
              className={cn(
                "glass mt-8 flex max-w-2xl flex-col gap-5 rounded-[1.8rem] p-4 sm:flex-row sm:items-center sm:p-5",
              )}
            >
              <div className="animate-pop w-[164px] shrink-0 sm:w-[196px]">
                <QRCodeDisplay
                  value={voteUrl}
                  size={196}
                  faded={!poll.is_open}
                />
              </div>
              <div className="min-w-0">
                <p className="font-display text-2xl font-extrabold leading-tight text-cream">
                  {poll.is_open
                    ? "Scan the QR code and cast your vote!"
                    : "Voting has ended. Thanks for taking part!"}
                </p>
                <p className="mt-3 break-all font-mono text-[11px] leading-relaxed text-cream/40 sm:text-xs">
                  {voteUrl}
                </p>
                <p className="mt-3 text-xs font-semibold text-cream/35">
                  One vote per phone. No sign-up.
                </p>
              </div>
            </div>
          </section>

          <section className="min-w-0">
            <LiveResults
              pollId={poll.id}
              initialResults={results}
              variant="present"
              images={images}
            />
            {!poll.is_open && (
              <p className="mt-4 text-center text-sm font-bold uppercase tracking-[0.18em] text-cream/40">
                Voting closed · Final results
              </p>
            )}
          </section>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-orange/[0.08] pt-4 text-[11px] font-semibold text-cream/25">
          <span className="font-mono uppercase tracking-[0.16em]">
            Poll code · {poll.code}
          </span>
          <span>Results update automatically. No refresh needed.</span>
        </footer>
      </div>
    </main>
  );
}
