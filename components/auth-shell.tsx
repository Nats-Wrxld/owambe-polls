import Link from "next/link";
import type { ReactNode } from "react";
import { Brand } from "@/components/ui";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <main className="page-glow relative flex min-h-screen flex-col overflow-hidden">
      <div className="pointer-events-none absolute inset-0 dot-grid opacity-25" />
      <div className="pointer-events-none absolute -right-32 top-10 h-96 w-96 animate-drift rounded-full bg-orange/15 blur-[110px]" />
      <div className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 py-6 sm:px-8">
        <header className="flex items-center justify-between">
          <Brand />
          <Link
            href="/"
            className="rounded-full px-4 py-2 text-sm font-semibold text-cream/60 transition hover:bg-orange/[0.08] hover:text-cream"
          >
            Back home
          </Link>
        </header>

        <div className="grid flex-1 items-center gap-12 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20 lg:py-16">
          <section className="hidden lg:block">
            <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-gold">
              For hosts, MCs and party planners
            </p>
            <h2 className="mt-5 max-w-lg text-5xl font-extrabold leading-[1.02] text-cream xl:text-6xl">
              Settle the debate.
              <br />
              <span className="text-gradient">Live.</span>
            </h2>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-cream/60">
              Whose jollof wins? Which song next? What colour is the aso ebi?
              Put it on the big screen and let the room decide.
            </p>

            <div className="relative mt-12 max-w-md">
              <div className="pointer-events-none absolute inset-0 animate-drift rounded-[2.5rem] bg-gradient-to-br from-orange/25 via-coral/10 to-violet/15 blur-2xl" />
              <div className="glass relative animate-float-slow rotate-[-2deg] rounded-[1.8rem] p-6 shadow-2xl">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 rounded-full border border-coral/40 bg-coral/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-coral">
                    <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-coral" />
                    Live
                  </span>
                  <span className="text-xs font-semibold text-cream/40">
                    128 votes
                  </span>
                </div>
                <p className="mt-4 font-display text-2xl font-bold leading-tight">
                  Whose jollof wins?
                </p>
                <div className="mt-5 space-y-3">
                  {[
                    ["Nigerian Jollof", 58],
                    ["Ghanaian Jollof", 27],
                    ["Mama Put special", 15],
                  ].map(([label, width], index) => (
                    <div key={String(label)}>
                      <div className="mb-1.5 flex justify-between text-xs font-semibold">
                        <span
                          className={
                            index === 0 ? "text-gold" : "text-cream/65"
                          }
                        >
                          {label}
                        </span>
                        <span className="text-cream/45">{width}%</span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-orange/10">
                        <div
                          className={
                            index === 0
                              ? "h-full rounded-full bg-gradient-to-r from-gold to-orange"
                              : "h-full rounded-full bg-plum/25"
                          }
                          style={{ width: `${width}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="mx-auto w-full max-w-md">
            <div className="glass-soft animate-rise rounded-[2rem] p-7 shadow-[0_50px_120px_-60px_rgba(0,0,0,1)] sm:p-9">
              <h1 className="font-display text-3xl font-extrabold text-cream sm:text-4xl">
                {title}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-cream/55">
                {subtitle}
              </p>
              <div className="mt-7">{children}</div>
              <div className="mt-7 text-sm text-cream/55">{footer}</div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
