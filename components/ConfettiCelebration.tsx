"use client";

import confetti from "canvas-confetti";
import { useEffect, useRef } from "react";

const COLORS = ["#ff2e7e", "#ffa8cf", "#d18cff", "#ff5c8a", "#fff0f6", "#9ec7ff"];

/**
 * Fires a short, wide celebration once. `fire` should only become true after a
 * vote succeeds — never on a page load or a failed vote.
 */
export function ConfettiCelebration({ fire }: { fire: boolean }) {
  const fired = useRef(false);

  useEffect(() => {
    if (!fire || fired.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      fired.current = true;
      return;
    }

    fired.current = true;
    const end = Date.now() + 1600;

    confetti({
      particleCount: 130,
      spread: 105,
      startVelocity: 42,
      origin: { y: 0.62 },
      colors: COLORS,
      scalar: 1.05,
    });

    const frame = () => {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 60,
        origin: { x: 0, y: 0.72 },
        colors: COLORS,
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 60,
        origin: { x: 1, y: 0.72 },
        colors: COLORS,
      });

      if (Date.now() < end) requestAnimationFrame(frame);
    };

    requestAnimationFrame(frame);
  }, [fire]);

  return null;
}
