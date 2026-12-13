"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { MAX_OPTIONS, validatePollDraft } from "@/lib/validation";
import { searchImage } from "@/lib/image-search";
import type { CreatePollState } from "@/lib/types";

export type PollActionResult = { error?: string };

export async function searchImageAction(
  label: string,
): Promise<{ url: string | null; credit: string | null; alternatives: string[] }> {
  const trimmed = label.trim();
  if (!trimmed) return { url: null, credit: null, alternatives: [] };
  try {
    const found = await searchImage(trimmed);
    return {
      url: found?.url ?? null,
      credit: found?.credit ?? null,
      alternatives: found?.alternatives ?? [],
    };
  } catch {
    return { url: null, credit: null, alternatives: [] };
  }
}

export async function createPoll(
  _previous: CreatePollState,
  formData: FormData,
): Promise<CreatePollState> {
  const rawOptions = Array.from({ length: MAX_OPTIONS }, (_, index) => ({
    label: formData.get(`option-${index + 1}`),
    mediaUrl: formData.get(`media-${index + 1}`),
  }));

  const validation = validatePollDraft(formData.get("question"), rawOptions);
  if (!validation.ok) {
    return { error: validation.error, createdCode: _previous.createdCode };
  }

  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return {
      error:
        "The polls database is not connected yet. Add the Supabase keys and try again.",
      createdCode: _previous.createdCode,
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return {
      error: "Your session has expired. Log in again to create a poll.",
      createdCode: _previous.createdCode,
    };
  }

  const { question, options } = validation.value;

  // Auto-fetch an image for any option that has no manual media URL. Failures
  // never block poll creation: the option simply stays text-only.
  const enriched = await Promise.all(
    options.map(async (option) => {
      if (option.mediaUrl) {
        return {
          ...option,
          mediaCredit: null,
          mediaProvider: null,
          mediaAltUrls: null,
        };
      }
      try {
        const found = await searchImage(option.label);
        if (!found) {
          return {
            ...option,
            mediaCredit: null,
            mediaProvider: null,
            mediaAltUrls: null,
          };
        }
        return {
          ...option,
          mediaUrl: found.url,
          mediaType: "image" as const,
          mediaCredit: found.credit,
          mediaProvider: found.provider,
          mediaAltUrls: JSON.stringify(found.alternatives),
        };
      } catch {
        return {
          ...option,
          mediaCredit: null,
          mediaProvider: null,
          mediaAltUrls: null,
        };
      }
    }),
  );

  // One transaction creates the poll and its options. A failed options insert
  // can never leave a half-made poll behind.
  let { data, error } = await supabase.rpc("create_poll", {
    p_question: question,
    p_options: enriched.map((option) => option.label),
    p_media_urls: enriched.map((option) => option.mediaUrl),
    p_media_types: enriched.map((option) => option.mediaType),
    p_media_credits: enriched.map((option) => option.mediaCredit),
    p_media_providers: enriched.map((option) => option.mediaProvider),
    p_media_alt_urls: enriched.map((option) => option.mediaAltUrls),
  });

  // Fallback for databases that have not run the latest migration yet.
  if (error && /function .* does not exist|could not find/i.test(error.message ?? "")) {
    const retry = await supabase.rpc("create_poll", {
      p_question: question,
      p_options: enriched.map((option) => option.label),
      p_media_urls: enriched.map((option) => option.mediaUrl),
      p_media_types: enriched.map((option) => option.mediaType),
    });
    data = retry.data;
    error = retry.error;
  }

  if (error) {
    return {
      error:
        error.code === "42501"
          ? "You do not have permission to create that poll."
          : "We could not create the poll. Check your connection and try again.",
      createdCode: _previous.createdCode,
    };
  }

  revalidatePath("/dashboard");
  const created = Array.isArray(data)
    ? (data[0] as { code?: string } | undefined)
    : undefined;
  return { success: true, createdCode: created?.code };
}

/**
 * Close or reopen a poll. RLS decides ownership; this only reports that no row
 * changed so the host gets a clear message.
 */
export async function setPollOpen(
  pollId: number,
  isOpen: boolean,
): Promise<PollActionResult> {
  if (!Number.isInteger(pollId) || pollId <= 0) {
    return { error: "That poll doesn't exist, or it isn't yours." };
  }

  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return { error: "The polls database is not connected yet." };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "Your session has expired. Log in again." };
  }

  const { data, error } = await supabase
    .from("polls")
    .update({ is_open: isOpen })
    .eq("id", pollId)
    .select("id");

  if (error) {
    return {
      error:
        error.code === "42501"
          ? "That poll doesn't exist, or it isn't yours."
          : "We could not update the poll. Try again.",
    };
  }

  if (!data || data.length === 0) {
    return { error: "That poll doesn't exist, or it isn't yours." };
  }

  revalidatePath("/dashboard");
  return {};
}
