import Link from "next/link";
import type { ReactNode } from "react";
import { LogoMark } from "@/components/logo-mark";

export function cn(
  ...values: (string | false | null | undefined)[]
): string {
  return values.filter(Boolean).join(" ");
}

export const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-orange to-coral px-6 py-3.5 text-sm font-extrabold text-white shadow-[0_18px_46px_-14px_rgba(225,86,155,0.6)] transition duration-300 hover:-translate-y-0.5 hover:scale-[1.02] hover:from-coral hover:to-orange active:translate-y-0 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60";

export const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-full border border-orange/15 bg-orange/[0.06] px-5 py-3 text-sm font-bold text-cream backdrop-blur-md transition hover:-translate-y-0.5 hover:border-orange/30 hover:bg-orange/[0.1] disabled:pointer-events-none disabled:opacity-50";

export const ghostButton =
  "inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-cream/70 transition hover:bg-orange/[0.06] hover:text-cream disabled:pointer-events-none disabled:opacity-50";

export const inputClass =
  "w-full rounded-2xl border border-orange/15 bg-surface/70 px-4 py-3.5 text-[15px] text-cream placeholder:text-cream/30 backdrop-blur-md transition hover:border-orange/25 focus:border-coral/70 focus:bg-surface/85 focus:outline-none";

export const labelClass =
  "text-[11px] font-bold uppercase tracking-[0.2em] text-cream/55";

export const panelClass = "glass rounded-[2rem]";

export function Brand({
  href = "/",
  compact = false,
}: {
  href?: string;
  compact?: boolean;
}) {
  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-3"
      aria-label="Owambe Polls home"
    >
      <span className="relative grid h-11 w-11 place-items-center transition duration-300 group-hover:-translate-y-0.5 group-hover:scale-105">
        <LogoMark className="h-full w-full drop-shadow-[0_8px_20px_rgba(255,46,126,0.55)]" />
      </span>
      {!compact && (
        <span className="font-display text-[17px] font-extrabold tracking-tight text-cream">
          Owambe<span className="text-coral"> Polls</span>
        </span>
      )}
    </Link>
  );
}

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: "neutral" | "open" | "closed" | "live" | "gold";
  className?: string;
}) {
  const tones = {
    neutral: "border-orange/15 bg-orange/[0.05] text-cream/70",
    open: "border-lime/30 bg-lime/10 text-lime",
    closed: "border-orange/15 bg-orange/[0.04] text-cream/50",
    live: "border-coral/40 bg-coral/10 text-coral",
    gold: "border-gold/40 bg-gold/10 text-gold",
  } as const;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em]",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function LiveDot({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative flex h-2 w-2 shrink-0",
        className,
      )}
      aria-hidden="true"
    >
      <span className="absolute inline-flex h-full w-full animate-ring rounded-full bg-current" />
      <span className="absolute inline-flex h-full w-full animate-pulse-dot rounded-full bg-current" />
      <span className="relative inline-flex h-2 w-2 rounded-full bg-current" />
    </span>
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <svg
      className={cn("h-4 w-4 animate-spin", className)}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeWidth="3"
        className="opacity-25"
      />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function FieldError({ children }: { children?: ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" className="text-sm font-semibold text-coral">
      {children}
    </p>
  );
}
