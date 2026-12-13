import Link from "next/link";
import { HomeDemo } from "@/components/HomeDemo";
import { SiteFooter } from "@/components/SiteFooter";
import {
  ArrowRightIcon,
  BoltIcon,
  CodeIcon,
  PhoneIcon,
  QrIcon,
  ScreenIcon,
  SparkIcon,
} from "@/components/icons";
import {
  Badge,
  Brand,
  LiveDot,
  cn,
  panelClass,
  primaryButton,
  secondaryButton,
} from "@/components/ui";

const STEPS = [
  {
    number: "01",
    title: "Create your poll",
    copy: "One question, up to six options. Keep it short, keep it spicy. It takes less than a minute.",
    icon: SparkIcon,
  },
  {
    number: "02",
    title: "Share your QR code",
    copy: "Put the code on the big screen. Guests scan it, tap an option and they are done. No account needed.",
    icon: QrIcon,
  },
  {
    number: "03",
    title: "Watch everyone vote",
    copy: "The bars move live. Close the poll when the room has spoken, then reopen it whenever you like.",
    icon: ScreenIcon,
  },
];

const FEATURES = [
  {
    title: "One vote per phone",
    copy: "The database refuses a second vote from the same browser. No stuffing the ballot at the party.",
    icon: PhoneIcon,
  },
  {
    title: "Closes when you say so",
    copy: "Close voting and every new vote is refused instantly, even from a page a guest already has open.",
    icon: BoltIcon,
  },
  {
    title: "Made for the big screen",
    copy: "A full-screen presentation view with huge type, a live QR code and bars that update on their own.",
    icon: ScreenIcon,
  },
  {
    title: "Results as data",
    copy: "Your cousin's bot can read any poll at /api/polls/[code]. Clean JSON, no login, no voter names.",
    icon: CodeIcon,
  },
];

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="page-glow pointer-events-none absolute inset-x-0 top-0 h-[70rem] animate-drift-slow" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[60rem] dot-grid opacity-[0.18]" />

      <header className="relative z-20">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-6 sm:px-8">
          <Brand />

          <nav className="hidden items-center gap-8 text-sm font-semibold text-cream/60 md:flex">
            <Link href="/#how-it-works" className="transition hover:text-cream">
              How it works
            </Link>
            <Link href="/#why" className="transition hover:text-cream">
              Why Owambe
            </Link>
            <Link href="/#developers" className="transition hover:text-cream">
              Developers
            </Link>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/login"
              className="hidden rounded-full px-4 py-2.5 text-sm font-bold text-cream/70 transition hover:bg-orange/[0.06] hover:text-cream sm:inline-flex"
            >
              Host log in
            </Link>
            <Link
              href="/dashboard"
              className={cn(primaryButton, "px-5 py-2.5 text-[13px]")}
            >
              Start a poll
            </Link>
          </div>
        </div>
      </header>

      <section className="relative z-10 mx-auto w-full max-w-6xl px-5 pb-16 pt-8 sm:px-8 lg:pb-24 lg:pt-14">
        <div className="grid items-center gap-14 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12">
          <div className="animate-rise">
            <Badge tone="gold" className="animate-pop backdrop-blur">
              <SparkIcon className="h-3 w-3" />
              Live audience polls for Nigerian celebrations
            </Badge>

            <h1 className="mt-6 font-display text-[clamp(3.3rem,9vw,6.5rem)] font-extrabold leading-[0.92] tracking-[-0.045em] text-cream">
              Owambe
              <br />
              <span className="text-gradient">Polls</span>
            </h1>

            <p className="mt-6 max-w-xl font-display text-2xl font-semibold leading-[1.25] text-cream/90 sm:text-[28px]">
              Make a poll. Show the QR code. Watch the votes roll in.
            </p>

            <p className="mt-4 max-w-lg text-base leading-relaxed text-cream/50 sm:text-lg">
              For jollof wars, DJ requests, best-dressed contests and every
              decision your crowd won&apos;t stop arguing about. Guests vote
              from their phones in one tap.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/dashboard" className={primaryButton}>
                Start a poll
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link href="/#how-it-works" className={secondaryButton}>
                See how it works
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs font-semibold text-cream/40">
              <span className="inline-flex items-center gap-2">
                <LiveDot className="text-lime" />
                No guest accounts
              </span>
              <span className="h-1 w-1 rounded-full bg-cream/20" />
              <span>One vote per phone</span>
              <span className="h-1 w-1 rounded-full bg-cream/20" />
              <span>Results in real time</span>
            </div>
          </div>

          <div className="animate-rise [animation-delay:120ms]">
            <HomeDemo />
          </div>
        </div>
      </section>

      <div className="relative z-10 overflow-hidden border-y border-orange/10 bg-orange/[0.02]">
        <div className="flex w-max animate-marquee items-center gap-x-7 py-4 text-[11px] font-bold uppercase tracking-[0.22em] text-cream/30 hover:[animation-play-state:paused] sm:gap-x-10">
          {[0, 1].map((copy) => (
            <div
              key={copy}
              aria-hidden={copy === 1}
              className="flex shrink-0 items-center gap-x-7 pr-7 sm:gap-x-10 sm:pr-10"
            >
              <span>Weddings</span>
              <span className="text-coral/40">✦</span>
              <span>Birthdays</span>
              <span className="text-gold/40">✦</span>
              <span>Owambe</span>
              <span className="text-coral/40">✦</span>
              <span>DJ nights</span>
              <span className="text-violet/40">✦</span>
              <span>Competitions</span>
              <span className="text-gold/40">✦</span>
            </div>
          ))}
        </div>
      </div>

      <section
        id="how-it-works"
        className="relative z-10 mx-auto w-full max-w-6xl scroll-mt-16 px-5 py-20 sm:px-8 lg:py-28"
      >
        <div className="max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-gold">
            How it works
          </p>
          <h2 className="mt-4 font-display text-4xl font-extrabold leading-[1.02] text-cream sm:text-5xl">
            Three steps from argument to answer.
          </h2>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-cream/50">
            Set it up before the party starts. The room does the rest.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <article
              key={step.number}
              className={cn(
                panelClass,
                "group relative overflow-hidden p-6 transition hover:-translate-y-1 hover:border-orange/20 sm:p-7",
                "animate-rise",
              )}
              style={{ animationDelay: `${index * 90}ms` }}
            >
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent opacity-60" />
              <div className="flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-2xl border border-orange/10 bg-orange/[0.05] text-gold">
                  <step.icon className="h-5 w-5" />
                </span>
                <span className="font-display text-3xl font-extrabold text-cream/10">
                  {step.number}
                </span>
              </div>
              <h3 className="mt-6 font-display text-xl font-bold text-cream">
                {step.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-cream/50">
                {step.copy}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section
        id="why"
        className="relative z-10 mx-auto w-full max-w-6xl scroll-mt-16 px-5 pb-20 sm:px-8 lg:pb-28"
      >
        <div className="grid items-start gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div className="lg:sticky lg:top-12">
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-coral">
              Why Owambe
            </p>
            <h2 className="mt-4 font-display text-4xl font-extrabold leading-[1.02] text-cream sm:text-5xl">
              Built for the room,
              <br />
              not the boardroom.
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-cream/50">
              No logins for guests. No refresh button. No spreadsheet after the
              party. Just a live answer while everyone is still in the room.
            </p>
            <div className="mt-7 rounded-2xl border border-gold/20 bg-gold/[0.06] p-4">
              <p className="text-sm leading-relaxed text-cream/70">
                <span className="font-bold text-gold">Hosts only.</span> Only
                you can see, close or reopen your polls. The database enforces
                it, not just the website.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {FEATURES.map((feature, index) => (
              <article
                key={feature.title}
                className={cn(
                  "hover-lift glass-soft relative overflow-hidden rounded-[1.6rem] p-5 sm:p-6",
                  index === 3 && "sm:col-span-2",
                  "animate-rise",
                )}
                style={{ animationDelay: `${index * 90}ms` }}
              >
                <span className="inline-grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-orange/20 to-coral/10 text-orange">
                  <feature.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-lg font-bold text-cream">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-cream/45">
                  {feature.copy}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        id="developers"
        className="relative z-10 mx-auto w-full max-w-6xl scroll-mt-16 px-5 pb-20 sm:px-8 lg:pb-28"
      >
        <div className="sheen flex flex-col gap-8 overflow-hidden rounded-[2rem] border border-orange/10 bg-ink-soft/70 p-6 backdrop-blur-xl sm:p-9 lg:grid lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-sky">
              For the builders
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold text-cream sm:text-4xl">
              Results your bot can read.
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-cream/50">
              Every poll has a public JSON endpoint. No authentication, no voter
              names, no private host data. Perfect for a WhatsApp bot, a second
              screen or a scoreboard.
            </p>
          </div>
          <div className="rounded-2xl border border-orange/10 bg-black/30 p-4 font-mono text-[12px] leading-relaxed text-cream/60">
            <p className="text-cream/30">GET /api/polls/abc123</p>
            <pre className="mt-3 overflow-x-auto text-[11px] text-cream/70">{`{
  "question": "Whose jollof wins?",
  "is_open": true,
  "total_votes": 25,
  "options": [
    { "label": "Nigerian Jollof", "votes": 15, "percentage": 60 },
    { "label": "Ghanaian Jollof", "votes": 10, "percentage": 40 }
  ]
}`}</pre>
          </div>
        </div>
      </section>

      <section className="relative z-10 mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8 lg:pb-28">
        <div className="relative overflow-hidden rounded-[2.5rem] border border-orange/10 bg-gradient-to-br from-plum via-plum-light to-plum p-8 text-center sm:p-14">
          <div className="pointer-events-none absolute -left-20 -top-24 h-72 w-72 animate-drift rounded-full bg-orange/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 animate-drift-slow rounded-full bg-coral/20 blur-3xl" />
          <div className="relative">
            <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-white/90">
              The room is waiting
            </p>
            <h2 className="mx-auto mt-4 max-w-2xl font-display text-4xl font-extrabold leading-[1.02] text-white sm:text-5xl">
              Ready to settle it?
            </h2>
            <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-white/80">
              Make your first poll in under a minute. No card, no setup, no
              guest accounts.
            </p>
            <Link
              href="/dashboard"
              className={cn(primaryButton, "mt-8 px-8 py-4 text-base")}
            >
              Start a poll
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
