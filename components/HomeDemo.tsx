"use client";

import { useEffect, useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Badge, LiveDot } from "@/components/ui";
import { SparkIcon } from "@/components/icons";

const PALETTE = [
  "from-gold to-orange",
  "from-coral to-violet",
  "from-violet to-coral",
];

const START = [
  { label: "Nigerian Jollof", votes: 42 },
  { label: "Ghanaian Jollof", votes: 27 },
  { label: "Mama Put special", votes: 19 },
];

export function HomeDemo() {
  const [votes, setVotes] = useState(START);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      setVotes((current) => {
        const index = Math.floor(Math.random() * current.length);
        return current.map((option, optionIndex) =>
          optionIndex === index
            ? { ...option, votes: option.votes + 1 + Math.floor(Math.random() * 2) }
            : option,
        );
      });
    }, 2400);

    return () => window.clearInterval(timer);
  }, []);

  const total = votes.reduce((sum, option) => sum + option.votes, 0);
  const { leader, hasLeader } = useMemo(() => {
    const sorted = votes.map((option) => option.votes).sort((a, b) => b - a);
    return {
      leader: sorted[0] ?? 0,
      hasLeader: (sorted[0] ?? 0) > (sorted[1] ?? 0),
    };
  }, [votes]);

  return (
    <div className="relative mx-auto w-full max-w-xl">
      <div className="pointer-events-none absolute -inset-8 rounded-[3rem] bg-gradient-to-br from-orange/25 via-coral/10 to-violet/15 blur-3xl animate-drift" />
      <div className="pointer-events-none absolute -right-4 -top-6 hidden rotate-6 animate-float items-center gap-2 rounded-2xl border border-orange/15 bg-surface/95 px-4 py-3 shadow-xl backdrop-blur sm:flex">
        <SparkIcon className="h-4 w-4 text-gold" />
        <span className="text-xs font-bold text-cream/80">Vote counted</span>
      </div>

      <div className="glass relative overflow-hidden rounded-[2rem] p-5 shadow-[0_60px_140px_-60px_rgba(0,0,0,1)] sm:p-7">
        <div className="flex items-center justify-between gap-3">
          <Badge tone="live">
            <LiveDot />
            Live poll
          </Badge>
          <span className="text-xs font-semibold text-cream/45">
            {total.toLocaleString()} votes
          </span>
        </div>

        <h2 className="mt-5 font-display text-2xl font-extrabold leading-tight text-cream sm:text-[28px]">
          Whose jollof wins?
        </h2>
        <p className="mt-1.5 text-sm text-cream/45">
          Scan, tap, done. One vote per phone.
        </p>

        <div className="mt-6 space-y-3.5">
          {votes.map((option, index) => {
            const percent = Math.round((option.votes / total) * 100);
            const isLeader = hasLeader && option.votes === leader;

            return (
              <div key={option.label} className="group">
                <div className="mb-1.5 flex items-baseline justify-between gap-3">
                  <span
                    className={
                      isLeader
                        ? "flex items-center gap-2 text-sm font-bold text-gold"
                        : "text-sm font-semibold text-cream/65"
                    }
                  >
                    {option.label}
                    {isLeader && (
                      <span className="rounded-full bg-gold/15 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.12em] text-gold">
                        Leading
                      </span>
                    )}
                  </span>
                  <span className="text-xs font-bold tabular-nums text-cream/45">
                    {percent}%
                  </span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-orange/[0.08]">
                  <div
                    className={`bar-grow h-full rounded-full bg-gradient-to-r ${PALETTE[index]} transition-[width] duration-700 ease-out`}
                    style={{ width: `${Math.max(percent, 2)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex items-center gap-4 rounded-2xl border border-orange/10 bg-orange/[0.04] p-3.5">
          <div className="rounded-xl bg-surface p-1.5 ring-1 ring-cream/10">
            <QRCodeSVG
              value="https://owambe-polls.vercel.app"
              size={58}
              level="M"
              bgColor="#ffffff"
              fgColor="#3d1028"
              marginSize={1}
              title="Sample Owambe Polls QR code"
            />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-cream">Scan to vote</p>
            <p className="mt-0.5 text-xs leading-relaxed text-cream/45">
              Your guests vote from their phones. No app. No sign-up.
            </p>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-5 -left-3 hidden -rotate-3 animate-float-slow items-center gap-2 rounded-2xl border border-orange/12 bg-surface/95 px-4 py-2.5 shadow-xl backdrop-blur sm:flex">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-pulse-dot rounded-full bg-lime" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-lime" />
        </span>
        <span className="text-[11px] font-bold text-cream/70">
          128 phones in the room
        </span>
      </div>
    </div>
  );
}
