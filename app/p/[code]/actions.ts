"use server";

import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { VOTER_COOKIE, VOTER_COOKIE_MAX_AGE, isVoterId } from "@/lib/voter";
import type { ResultRow, VoteResult } from "@/lib/types";

const GENERIC_ERROR =
  "Your vote did not go through. Please check your connection and try again.";

async function loadResults(
  supabase: Awaited<ReturnType<typeof createClient>>,
  pollId: number,
): Promise<ResultRow[]> {
  const { data } = await supabase
    .from("poll_results")
    .select("option_id, label, position, votes")
    .eq("poll_id", pollId)
    .order("position", { ascending: true });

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

export async function vote(
  _previous: VoteResult,
  formData: FormData,
): Promise<VoteResult> {
  const code = String(formData.get("code") ?? "")
    .trim()
    .toLowerCase();
  const optionId = Number(formData.get("optionId"));

  if (!code || !Number.isInteger(optionId) || optionId <= 0) {
    return {
      status: "error",
      message: "That option is not valid for this poll.",
    };
  }

  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return { status: "error", message: GENERIC_ERROR };
  }

  const { data: poll, error: pollError } = await supabase
    .from("polls")
    .select("id, is_open")
    .eq("code", code)
    .maybeSingle();

  if (pollError) {
    return { status: "error", message: GENERIC_ERROR };
  }
  if (!poll) {
    return {
      status: "error",
      message: "This poll is no longer available.",
    };
  }
  if (!poll.is_open) {
    return { status: "error", message: "This poll is closed." };
  }

  // Check the option belongs to this poll before the insert, so the guest gets
  // a helpful message. The composite foreign key still enforces it in the DB.
  const { data: option, error: optionError } = await supabase
    .from("options")
    .select("id")
    .eq("id", optionId)
    .eq("poll_id", poll.id)
    .maybeSingle();

  if (optionError) {
    return { status: "error", message: GENERIC_ERROR };
  }
  if (!option) {
    return {
      status: "error",
      message: "That option is not valid for this poll.",
    };
  }

  const cookieStore = await cookies();
  let voterId = cookieStore.get(VOTER_COOKIE)?.value;

  if (!isVoterId(voterId)) {
    voterId = crypto.randomUUID();
    cookieStore.set(VOTER_COOKIE, voterId, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: VOTER_COOKIE_MAX_AGE,
    });
  }

  const { error } = await supabase.from("votes").insert({
    poll_id: poll.id,
    option_id: optionId,
    voter_id: voterId,
  });

  if (error) {
    if (error.code === "23505") {
      const results = await loadResults(supabase, poll.id);
      return {
        status: "already",
        message: "You've already voted on this poll.",
        results,
      };
    }

    // RLS rejects the insert when the poll is closed.
    if (error.code === "42501") {
      return { status: "error", message: "This poll is closed." };
    }

    if (error.code === "23503") {
      return {
        status: "error",
        message: "That option is not valid for this poll.",
      };
    }

    return { status: "error", message: GENERIC_ERROR };
  }

  const results = await loadResults(supabase, poll.id);
  return { status: "success", results };
}
