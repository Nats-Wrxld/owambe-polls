"use client";

import { useEffect, useRef, useState } from "react";
import { CheckIcon, CopyIcon } from "@/components/icons";
import { cn } from "@/components/ui";

type CopyState = "idle" | "copied" | "error";

export function CopyLinkButton({
  code,
  className,
  label = "Copy link",
}: {
  code: string;
  className?: string;
  label?: string;
}) {
  const [state, setState] = useState<CopyState>("idle");
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  async function copy() {
    const url = `${window.location.origin}/p/${code}`;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(url);
      } else {
        const field = document.createElement("textarea");
        field.value = url;
        field.setAttribute("readonly", "");
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.appendChild(field);
        field.select();
        document.execCommand("copy");
        document.body.removeChild(field);
      }
      setState("copied");
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setState("idle"), 2200);
    } catch {
      setState("error");
    }
  }

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <button
        type="button"
        onClick={copy}
        className="inline-flex items-center justify-center gap-2 rounded-full border border-orange/15 bg-orange/[0.04] px-4 py-2.5 text-xs font-bold text-cream/75 transition hover:border-orange/30 hover:bg-orange/[0.08] hover:text-cream"
      >
        {state === "copied" ? (
          <>
            <CheckIcon className="h-3.5 w-3.5 animate-pop text-lime" />
            Copied
          </>
        ) : (
          <>
            <CopyIcon className="h-3.5 w-3.5" />
            {state === "error" ? "Select the link" : label}
          </>
        )}
      </button>
      <span aria-live="polite" className="sr-only">
        {state === "copied"
          ? "Voting link copied to clipboard."
          : state === "error"
            ? "Could not copy the link. Select it and copy it manually."
            : ""}
      </span>
    </div>
  );
}
