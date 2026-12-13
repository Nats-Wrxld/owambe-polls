import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { logOut } from "@/app/auth/actions";
import { PollCard } from "@/components/PollCard";
import { PollForm } from "@/components/PollForm";
import { QrIcon, SparkIcon } from "@/components/icons";
import { Brand, LiveDot, cn, ghostButton, panelClass } from "@/components/ui";
import { getUserPolls } from "@/lib/polls";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Host dashboard" };

export default function DashboardPage() {
  return (
    <main className="page-glow relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[40rem] dot-grid opacity-[0.12]" />
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </main>
  );
}

async function DashboardContent() {
  await connection();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Proxy already guards this route. This is the second line of defence.
  if (!user) redirect("/login");

  const { polls, error } = await getUserPolls(user.id);

  return (
    <div className="relative z-10 mx-auto w-full max-w-6xl px-5 py-6 sm:px-8 sm:py-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-orange/10 pb-5">
        <Brand />
        <div className="flex items-center gap-2 sm:gap-3">
          <span className="hidden max-w-[18rem] truncate rounded-full border border-orange/12 bg-orange/[0.06] px-4 py-2 text-xs font-semibold text-cream/60 backdrop-blur-md sm:inline-flex">
            {user.email}
          </span>
          <form action={logOut}>
            <button type="submit" className={ghostButton}>
              Log out
            </button>
          </form>
        </div>
      </header>

      <section className="py-8 sm:py-10">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-gold">
              Host dashboard
            </p>
            <h1 className="mt-3 font-display text-4xl font-extrabold leading-[1.02] text-cream sm:text-5xl">
              Welcome back.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-cream/50 sm:text-base">
              Your room, your rules. Make a poll, share the link and let the
              votes land.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-orange/12 bg-orange/[0.06] px-4 py-2 text-xs font-semibold text-cream/50 backdrop-blur-md sm:hidden">
            <LiveDot className="text-lime" />
            {user.email}
          </div>
        </div>
      </section>

      <div className="grid items-start gap-6 pb-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-8">
        <section className={cn(panelClass, "animate-rise p-5 sm:p-7 lg:sticky lg:top-6")}>
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-gold/25 to-orange/10 text-gold">
              <SparkIcon className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-xl font-extrabold text-cream">
                Create a poll
              </h2>
              <p className="text-xs text-cream/40">
                One question. Up to six options.
              </p>
            </div>
          </div>
          <div className="mt-6">
            <PollForm />
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <h2 className="font-display text-xl font-extrabold text-cream">
                Your polls
              </h2>
              <span className="rounded-full bg-orange/[0.06] px-2.5 py-0.5 text-[11px] font-bold text-cream/45">
                {polls.length}
              </span>
            </div>
            {polls.length > 0 && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-cream/35">
                <LiveDot className="text-lime" />
                Newest first
              </span>
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-2xl border border-coral/30 bg-coral/15 px-4 py-3 text-sm font-semibold text-cream backdrop-blur-md"
            >
              {error}
            </div>
          )}

          {polls.length === 0 ? (
            <EmptyPolls />
          ) : (
            <div className="mt-4 space-y-4">
              {polls.map((poll, index) => (
                <PollCard key={poll.id} poll={poll} index={index} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function EmptyPolls() {
  return (
    <div className="glass-soft animate-pop mt-4 rounded-[1.8rem] border-dashed px-6 py-12 text-center">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-orange/10 bg-orange/[0.04] text-cream/40">
        <QrIcon className="h-6 w-6" />
      </span>
      <h3 className="mt-5 font-display text-xl font-extrabold text-cream">
        No polls yet.
      </h3>
      <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-cream/45">
        Your first question is one tap away. Use the form to get the party
        started.
      </p>
      <p className="mx-auto mt-4 max-w-xs text-xs leading-relaxed text-cream/30">
        Tip: two or three strong options get the most votes. Six is fine, but
        keep the room focused.
      </p>
      <Link
        href="/#how-it-works"
        className="mt-5 inline-flex text-xs font-bold text-gold underline-offset-4 hover:underline"
      >
        See how guests vote
      </Link>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="relative z-10 mx-auto w-full max-w-6xl px-5 py-6 sm:px-8 sm:py-8">
      <div className="flex items-center justify-between border-b border-orange/10 pb-5">
        <div className="h-10 w-40 animate-pulse rounded-xl bg-orange/[0.05]" />
        <div className="h-10 w-28 animate-pulse rounded-full bg-orange/[0.05]" />
      </div>
      <div className="py-10">
        <div className="h-4 w-32 animate-pulse rounded bg-orange/[0.05]" />
        <div className="mt-4 h-12 w-80 max-w-full animate-pulse rounded-xl bg-orange/[0.06]" />
      </div>
      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="h-[34rem] animate-pulse rounded-[2rem] border border-orange/10 bg-orange/[0.03]" />
        <div className="space-y-4">
          <div className="h-6 w-32 animate-pulse rounded bg-orange/[0.05]" />
          <div className="h-48 animate-pulse rounded-[1.7rem] border border-orange/10 bg-orange/[0.03]" />
          <div className="h-48 animate-pulse rounded-[1.7rem] border border-orange/10 bg-orange/[0.03]" />
        </div>
      </div>
    </div>
  );
}
