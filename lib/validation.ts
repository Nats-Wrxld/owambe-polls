import type { MediaType } from "./types";

export const QUESTION_MAX = 120;
export const OPTION_MAX = 60;
export const MIN_OPTIONS = 2;
export const MAX_OPTIONS = 6;

export type DraftOption = {
  label: string;
  mediaUrl: string | null;
  mediaType: MediaType | null;
};

export type CreatePollInput = {
  question: string;
  options: DraftOption[];
};

type ValidationResult =
  | { ok: true; value: CreatePollInput }
  | { ok: false; error: string };

function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function mediaTypeFor(value: string): MediaType {
  const path = (() => {
    try {
      return new URL(value).pathname.toLowerCase();
    } catch {
      return value.toLowerCase();
    }
  })();

  return /\.(mp4|webm|ogv|mov|m4v)$/.test(path) ? "video" : "image";
}

/**
 * Validates a poll draft exactly as the brief describes. Empty option fields
 * are ignored; duplicates are compared without case.
 */
export function validatePollDraft(
  rawQuestion: unknown,
  rawOptions: { label: unknown; mediaUrl?: unknown }[],
): ValidationResult {
  const question = typeof rawQuestion === "string" ? rawQuestion.trim() : "";

  if (!question) {
    return { ok: false, error: "Enter a question before creating the poll." };
  }
  if (question.length > QUESTION_MAX) {
    return {
      ok: false,
      error: `Keep the question to ${QUESTION_MAX} characters or fewer.`,
    };
  }

  const options: DraftOption[] = [];

  for (const raw of rawOptions) {
    const label = typeof raw.label === "string" ? raw.label.trim() : "";
    if (!label) continue;

    if (label.length > OPTION_MAX) {
      return {
        ok: false,
        error: `Keep each option to ${OPTION_MAX} characters or fewer.`,
      };
    }

    const mediaValue =
      typeof raw.mediaUrl === "string" ? raw.mediaUrl.trim() : "";
    let mediaUrl: string | null = null;
    let mediaType: MediaType | null = null;

    if (mediaValue) {
      if (mediaValue.length > 500 || !isHttpUrl(mediaValue)) {
        return {
          ok: false,
          error:
            "Preview links must be full http:// or https:// links. Leave them blank for text-only options.",
        };
      }
      mediaUrl = mediaValue;
      mediaType = mediaTypeFor(mediaValue);
    }

    options.push({ label, mediaUrl, mediaType });
  }

  if (options.length < MIN_OPTIONS) {
    return { ok: false, error: "Add at least two options." };
  }
  if (options.length > MAX_OPTIONS) {
    return {
      ok: false,
      error: `Use no more than ${MAX_OPTIONS} options.`,
    };
  }

  const seen = new Set<string>();
  for (const option of options) {
    const key = option.label.toLocaleLowerCase();
    if (seen.has(key)) {
      return {
        ok: false,
        error: "Two options are the same. Change one of them.",
      };
    }
    seen.add(key);
  }

  return { ok: true, value: { question, options } };
}

export function percentage(votes: number, total: number) {
  if (total <= 0) return 0;
  return Math.round((votes / total) * 100);
}
