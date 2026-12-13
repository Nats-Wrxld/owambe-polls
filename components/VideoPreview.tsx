"use client";

import { useEffect, useRef, useState } from "react";
import { PlayIcon, PauseIcon } from "@/components/icons";
import { cn } from "@/components/ui";
import { BrandedFallback } from "@/components/OptionImage";
import type { MediaType } from "@/lib/types";

type MediaProps = {
  src: string;
  poster?: string | null;
  label: string;
  mediaType?: MediaType | null;
};

function ImagePreview({ src, label }: MediaProps) {
  const [failed, setFailed] = useState(false);

  return (
    <span
      className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-orange/10 bg-gradient-to-br from-plum-light to-plum sm:h-[72px] sm:w-[72px]"
      aria-hidden="true"
    >
      {failed ? (
        <BrandedFallback containerClassName="h-full w-full" label={label} />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      )}
      <span className="sr-only">Image preview for {label}</span>
    </span>
  );
}

function VideoPreview({ src, poster, label }: MediaProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    return () => {
      if (!video) return;
      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }, []);

  function ensureLoaded() {
    const video = videoRef.current;
    if (!video || loaded) return;
    video.load();
    setLoaded(true);
  }

  function play() {
    const video = videoRef.current;
    if (!video || failed) return;
    ensureLoaded();
    video.muted = true;
    const attempt = video.play();
    if (attempt) {
      attempt.then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
  }

  function pause(reset: boolean) {
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    if (reset) {
      try {
        video.currentTime = 0;
      } catch {
        // The video may not have loaded metadata yet.
      }
    }
    setPlaying(false);
  }

  function toggle() {
    if (playing) pause(false);
    else play();
  }

  return (
    <button
      type="button"
      onClick={toggle}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") play();
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") pause(true);
      }}
      onBlur={() => pause(true)}
      aria-label={
        playing ? `Pause preview for ${label}` : `Play preview for ${label}`
      }
      className="group/media relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-orange/10 bg-gradient-to-br from-plum-light to-plum transition hover:border-gold/50 focus-visible:border-gold sm:h-[72px] sm:w-[72px]"
      style={
        poster
          ? {
              backgroundImage: `url("${poster.replaceAll('"', "%22")}")`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }
          : undefined
      }
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster ?? undefined}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        onLoadedData={() => setReady(true)}
        onCanPlay={() => setReady(true)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => {
          setFailed(true);
          setReady(false);
        }}
        className={cn(
          "h-full w-full object-cover transition-opacity duration-300",
          ready ? "opacity-100" : "opacity-0",
        )}
      />

      {!ready && !failed && (
        <span className="absolute inset-0 grid place-items-center bg-black/45 text-white">
          <PlayIcon className="h-5 w-5" />
        </span>
      )}

      {failed && (
        <span className="absolute inset-0">
          <BrandedFallback containerClassName="h-full w-full" label={label} />
        </span>
      )}

      {ready && !failed && (
        <span
          className={cn(
            "absolute inset-0 grid place-items-center bg-black/40 text-white transition-opacity duration-200",
            playing ? "opacity-0 group-hover/media:opacity-100" : "opacity-100",
          )}
        >
          {playing ? (
            <PauseIcon className="h-4 w-4" />
          ) : (
            <PlayIcon className="h-4 w-4" />
          )}
        </span>
      )}
    </button>
  );
}

/** Optional per-option media. Images stay static; videos play on hover or tap. */
export function MediaPreview(props: MediaProps) {
  if (props.mediaType === "image") {
    return <ImagePreview {...props} />;
  }
  return <VideoPreview {...props} />;
}
