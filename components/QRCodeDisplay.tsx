"use client";

import { QRCodeSVG } from "qrcode.react";
import { cn } from "@/components/ui";

export function QRCodeDisplay({
  value,
  size = 200,
  className,
  faded = false,
}: {
  value: string;
  size?: number;
  className?: string;
  faded?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl bg-surface p-2.5 ring-1 ring-cream/10 transition sm:p-3",
        faded && "opacity-40 grayscale",
        className,
      )}
    >
      <QRCodeSVG
        value={value}
        size={size}
        level="M"
        bgColor="#ffffff"
        fgColor="#3d1028"
        marginSize={1}
        title="Scan this QR code to open the poll and vote"
        className="h-auto w-full"
      />
    </div>
  );
}
