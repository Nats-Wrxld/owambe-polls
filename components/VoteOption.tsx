"use client";

import { CheckIcon } from "@/components/icons";
import { MediaPreview } from "@/components/VideoPreview";
import { OptionImage } from "@/components/OptionImage";
import { cn } from "@/components/ui";
import { parseAltUrls } from "@/lib/image-utils";
import type { PollOption } from "@/lib/types";

export function VoteOption({
  option,
  index,
  selected,
  disabled,
  onSelect,
}: {
  option: PollOption;
  index: number;
  selected: boolean;
  disabled: boolean;
  onSelect: (optionId: number) => void;
}) {
  const imageUrls =
    option.media_type !== "video" && option.media_url
      ? [option.media_url, ...parseAltUrls(option.media_alt_urls)]
      : [];

  return (
    <li
      className={cn(
        "animate-rise flex items-stretch gap-2 rounded-[1.35rem] border p-2 transition duration-300",
        selected
          ? "scale-[1.01] border-gold/70 bg-gold/[0.1] ring-1 ring-gold/30"
          : "border-orange/12 bg-orange/[0.05] backdrop-blur-md hover:-translate-y-0.5 hover:border-orange/25 hover:bg-orange/[0.08]",
        disabled && "opacity-80",
      )}
      style={{ animationDelay: `${120 + index * 70}ms` }}
    >
      <button
        type="button"
        onClick={() => onSelect(option.id)}
        disabled={disabled}
        className="flex flex-1 items-center gap-3 rounded-[1rem] px-2 py-3 text-left disabled:cursor-wait"
      >
        <span
          className={cn(
            "grid h-9 w-9 shrink-0 place-items-center rounded-xl text-xs font-extrabold transition",
            selected
              ? "bg-gold/20 text-gold"
              : "bg-orange/[0.06] text-cream/45",
          )}
        >
          {String.fromCharCode(65 + index)}
        </span>
        {option.media_type !== "video" && (
          <OptionImage
            urls={imageUrls}
            alt={option.media_credit ?? option.label}
            containerClassName="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-orange/10 bg-orange/[0.04]"
            label={option.label}
          />
        )}
        <span className="min-w-0 flex-1 text-[15px] font-bold leading-snug text-cream sm:text-base">
          {option.label}
        </span>
        <span
          className={cn(
            "grid h-6 w-6 shrink-0 place-items-center rounded-full border transition",
            selected
              ? "border-gold bg-gold text-ink"
              : "border-orange/15 text-transparent",
          )}
          aria-hidden="true"
        >
          <CheckIcon className={cn("h-3.5 w-3.5", selected && "animate-pop")} />
        </span>
      </button>

      {option.media_url && option.media_type !== "image" && (
        <MediaPreview
          src={option.media_url}
          mediaType={option.media_type}
          poster={option.thumbnail_url}
          label={option.label}
        />
      )}
    </li>
  );
}