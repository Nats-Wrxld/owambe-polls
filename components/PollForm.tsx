"use client";

import { useActionState, useState } from "react";
import { createPoll, searchImageAction } from "@/app/dashboard/actions";
import {
  Spinner,
  cn,
  inputClass,
  labelClass,
  primaryButton,
} from "@/components/ui";
import { CheckIcon, SparkIcon } from "@/components/icons";
import { OptionImage } from "@/components/OptionImage";
import { MAX_OPTIONS, OPTION_MAX, QUESTION_MAX } from "@/lib/validation";
import type { CreatePollState } from "@/lib/types";

const initialState: CreatePollState = {};

const PLACEHOLDERS = [
  "e.g. Nigerian Jollof",
  "e.g. Ghanaian Jollof",
  "e.g. Mama Put special",
  "e.g. Small chops",
  "e.g. Party jollof",
  "e.g. Something else",
];

const EMPTY_OPTIONS = Array.from({ length: MAX_OPTIONS }, () => "");

export function PollForm() {
  const [state, formAction, pending] = useActionState(createPoll, initialState);

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {/* A new code remounts the fields, so a second poll starts blank. */}
      <PollFields key={state.createdCode ?? "new"} />

      {state.error && (
        <div
          role="alert"
          className="animate-pop rounded-2xl border border-coral/35 bg-coral/15 px-4 py-3 text-sm font-semibold leading-relaxed text-cream backdrop-blur-md"
        >
          {state.error}
        </div>
      )}

      {state.success && (
        <div
          role="status"
          className="animate-pop flex items-start gap-3 rounded-2xl border border-lime/30 bg-lime/15 px-4 py-3 text-sm font-semibold text-lime backdrop-blur-md"
        >
          <CheckIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Poll created. It is at the top of your list — copy the link or open
            Present.
          </span>
        </div>
      )}

      <button
        type="submit"
        disabled={pending}
        className={cn(primaryButton, "w-full")}
      >
        {pending ? (
          <>
            <Spinner /> Creating poll…
          </>
        ) : (
          <>
            Create poll
            <SparkIcon className="h-4 w-4" />
          </>
        )}
      </button>

      <p className="text-center text-[11px] leading-relaxed text-cream/30">
        New polls start open. You can close voting at any time.
      </p>
    </form>
  );
}

