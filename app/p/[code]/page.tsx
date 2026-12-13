import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { VoteExperience } from "@/components/VoteExperience";
import { Brand } from "@/components/ui";
import { getPollByCode, getResults } from "@/lib/polls";
import { createClient } from "@/lib/supabase/server";
import { VOTER_COOKIE, isVoterId } from "@/lib/voter";

export const metadata: Metadata = { title: "Cast your vote" };

export default function VotePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  return (
    <main className="page-glow relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 dot-grid opacity-[0.12]" />
      <div className="safe-bottom relative z-10 mx-auto flex min-h-screen w-full max-w-xl flex-col px-4 py-6 sm:px-6 sm:py-10">
        <header className="flex items-center justify-between">
          <Brand />
          <span className="rounded-full border border-orange/12 bg-orange/[0.06] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-cream/40 backdrop-blur-md">
            Guest voting
          </span>
        </header>

        <Suspense fallback={<VoteSkeleton />}>
          <VoteContent params={params} />
        </Suspense>

        <footer className="mt-auto pt-8 text-center">
          <p className="text-[11px] font-semibold leading-relaxed text-cream/25">
            No account. No app. One vote per phone.
          </p>
          <p className="mt-1.5 text-[11px] text-cream/20">
            Powered by{" "}
            <Link href="/" className="font-bold text-cream/40 hover:text-gold">
              Owambe Polls
            </Link>
          </p>
        </footer>
      </div>
    </main>
  );
}

async function VoteContent({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;

  // The page depends on the request (cookies and fresh counts).
  await connection();

  const data = await getPollByCode(code);
  if (!data) notFound();

  const { poll, options } = data;
  const supabase = await createClient();
  const cookieStore = await cookies();
  const voterId = cookieStore.get(VOTER_COOKIE)?.value;

  let hasVoted = false;
  if (isVoterId(voterId)) {
    const { data: existing } = await supabase
      .from("votes")
      .select("id")
      .eq("poll_id", poll.id)
      .eq("voter_id", voterId)
      .maybeSingle();
    hasVoted = Boolean(existing);
  }

  const { count } = await supabase
    .from("votes")
    .select("id", { count: "exact", head: true })
    .eq("poll_id", poll.id);

  // Results stay hidden until this browser has voted (or the poll is closed).
  const initialResults =
    hasVoted || !poll.is_open ? await getResults(poll.id) : [];

  return (
    <div className="glass animate-rise mt-7 rounded-[2rem] p-5 shadow-[0_50px_120px_-60px_rgba(0,0,0,1)] sm:p-8">
      <VoteExperience
        poll={poll}
        options={options}
        initialResults={initialResults}
        hasVoted={hasVoted}
        initialTotal={count ?? 0}
      />
    </div>
  );
}

function VoteSkeleton() {
  return (
    <div className="glass mt-7 rounded-[2rem] p-5 sm:p-8">
      <div className="mx-auto h-5 w-24 animate-pulse rounded-full bg-orange/[0.06]" />
      <div className="mx-auto mt-5 h-9 w-full max-w-sm animate-pulse rounded-xl bg-orange/[0.07]" />
      <div className="mx-auto mt-3 h-4 w-64 max-w-full animate-pulse rounded bg-orange/[0.05]" />
      <div className="mt-7 space-y-3">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="h-[4.4rem] animate-pulse rounded-[1.35rem] border border-orange/10 bg-orange/[0.03]"
          />
        ))}
      </div>
      <p className="mt-5 text-center text-xs font-semibold text-cream/30">
        Loading the poll…
      </p>
    </div>
  );
}
