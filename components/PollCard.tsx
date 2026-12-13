import Link from "next/link";
import { CopyLinkButton } from "@/components/CopyLinkButton";
import { PollActions } from "@/components/PollActions";
import { ArrowRightIcon, ScreenIcon } from "@/components/icons";
import { Badge, LiveDot } from "@/components/ui";
import type { PollSummary } from "@/lib/types";

function formatDate(value?: string) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function PollCard({
  poll,
  index = 0,
}: {
  poll: PollSummary;
  index?: number;
}) {
  const created = formatDate(poll.created_at);

  return (
    <article
      className="glass-soft hover-lift animate-rise group relative overflow-hidden rounded-[1.7rem] p-5 hover:border-orange/25 sm:p-6"
      style={{ animationDelay: `${Math.min(index, 6) * 70}ms` }}
    >
      <div className="flex items-start justify-between gap-3">
        <Badge tone={poll.is_open ? "open" : "closed"}>
          {poll.is_open && <LiveDot />}
          {poll.is_open ? "Open" : "Closed"}
        </Badge>
        <div className="flex items-center gap-3">
          {created && (
            <span className="text-[11px] font-semibold text-cream/30">
              {created}
            </span>
          )}
          <Link
            href={`/p/${poll.code}`}
            className="inline-flex items-center gap-1 text-[11px] font-bold text-cream/35 transition hover:text-gold"
          >
            Vote page
            <ArrowRightIcon className="h-3 w-3" />
          </Link>
        </div>
      </div>

      <h3 className="mt-4 font-display text-xl font-extrabold leading-snug text-cream sm:text-[22px]">
        {poll.question}
      </h3>

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-cream/40">
        <span>
          <strong className="font-display text-lg font-extrabold text-cream">
            {poll.totalVotes.toLocaleString()}
          </strong>{" "}
          {poll.totalVotes === 1 ? "vote" : "votes"}
        </span>
        <span className="h-3 w-px bg-cream/10" />
        <span>
          <strong className="text-cream/75">{poll.optionCount}</strong>{" "}
          {poll.optionCount === 1 ? "option" : "options"}
        </span>
        <span className="h-3 w-px bg-cream/10" />
        <code className="rounded-md bg-orange/[0.05] px-1.5 py-0.5 font-mono text-[10px] text-cream/45">
          /p/{poll.code}
        </code>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-orange/[0.08] pt-4">
        <Link
          href={`/p/${poll.code}/present`}
          className="inline-flex items-center gap-2 rounded-full bg-orange px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_10px_30px_-14px_rgba(225,86,155,0.8)] transition duration-300 hover:-translate-y-0.5 hover:scale-105 hover:bg-coral active:scale-95"
        >
          <ScreenIcon className="h-3.5 w-3.5" />
          Present
        </Link>
        <CopyLinkButton code={poll.code} />
        <span className="mx-1 h-5 w-px bg-cream/10" />
        <PollActions
          pollId={poll.id}
          isOpen={poll.is_open}
          question={poll.question}
        />
      </div>
    </article>
  );
}
