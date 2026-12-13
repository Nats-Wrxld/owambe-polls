import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Poll, PollOption, PollSummary, ResultRow } from "@/lib/types";

type PollRow = {
  id: number;
  code: string;
  question: string;
  is_open: boolean;
  created_at?: string;
};

function normalisePoll(row: PollRow): Poll {
  return {
    id: row.id,
    code: row.code,
    question: row.question,
    is_open: row.is_open,
    created_at: row.created_at,
  };
}

export async function getUserPolls(userId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("polls")
    .select("id, code, question, is_open, created_at")
    .eq("owner_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    return {
      polls: [] as PollSummary[],
      error: "We could not load your polls. Refresh the page to try again.",
    };
  }

  const polls = (data ?? []).map((row) => normalisePoll(row as PollRow));
  if (polls.length === 0) {
    return { polls: [] as PollSummary[], error: null };
  }

  const ids = polls.map((poll) => poll.id);
  const { data: resultRows, error: resultError } = await supabase
    .from("poll_results")
    .select("poll_id, option_id, votes")
    .in("poll_id", ids);

  if (resultError) {
    return {
      polls: polls.map((poll) => ({
        ...poll,
        totalVotes: 0,
        optionCount: 0,
      })),
      error: "Some vote totals could not be loaded. Refresh to try again.",
    };
  }

  const stats = new Map<number, { totalVotes: number; optionCount: number }>();
  for (const row of (resultRows ?? []) as {
    poll_id: number;
    option_id: number;
    votes: number;
  }[]) {
    const current = stats.get(row.poll_id) ?? {
      totalVotes: 0,
      optionCount: 0,
    };
    current.totalVotes += Number(row.votes ?? 0);
    current.optionCount += 1;
    stats.set(row.poll_id, current);
  }

  return {
    polls: polls.map((poll) => ({
      ...poll,
      totalVotes: stats.get(poll.id)?.totalVotes ?? 0,
      optionCount: stats.get(poll.id)?.optionCount ?? 0,
    })),
    error: null,
  };
}

export async function getPollByCode(code: string) {
  const supabase = await createClient();

  const { data: poll, error } = await supabase
    .from("polls")
    .select("id, code, question, is_open, created_at")
    .eq("code", code.trim().toLowerCase())
    .maybeSingle();

  if (error || !poll) return null;

  const fullSelect =
    "id, label, position, media_url, media_type, thumbnail_url, media_credit, media_provider, media_alt_urls";
  const basicSelect =
    "id, label, position, media_url, media_type, thumbnail_url";

  let { data: options, error: optionsError } = await supabase
    .from("options")
    .select(fullSelect)
    .eq("poll_id", poll.id)
    .order("position", { ascending: true });

  if (optionsError) {
    const retry = await supabase
      .from("options")
      .select(basicSelect)
      .eq("poll_id", poll.id)
      .order("position", { ascending: true });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    options = retry.data as any;
    optionsError = retry.error;
  }

  if (optionsError) return null;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const normalised = ((options ?? []) as any[]).map((row) => ({
    id: row.id,
    label: row.label,
    position: row.position,
    media_url: row.media_url ?? null,
    media_type: row.media_type ?? null,
    thumbnail_url: row.thumbnail_url ?? null,
    media_credit: row.media_credit ?? null,
    media_provider: row.media_provider ?? null,
    media_alt_urls: row.media_alt_urls ?? null,
  })) as PollOption[];

  return {
    poll: normalisePoll(poll as PollRow),
    options: normalised,
  };
}

export async function getResults(pollId: number): Promise<ResultRow[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("poll_results")
    .select("option_id, label, position, votes")
    .eq("poll_id", pollId)
    .order("position", { ascending: true });

  if (error) return [];

  return ((data ?? []) as {
    option_id: number;
    label: string;
    position: number;
    votes: number;
  }[]).map((row) => ({
    optionId: row.option_id,
    label: row.label,
    position: row.position,
    votes: Number(row.votes ?? 0),
  }));
}

export async function getPublicUrl(code: string) {
  const { headers } = await import("next/headers");
  const headerList = await headers();
  const host =
    headerList.get("x-forwarded-host") ??
    headerList.get("host") ??
    "localhost:3000";
  const proto =
    headerList.get("x-forwarded-proto") ??
    (host.startsWith("localhost") || host.startsWith("127.0.0.1")
      ? "http"
      : "https");

  return `${proto}://${host}/p/${code}`;
}
