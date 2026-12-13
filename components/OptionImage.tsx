"use client";

import { useState } from "react";
import { cn } from "@/components/ui";

export function BrandedFallback({
  containerClassName,
  label,
}: {
  containerClassName: string;
  label: string;
}) {
  const initial = (label?.trim()?.charAt(0) || "O").toUpperCase();
  return (
    <span
      className={cn(
        containerClassName,
        "relative grid place-items-center overflow-hidden",
      )}
      style={{
        background:
          "linear-gradient(135deg, rgba(217,79,131,0.18) 0%, rgba(138,63,176,0.14) 55%, rgba(217,79,131,0.10) 100%)",
      }}
      aria-hidden="true"
    >
      <span className="font-display text-[0.7em] font-extrabold text-orange/70">
        {initial}
      </span>
    </span>
  );
}

function OptionImageInner({
  candidates,
  alt,
  containerClassName,
  imgClassName,
  label,
}: {
  candidates: string[];
  alt: string;
  containerClassName: string;
  imgClassName?: string;
  label: string;
}) {
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState(candidates.length === 0);

  if (failed || candidates.length === 0) {
    return (
      <BrandedFallback containerClassName={containerClassName} label={label} />
    );
  }

  const src = candidates[index];

  return (
    <span className={cn(containerClassName, "relative overflow-hidden")}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => {
          if (index + 1 < candidates.length) {
            setIndex(index + 1);
          } else {
            setFailed(true);
          }
        }}
        className={cn("h-full w-full object-cover", imgClassName)}
      />
    </span>
  );
}

export function OptionImage({
  urls,
  alt,
  containerClassName,
  imgClassName,
  label = "",
}: {
  urls: (string | null | undefined)[];
  alt: string;
  containerClassName: string;
  imgClassName?: string;
  label?: string;
}) {
  const candidates = urls.filter(
    (value): value is string => typeof value === "string" && value.trim() !== "",
  );
  const key = candidates.join("\u0001");
  return (
    <OptionImageInner
      key={key}
      candidates={candidates}
      alt={alt}
      containerClassName={containerClassName}
      imgClassName={imgClassName}
      label={label}
    />
  );
}