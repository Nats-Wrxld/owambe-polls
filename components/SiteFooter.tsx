import Link from "next/link";
import { Brand } from "@/components/ui";

export function SiteFooter() {
  return (
    <footer className="border-t border-orange/10">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Brand />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/45">
            Live polls for owambes, parties and every loud argument worth
            settling. Made for the room, not the boardroom.
          </p>
        </div>

        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-cream/40">
            Product
          </p>
          <ul className="mt-4 space-y-2.5 text-sm text-cream/65">
            <li>
              <Link href="/dashboard" className="transition hover:text-gold">
                Start a poll
              </Link>
            </li>
            <li>
              <Link href="/login" className="transition hover:text-gold">
                Host log in
              </Link>
            </li>
            <li>
              <Link href="/#how-it-works" className="transition hover:text-gold">
                How it works
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-cream/40">
            For developers
          </p>
          <ul className="mt-4 space-y-2.5 text-sm text-cream/65">
            <li>
              <span className="font-mono text-xs text-cream/45">
                GET /api/polls/[code]
              </span>
            </li>
            <li className="text-cream/40">
              Public JSON results for your bot or display.
            </li>
          </ul>
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 border-t border-orange/[0.07] px-5 py-6 text-xs text-cream/35 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>© 2026 Owambe Polls. All the bragging rights.</p>
        <p>Built for the party. Powered by Supabase.</p>
      </div>
    </footer>
  );
}
