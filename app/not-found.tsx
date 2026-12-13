import Link from "next/link";
import { Brand, primaryButton } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="page-glow relative flex min-h-screen flex-col overflow-hidden">
      <div className="pointer-events-none absolute inset-0 dot-grid opacity-25" />
      <div className="pointer-events-none absolute -right-24 top-0 h-80 w-80 animate-drift rounded-full bg-coral/15 blur-[100px]" />
      <div className="relative mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 py-8">
        <Brand />
        <div className="flex flex-1 flex-col items-start justify-center py-16">
          <span className="animate-pop rounded-full border border-gold/30 bg-gold/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-gold">
            404 · Not found
          </span>
          <h1 className="animate-rise mt-6 max-w-xl font-display text-5xl font-extrabold leading-[1.02] text-cream sm:text-6xl">
            This poll has left the party.
          </h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-cream/60">
            The code in the link does not match a poll. Check the link, or ask
            your host to share it again.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/" className={primaryButton}>
              Back to Owambe Polls
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-full border border-orange/15 px-6 py-3.5 text-sm font-bold text-cream/75 transition hover:border-orange/30 hover:text-cream"
            >
              Host log in
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