function PollFields() {
  const [question, setQuestion] = useState("");
  const [optionValues, setOptionValues] = useState<string[]>(EMPTY_OPTIONS);
  const [mediaValues, setMediaValues] = useState<string[]>(EMPTY_OPTIONS);
  const [imagePreviews, setImagePreviews] = useState<(string | null)[]>(
    Array.from({ length: MAX_OPTIONS }, () => null),
  );
  const [imageCredits, setImageCredits] = useState<(string | null)[]>(
    Array.from({ length: MAX_OPTIONS }, () => null),
  );
  const [showMedia, setShowMedia] = useState(false);

  function updateOption(index: number, value: string) {
    setOptionValues((current) =>
      current.map((item, itemIndex) => (itemIndex === index ? value : item)),
    );
  }

  function updateMedia(index: number, value: string) {
    setMediaValues((current) =>
      current.map((item, itemIndex) => (itemIndex === index ? value : item)),
    );
  }

  async function fetchPreview(index: number, label: string) {
    const trimmed = label.trim();
    if (!trimmed || mediaValues[index]) {
      setImagePreviews((current) =>
        current.map((item, i) => (i === index ? null : item)),
      );
      setImageCredits((current) =>
        current.map((item, i) => (i === index ? null : item)),
      );
      return;
    }
    try {
      const result = await searchImageAction(trimmed);
      setImagePreviews((current) =>
        current.map((item, i) => (i === index ? result.url : item)),
      );
      setImageCredits((current) =>
        current.map((item, i) => (i === index ? result.credit : item)),
      );
    } catch {
      // Preview is best-effort; never block form use.
    }
  }

  return (
    <>
      <div>
        <div className="flex items-baseline justify-between gap-3">
          <label htmlFor="question" className={labelClass}>
            The question
          </label>
          <span
            className={cn(
              "text-[11px] font-semibold tabular-nums",
              question.length > QUESTION_MAX ? "text-coral" : "text-cream/35",
            )}
          >
            {question.length}/{QUESTION_MAX}
          </span>
        </div>
        <input
          id="question"
          name="question"
          type="text"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="Whose jollof wins?"
          autoComplete="off"
          className={cn(inputClass, "mt-2 text-base")}
          aria-describedby="question-hint"
        />
        <p id="question-hint" className="mt-2 text-xs text-cream/35">
          Keep it short enough to read from across the room.
        </p>
      </div>

      <fieldset>
        <legend className={labelClass}>Options · pick 2 to 6</legend>
        <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
          {PLACEHOLDERS.map((placeholder, index) => (
            <div key={index}>
              <label
                htmlFor={`option-${index + 1}`}
                className="mb-1 block text-[11px] font-semibold text-cream/35"
              >
                Option {index + 1}
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-lg bg-orange/[0.06] text-[10px] font-extrabold text-cream/40">
                  {String.fromCharCode(65 + index)}
                </span>
                <input
                  id={`option-${index + 1}`}
                  name={`option-${index + 1}`}
                  type="text"
                  value={optionValues[index]}
                  onChange={(event) => updateOption(index, event.target.value)}
                  onBlur={(event) => fetchPreview(index, event.target.value)}
                  placeholder={placeholder}
                  autoComplete="off"
                  aria-describedby={`option-hint-${index + 1}`}
                  className={cn(inputClass, "py-3 pl-11 text-sm")}
                />
                <span id={`option-hint-${index + 1}`} className="sr-only">
                  Option {index + 1}, up to {OPTION_MAX} characters. Leave blank
                  to skip.
                </span>
              </div>

              {imagePreviews[index] && !mediaValues[index] && (
                <div className="mt-2 flex items-center gap-2 rounded-xl border border-orange/12 bg-orange/[0.04] p-2">
                  <OptionImage
                    urls={imagePreviews[index] ? [imagePreviews[index]!] : []}
                    alt={`Preview for ${optionValues[index] || "option"}`}
                    containerClassName="h-10 w-10 shrink-0 overflow-hidden rounded-lg"
                    label={optionValues[index] || "option"}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold text-cream/60">
                      {imagePreviews[index] ? "Auto image found" : "Image fallback"}
                    </p>
                    {imageCredits[index] && (
                      <p className="truncate text-[9px] text-cream/35">
                        {imageCredits[index]}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {showMedia && (
                <input
                  name={`media-${index + 1}`}
                  type="url"
                  inputMode="url"
                  value={mediaValues[index]}
                  onChange={(event) => updateMedia(index, event.target.value)}
                  placeholder="Preview link (optional)"
                  autoComplete="off"
                  aria-label={`Preview video or image link for option ${index + 1}`}
                  className={cn(
                    inputClass,
                    "mt-2 border-dashed py-2.5 text-xs placeholder:text-cream/25",
                  )}
                />
              )}
            </div>
          ))}
        </div>
      </fieldset>

      <div className="glass-soft rounded-2xl p-3.5">
        <button
          type="button"
          onClick={() => setShowMedia((value) => !value)}
          className="flex w-full items-center justify-between gap-3 text-left"
          aria-expanded={showMedia}
        >
          <span className="flex items-center gap-2 text-xs font-bold text-cream/70">
            <SparkIcon className="h-3.5 w-3.5 text-gold" />
            Add video or image previews
            <span className="rounded-full bg-orange/[0.06] px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-cream/40">
              Optional
            </span>
          </span>
          <span className="text-xs font-bold text-cream/40">
            {showMedia ? "Hide" : "Show"}
          </span>
        </button>
        {showMedia && (
          <p className="mt-2.5 text-xs leading-relaxed text-cream/40">
            Paste a direct link to an MP4/WebM clip or an image. It shows as a
            compact preview beside the option. Guests hover to play, or tap on
            mobile.
          </p>
        )}
      </div>
    </>
  );
}
