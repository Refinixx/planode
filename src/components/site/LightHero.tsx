import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  Banknote,
  BookOpen,
  CalendarClock,
  CalendarDays,
  Check,
  Clock,
  CreditCard,
  Globe2,
  GraduationCap,
  HeartHandshake,
  Layers,
  Lightbulb,
  Lock,
  Mail,
  MessageSquare,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  UsersRound,
  Video,
  type LucideIcon,
} from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";

type GlowKey = "lavender" | "peach" | "mint" | "amber" | "rose" | "sky";

const FILL_A: Record<GlowKey, string> = {
  lavender: "bg-[#ECE8FF]",
  peach: "bg-[#FFE7DA]",
  mint: "bg-[#DDF6EA]",
  amber: "bg-[#FFF0CC]",
  rose: "bg-[#FFE3EC]",
  sky: "bg-[#DEEBFF]",
};

const FILL_B: Record<GlowKey, string> = {
  lavender: "bg-[#FFF1DC]",
  peach: "bg-[#ECE8FF]",
  mint: "bg-[#ECE8FF]",
  amber: "bg-[#DEEBFF]",
  rose: "bg-[#ECE8FF]",
  sky: "bg-[#FFE7DA]",
};

const RING: Record<GlowKey, string> = {
  lavender: "border-[#D9D2FF]/70",
  peach: "border-[#FFD3BE]/70",
  mint: "border-[#B9EBD7]/70",
  amber: "border-[#FFE3A6]/70",
  rose: "border-[#FFC9D9]/70",
  sky: "border-[#C4DCFF]/70",
};

/** White rounded hero canvas with visible drifting circles/rings and a faint dot grid. */
export function HeroShell({
  children,
  glow = "lavender",
  className,
}: {
  children: ReactNode;
  glow?: GlowKey;
  className?: string;
}) {
  return (
    <section className="px-5 pt-4 sm:px-8">
      <div
        className={cn(
          "relative mx-auto max-w-[1320px] overflow-hidden rounded-[40px] border border-line bg-white shadow-card",
          className,
        )}
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className={cn("blob-drift absolute -left-24 -top-28 size-[340px] rounded-full opacity-70", FILL_A[glow])} />
          <div className={cn("spin-slow absolute -right-24 -top-20 size-[300px] rounded-full border-dashed border-[32px] opacity-70", RING[glow])} />
          <div className="animate-float-slow absolute bottom-8 left-[8%] size-9 rounded-full bg-[#DDF6EA]" />
          <div className="dot-grid pointer-events-none absolute inset-0 opacity-[0.08]" />
        </div>
        <div className="relative z-10">{children}</div>
      </div>
    </section>
  );
}

export function HeroBreadcrumb({
  crumb,
  center = false,
}: {
  crumb: string;
  center?: boolean;
}) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={cn(
        "mb-6 flex flex-wrap items-center gap-2 text-xs font-semibold text-muted",
        center && "justify-center",
      )}
    >
      <Link href="/" className="transition hover:text-ink">
        Home
      </Link>
      <span className="text-line-strong">/</span>
      <span className="text-ink">{crumb}</span>
    </nav>
  );
}

export function HeroPill({
  children,
  icon: Icon = Sparkles,
  className,
  iconClassName = "text-primary",
}: {
  children: ReactNode;
  icon?: LucideIcon;
  className?: string;
  iconClassName?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-line bg-white/90 px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-ink-soft shadow-sm backdrop-blur",
        className,
      )}
    >
      <Icon className={cn("size-3.5", iconClassName)} /> {children}
    </span>
  );
}

export function HeroAvatars({
  srcs,
  imgClassName = "size-9",
  className,
}: {
  srcs: string[];
  imgClassName?: string;
  className?: string;
}) {
  return (
    <div className={cn("flex -space-x-2.5", className)}>
      {srcs.map((src) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={src}
          src={src}
          alt=""
          className={cn("rounded-full border-2 border-white object-cover shadow-sm", imgClassName)}
        />
      ))}
    </div>
  );
}

function FloatCard({
  icon: Icon,
  label,
  value,
  tone,
  className,
  delay,
  compact = false,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  tone: string;
  className?: string;
  delay?: number;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "glass absolute z-20 flex items-center gap-2.5 rounded-2xl border border-white/80 shadow-float",
        compact ? "px-2.5 py-2" : "px-3.5 py-2.5",
        delay !== undefined ? "animate-float-slow" : "animate-float",
        className,
      )}
      style={delay !== undefined ? { animationDelay: `${delay}s` } : undefined}
    >
      <span className={cn("inline-flex size-9 shrink-0 items-center justify-center rounded-xl", tone)}>
        <Icon className="size-4" />
      </span>
      <span>
        <span className="block text-[9px] font-extrabold uppercase tracking-[0.12em] text-muted">{label}</span>
        <span className="block text-xs font-extrabold leading-tight text-ink">{value}</span>
      </span>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 1. ABOUT — tall portrait + overlapping community photo                      */
/* -------------------------------------------------------------------------- */

export function AboutHero() {
  return (
    <HeroShell glow="lavender">
      <div className="grid grid-cols-1 items-center gap-10 px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-[1.02fr_0.98fr] lg:gap-6 lg:px-14 lg:py-16">
        <div className="min-w-0">
          <Reveal>
            <HeroBreadcrumb crumb="About" />
            <HeroPill>About Planode</HeroPill>
            <h1 className="font-display mt-5 text-balance text-4xl font-extrabold leading-[1.02] text-ink sm:text-5xl lg:text-[58px]">
              Learning that moves people{" "}
              <span className="display-italic text-[1.12em] font-normal text-primary">forward.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
              Planode brings together vetted institutions, hands-on courses, live classes and verified
              certificates in one calm place. We exist to make meaningful learning feel simple, social
              and worth sharing.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/courses"
                className="group inline-flex items-center gap-2.5 rounded-full bg-ink px-5 py-3.5 text-sm font-bold text-white transition hover:bg-primary"
              >
                Explore courses
                <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/partners"
                className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-white px-5 py-3.5 text-sm font-bold text-ink transition hover:border-ink"
              >
                Partner with us
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <HeroAvatars
                srcs={["/images/amara.jpg", "/images/liam.jpg", "/images/sofia.jpg", "/images/aisha.jpg"]}
              />
              <p className="text-xs font-semibold leading-relaxed text-muted">
                <span className="font-extrabold text-ink">48,000+ learners</span> in 190+ countries
                <br />
                learning with Planode every week.
              </p>
            </div>
          </Reveal>
        </div>

        <Reveal delay={120}>
          <div className="relative mx-auto h-[430px] w-full max-w-[520px] sm:h-[480px]">
            <div className="blob-drift absolute right-[8%] top-[3%] size-52 rounded-full bg-[#FFD48A]/70" />
            <div className="absolute bottom-[4%] left-[4%] size-44 rounded-full bg-primary/25" />
            <div className="absolute left-[8%] top-[4%] size-14 rotate-12 rounded-[18px] bg-amber/80 shadow-sm" />

            {/* Portrait */}
            <div className="media-anim absolute right-0 top-1 h-[86%] w-[71%] rotate-[2.5deg] overflow-hidden rounded-[40px] border-[6px] border-white bg-canvas shadow-soft">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/people/portrait-7.jpg"
                alt="A Planode learner smiling"
                className="h-full w-full object-cover object-[50%_20%]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent" />
              <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/92 px-3 py-1.5 text-[10px] font-extrabold text-ink shadow-sm backdrop-blur">
                <BadgeCheck className="size-3.5 text-mint" /> Verified learner
              </span>
            </div>

            {/* Community photo */}
            <div className="absolute bottom-2 left-0 w-[49%] -rotate-[4deg]">
              <div className="media-anim aspect-[5/4] overflow-hidden rounded-[28px] border-[6px] border-white bg-canvas shadow-soft">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/people/group-1.jpg"
                  alt="Planode learners collaborating around a table"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="glass animate-float-slow absolute -bottom-5 -right-3 flex items-center gap-2.5 rounded-2xl border border-white/80 px-3 py-2.5 shadow-float sm:-right-6">
                <span className="inline-flex size-9 items-center justify-center rounded-xl bg-mint-soft text-[#087A5B]">
                  <UsersRound className="size-4" />
                </span>
                <span>
                  <span className="block text-[9px] font-extrabold uppercase tracking-[0.12em] text-muted">
                    Learning together
                  </span>
                  <span className="block text-xs font-extrabold text-ink">84k community members</span>
                </span>
              </div>
            </div>

            <FloatCard
              icon={Award}
              label="Certificate unlocked"
              value="Product Design · Yoka-Learn"
              tone="bg-[#FFF3D6] text-[#A46A00]"
              className="left-1 top-7 sm:left-4"
            />
            <FloatCard
              icon={BadgeCheck}
              label="Worth sharing"
              value="Verified on every course"
              tone="bg-primary-soft text-primary-deep"
              className="bottom-[30%] right-0 hidden sm:flex"
              delay={1.4}
            />
            <Sparkles className="absolute left-[18%] top-[1%] size-8 text-primary" />
          </div>
        </Reveal>
      </div>
    </HeroShell>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. HELP — search-first split with workshop photo + support team card       */
/* -------------------------------------------------------------------------- */

export function HelpHero() {
  return (
    <HeroShell glow="rose">
      <div className="grid grid-cols-1 items-center gap-10 px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-[1.04fr_0.96fr] lg:gap-8 lg:px-14 lg:py-16">
        <div className="min-w-0">
          <Reveal>
            <HeroBreadcrumb crumb="Help centre" />
            <HeroPill icon={MessageSquare}>Help centre</HeroPill>
            <h1 className="font-display mt-5 text-balance text-4xl font-extrabold leading-[1.02] text-ink sm:text-5xl lg:text-[58px]">
              How can we{" "}
              <span className="display-italic text-[1.12em] font-normal text-primary">help?</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
              Search every question about courses, live classes, certificates, payments and partner
              institutions — or reach the Planode team directly.
            </p>

            <a
              href="#faq-explorer"
              className="group mt-7 flex max-w-xl items-center gap-3 rounded-2xl border border-line bg-white p-2 pl-4 shadow-card transition hover:border-primary/40 hover:shadow-float sm:rounded-full"
            >
              <Search className="size-5 shrink-0 text-muted transition group-hover:text-primary" />
              <span className="min-w-0 flex-1 truncate py-2 text-sm font-medium text-muted">
                Search 25 questions — certificates, payments, live classes…
              </span>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-xs font-bold text-white transition group-hover:bg-primary">
                Search <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" />
              </span>
            </a>

            <div className="mt-4 flex flex-wrap gap-2">
              {[
                { label: "Courses & learning", href: "#faq-explorer", icon: BookOpen },
                { label: "Plans & payments", href: "#faq-explorer", icon: CreditCard },
                { label: "Certificates", href: "/verify", icon: BadgeCheck },
                { label: "Live classes", href: "/learn/calendar", icon: Video },
              ].map((topic) => {
                const Icon = topic.icon;
                return (
                  <Link
                    key={topic.label}
                    href={topic.href}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white/80 px-3.5 py-2 text-xs font-bold text-ink-soft transition hover:border-ink/20 hover:bg-white hover:text-ink"
                  >
                    <Icon className="size-3.5 text-primary" /> {topic.label}
                  </Link>
                );
              })}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <HeroAvatars
                srcs={["/images/grace.jpg", "/images/daniel.jpg", "/images/maya.jpg"]}
              />
              <p className="flex items-center gap-2 text-xs font-semibold text-muted">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                  <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                </span>
                <span>
                  <span className="font-extrabold text-ink">Real people, real answers.</span> Support
                  team online now.
                </span>
              </p>
            </div>
          </Reveal>
        </div>

        <Reveal delay={120}>
          <div className="relative mx-auto h-[390px] w-full max-w-[500px] sm:h-[440px]">
            <div className="blob-drift absolute right-0 top-2 size-48 rounded-full bg-[#FFE1C6]" />
            <div className="absolute bottom-4 left-0 size-40 rounded-full bg-primary/20" />

            <div className="media-anim absolute right-0 top-2 h-[82%] w-[88%] rotate-[1.5deg] overflow-hidden rounded-[36px] border-[6px] border-white bg-canvas shadow-soft">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/people/group-3.jpg"
                alt="A Planode mentor helping a group of learners"
                className="h-full w-full object-cover object-[46%_42%]"
              />
              <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink/65 via-ink/10 to-transparent" />
              <div className="absolute bottom-5 right-5 max-w-[56%] text-right text-white">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-white/75">
                  People behind Planode
                </p>
                <p className="font-display mt-1 text-lg font-extrabold leading-tight xl:text-xl">
                  Mentors and support who actually answer.
                </p>
              </div>
            </div>

            {/* Support card */}
            <div className="glass animate-float absolute bottom-1 left-0 z-20 w-[250px] rounded-[26px] border border-white/80 p-4 shadow-float">
              <div className="flex items-center gap-3">
                <HeroAvatars
                  srcs={["/images/grace.jpg", "/images/daniel.jpg", "/images/maya.jpg"]}
                  imgClassName="size-9"
                />
                <span className="relative -ml-1 inline-flex size-8 items-center justify-center rounded-full border-2 border-white bg-emerald-500 text-white">
                  <MessageSquare className="size-3.5" />
                </span>
              </div>
              <p className="mt-3 text-xs font-extrabold text-ink">Support team is online</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-[11px] font-semibold text-muted">
                <Clock className="size-3.5 text-primary" /> Average reply under 1 working day
              </p>
            </div>

            <FloatCard
              icon={BookOpen}
              label="Help centre"
              value="25 answers · 5 categories"
              tone="bg-primary-soft text-primary-deep"
              className="left-1 top-8 sm:left-2"
            />
            <span className="absolute right-3 top-0 inline-flex size-12 rotate-6 items-center justify-center rounded-2xl bg-amber/90 text-ink shadow-sm">
              <Sparkles className="size-5" />
            </span>
          </div>
        </Reveal>
      </div>
    </HeroShell>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. STORIES — editorial split + staggered learner photo mosaic               */
/* -------------------------------------------------------------------------- */

export function StoriesHero() {
  return (
    <HeroShell glow="amber">
      <div className="grid grid-cols-1 items-center gap-10 px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-[0.94fr_1.06fr] lg:gap-10 lg:px-14 lg:py-16">
        <div className="min-w-0">
          <Reveal>
            <HeroBreadcrumb crumb="Learner stories" />
            <HeroPill>Learner stories</HeroPill>
            <h1 className="font-display mt-5 text-balance text-4xl font-extrabold leading-[1.02] text-ink sm:text-5xl lg:text-[58px]">
              Real people. Real next{" "}
              <span className="display-italic text-[1.12em] font-normal text-primary">chapters.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
              Thousands of learners around the world come to Planode for a skill and leave with
              projects, confidence and a credential worth sharing. Here are a few of their stories.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/courses"
                className="group inline-flex items-center gap-2.5 rounded-full bg-ink px-5 py-3.5 text-sm font-bold text-white transition hover:bg-primary"
              >
                Find your course
                <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
              </Link>
              <a
                href="mailto:hello@planode.com?subject=My%20Planode%20story"
                className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-white px-5 py-3.5 text-sm font-bold text-ink transition hover:border-ink"
              >
                Share your story
              </a>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <span className="flex items-center gap-2">
                <span className="inline-flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="size-4 fill-amber text-amber" strokeWidth={0} />
                  ))}
                </span>
                <span className="text-sm font-extrabold text-ink">4.9/5</span>
                <span className="text-xs font-semibold text-muted">from 12,400+ reviews</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted">
                <Globe2 className="size-4 text-primary" /> Learners in 90+ countries
              </span>
            </div>
          </Reveal>
        </div>

        <Reveal delay={120}>
          <div className="relative mx-auto w-full max-w-[500px]">
            <div className="absolute -left-6 top-10 size-40 rounded-full bg-[#FFE0D0]" />
            <div className="absolute -right-4 bottom-10 size-44 rounded-full bg-primary/20" />

            <div className="relative grid grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-3 sm:space-y-4">
                <div className="media-anim aspect-[4/5] -rotate-[1.5deg] overflow-hidden rounded-[30px] border-[5px] border-white bg-canvas shadow-soft">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/people/portrait-5.jpg"
                    alt="A Planode learner smiling"
                    className="h-full w-full object-cover object-[50%_20%]"
                  />
                </div>
                <div className="media-anim aspect-[4/3] rotate-[1deg] overflow-hidden rounded-[26px] border-[5px] border-white bg-canvas shadow-soft">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/people/group-2.jpg"
                    alt="Learners sharing ideas around a table"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              <div className="space-y-3 pt-7 sm:space-y-4 sm:pt-9">
                <div className="media-anim aspect-[4/3] rotate-[1.5deg] overflow-hidden rounded-[26px] border-[5px] border-white bg-canvas shadow-soft">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/people/group-5.jpg"
                    alt="Planode learners laughing together around a table"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="media-anim aspect-[4/5] -rotate-[1deg] overflow-hidden rounded-[30px] border-[5px] border-white bg-canvas shadow-soft">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/people/group-4.jpg"
                    alt="A Planode cohort celebrating together outdoors"
                    className="h-full w-full object-cover object-[52%_45%]"
                  />
                </div>
              </div>
            </div>

            <div className="glass animate-float absolute -left-2 top-[44%] z-20 hidden items-center gap-2.5 rounded-2xl border border-white/80 px-3 py-2.5 shadow-float sm:flex">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/maya.jpg" alt="" className="size-9 rounded-full object-cover" />
              <span>
                <span className="block text-[9px] font-extrabold uppercase tracking-[0.12em] text-muted">
                  Maya · Nairobi
                </span>
                <span className="block text-xs font-extrabold text-ink">Data Analytics</span>
              </span>
            </div>
            <div className="glass animate-float-slow absolute -right-1 bottom-[8%] z-20 flex items-center gap-2.5 rounded-2xl border border-white/80 px-3 py-2.5 shadow-float">
              <span className="inline-flex size-9 items-center justify-center rounded-xl bg-amber/90 text-ink">
                <Star className="size-4 fill-current" strokeWidth={0} />
              </span>
              <span>
                <span className="block text-[9px] font-extrabold uppercase tracking-[0.12em] text-muted">
                  Would recommend
                </span>
                <span className="block text-xs font-extrabold text-ink">96% of learners</span>
              </span>
            </div>
            <span className="spin-slow absolute -right-2 -top-3 hidden size-20 items-center justify-center rounded-full border-2 border-dashed border-primary/35 text-primary sm:flex">
              <Sparkles className="size-6" />
            </span>
          </div>
        </Reveal>
      </div>
    </HeroShell>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. PARTNERS — classroom photo stack + revenue share & payout cards          */
/* -------------------------------------------------------------------------- */

export function PartnersHero() {
  return (
    <HeroShell glow="mint">
      <div className="grid grid-cols-1 items-center gap-10 px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-[1.03fr_0.97fr] lg:gap-8 lg:px-14 lg:py-16">
        <div className="min-w-0">
          <Reveal>
            <HeroBreadcrumb crumb="Become a partner" />
            <HeroPill icon={GraduationCap} iconClassName="text-[#087A5B]">
              For institutions
            </HeroPill>
            <h1 className="font-display mt-5 text-balance text-4xl font-extrabold leading-[1.02] text-ink sm:text-5xl lg:text-[58px]">
              Teach the world with{" "}
              <span className="display-italic text-[1.12em] font-normal text-primary">Planode.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
              Bring your courses to learners everywhere with a dedicated institution workspace,
              live-class scheduling, grading tools and automated monthly payouts — while your name
              stays on every certificate.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="mailto:partners@planode.com?subject=Partnership%20with%20Planode"
                className="group inline-flex items-center gap-2.5 rounded-full bg-ink px-5 py-3.5 text-sm font-bold text-white transition hover:bg-primary"
              >
                Apply to partner
                <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
              </a>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-white px-5 py-3.5 text-sm font-bold text-ink transition hover:border-ink"
              >
                Explore the workspace demo
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <HeroAvatars
                srcs={["/images/aisha.jpg", "/images/daniel.jpg", "/images/grace.jpg", "/images/lucas.jpg"]}
              />
              <p className="text-xs font-semibold leading-relaxed text-muted">
                <span className="font-extrabold text-ink">4 vetted institutions</span> · 40k+ learners
                reached
                <br />
                across 190+ countries.
              </p>
            </div>
          </Reveal>
        </div>

        <Reveal delay={120}>
          <div className="relative mx-auto h-[400px] w-full max-w-[520px] sm:h-[460px]">
            <div className="blob-drift absolute right-2 top-0 size-52 rounded-full bg-[#DFF7EE]" />
            <div className="absolute -bottom-4 left-2 size-44 rounded-full bg-primary/20" />

            {/* Classroom photo */}
            <div className="media-anim absolute right-0 top-2 h-[82%] w-[80%] rotate-[1.5deg] overflow-hidden rounded-[38px] border-[6px] border-white bg-canvas shadow-soft">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/people/team-collab.jpg"
                alt="Planode mentors and learners working together around laptops"
                className="h-full w-full object-cover object-[52%_40%]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent" />
              <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/92 px-3 py-1.5 text-[10px] font-extrabold text-ink shadow-sm backdrop-blur">
                <BadgeCheck className="size-3.5 text-mint" /> Verified partner
              </span>
            </div>

            {/* Small community photo */}
            <div className="media-anim absolute bottom-0 left-0 aspect-[5/4] w-[45%] -rotate-[4deg] overflow-hidden rounded-[28px] border-[6px] border-white bg-canvas shadow-soft">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/marketing.jpg"
                alt="A Planode workshop in progress"
                className="h-full w-full object-cover"
              />
            </div>

            <FloatCard
              icon={Banknote}
              label="Revenue share"
              value="Up to 70% of sales"
              tone="bg-mint-soft text-[#087A5B]"
              className="right-0 top-6"
            />
            <FloatCard
              icon={CalendarClock}
              label="Automated payouts"
              value="Paid monthly, on time"
              tone="bg-[#FFF3D6] text-[#A46A00]"
              className="bottom-9 right-0 hidden sm:flex"
              delay={1.3}
            />

            {/* Partner logo tiles */}
            <div className="glass animate-float-slow absolute left-0 top-[34%] z-20 hidden items-center gap-1.5 rounded-2xl border border-white/80 px-2.5 py-2 shadow-float sm:flex">
              {[
                { t: "YL", bg: "#F3F0FF", c: "#5B4BFF" },
                { t: "HX", bg: "#DFF7EE", c: "#087A5B" },
                { t: "NB", bg: "#FFE9DA", c: "#B23A17" },
                { t: "MB", bg: "#E8F0FF", c: "#1D4ED8" },
              ].map((tile) => (
                <span
                  key={tile.t}
                  className="inline-flex size-8 items-center justify-center rounded-xl text-[10px] font-extrabold"
                  style={{ background: tile.bg, color: tile.c }}
                >
                  {tile.t}
                </span>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </HeroShell>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. GUIDELINES — centered editorial + wide community photo strip             */
/* -------------------------------------------------------------------------- */

export function GuidelinesHero() {
  return (
    <HeroShell glow="sky">
      <div className="px-6 pb-10 pt-10 text-center sm:px-10 sm:pb-12 sm:pt-14">
        <Reveal>
          <div className="mx-auto max-w-3xl">
            <HeroBreadcrumb crumb="Community guidelines" center />
            <HeroPill icon={ShieldCheck} iconClassName="text-[#087A5B]">
              Community guidelines
            </HeroPill>
            <h1 className="font-display mt-5 text-balance text-4xl font-extrabold leading-[1.02] text-ink sm:text-5xl lg:text-[58px]">
              A kind, focused place to{" "}
              <span className="display-italic text-[1.12em] font-normal text-primary">learn out loud.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-ink-soft sm:text-lg">
              Planode communities work because people show up with curiosity and respect. These
              guidelines keep course groups and discussions useful, safe and welcoming for everyone.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/community"
                className="group inline-flex items-center gap-2.5 rounded-full bg-ink px-5 py-3.5 text-sm font-bold text-white transition hover:bg-primary"
              >
                Visit the community
                <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
              </Link>
              <a
                href="mailto:hello@planode.com?subject=Community%20report"
                className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-white px-5 py-3.5 text-sm font-bold text-ink transition hover:border-ink"
              >
                <ShieldCheck className="size-4 text-primary" /> Report an issue
              </a>
            </div>
          </div>
        </Reveal>

        <Reveal delay={120}>
          <div className="relative mx-auto mt-10 max-w-[1120px]">
            <div className="media-anim relative h-[230px] overflow-hidden rounded-[32px] border-[5px] border-white bg-canvas shadow-soft sm:h-[280px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/people/group-4.jpg"
                alt="Planode learners supporting each other outdoors"
                className="h-full w-full object-cover object-[50%_45%]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
              <div className="absolute inset-x-5 bottom-5 flex flex-wrap items-center justify-between gap-3 text-white sm:inset-x-7 sm:bottom-6">
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-white/70">
                    The Planode community
                  </p>
                  <p className="font-display mt-1 text-xl font-extrabold leading-tight sm:text-2xl">
                    84,000 learners who show up for each other.
                  </p>
                </div>
                <div className="flex items-center gap-2.5 rounded-full bg-white/15 px-3 py-2 backdrop-blur">
                  <HeroAvatars
                    srcs={["/images/amara.jpg", "/images/liam.jpg", "/images/sofia.jpg", "/images/aisha.jpg"]}
                    imgClassName="size-8"
                  />
                  <span className="text-[11px] font-bold text-white">90+ countries</span>
                </div>
              </div>
            </div>

            <div className="glass animate-float absolute -left-3 top-6 z-20 flex items-center gap-2.5 rounded-2xl border border-white/80 px-3.5 py-2.5 shadow-float sm:left-5">
              <span className="inline-flex size-9 items-center justify-center rounded-xl bg-[#FFE9DA] text-[#B23A17]">
                <HeartHandshake className="size-4" />
              </span>
              <span>
                <span className="block text-[9px] font-extrabold uppercase tracking-[0.12em] text-muted">
                  Principle 01
                </span>
                <span className="block text-xs font-extrabold text-ink">Be generous with feedback</span>
              </span>
            </div>
            <div className="glass animate-float-slow absolute -right-2 top-8 z-20 hidden items-center gap-2.5 rounded-2xl border border-white/80 px-3.5 py-2.5 shadow-float sm:flex sm:right-6">
              <span className="inline-flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary-deep">
                <Lightbulb className="size-4" />
              </span>
              <span>
                <span className="block text-[9px] font-extrabold uppercase tracking-[0.12em] text-muted">
                  Share work in progress
                </span>
                <span className="block text-xs font-extrabold text-ink">Drafts are welcome here</span>
              </span>
            </div>
          </div>
        </Reveal>
      </div>
    </HeroShell>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. VERIFY — centered credential card with floating verified learners        */
/* -------------------------------------------------------------------------- */

export function VerifyHero() {
  return (
    <HeroShell glow="mint">
      <div className="px-6 py-11 text-center sm:px-10 sm:py-14">
        <Reveal>
          <div className="mx-auto max-w-3xl">
            <HeroBreadcrumb crumb="Verify a certificate" center />
            <HeroPill icon={ShieldCheck} iconClassName="text-[#087A5B]">
              Credential registry
            </HeroPill>
            <h1 className="font-display mt-5 text-balance text-4xl font-extrabold leading-[1.02] text-ink sm:text-5xl lg:text-[56px]">
              Verify a credential in{" "}
              <span className="display-italic text-[1.12em] font-normal text-primary">seconds.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-ink-soft sm:text-lg">
              Every Planode certificate has a unique credential ID and a public verification page. Enter
              the code below to confirm who earned it, what they completed and which institution issued
              it.
            </p>
          </div>
        </Reveal>

        <Reveal delay={120}>
          <div className="relative mx-auto mt-9 w-full max-w-[480px]">
            <div className="blob-drift absolute -left-10 -top-8 size-40 rounded-full bg-mint-soft" />
            <div className="absolute -bottom-8 -right-8 size-40 rounded-full bg-primary/15" />

            <div className="animate-float relative overflow-hidden rounded-[30px] border border-line bg-white p-5 text-left shadow-soft sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-mint-soft px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#087A5B]">
                  <BadgeCheck className="size-3.5" /> Verified credential
                </span>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">
                  <ShieldCheck className="size-3.5 text-mint" /> Planode
                </span>
              </div>

              <div className="mt-5 flex items-center gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/amara.jpg"
                  alt="Amara Okafor"
                  className="size-16 shrink-0 rounded-2xl border-2 border-white object-cover shadow-sm"
                />
                <div className="min-w-0">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">
                    Issued to
                  </p>
                  <p className="font-display truncate text-xl font-extrabold leading-tight text-ink">
                    Amara Okafor
                  </p>
                  <p className="mt-0.5 truncate text-xs font-bold text-ink-soft">
                    Financial Modeling &amp; Valuation
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2.5">
                <div className="rounded-2xl bg-canvas/70 px-3.5 py-3">
                  <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-muted">
                    Institution
                  </p>
                  <p className="mt-1 text-xs font-extrabold leading-snug text-ink">
                    Meridian Business School
                  </p>
                </div>
                <div className="rounded-2xl bg-canvas/70 px-3.5 py-3">
                  <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-muted">
                    Credential ID
                  </p>
                  <p className="mt-1 text-xs font-extrabold text-ink">PLAN-2026-8F3K2A</p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-line pt-4 text-[11px] font-semibold text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="size-3.5 text-primary" /> Issued Nov 18, 2026
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#087A5B]">
                  <Check className="size-3.5" strokeWidth={3} /> Active
                </span>
              </div>
            </div>

            {/* Floating verified learner chips */}
            <div className="glass animate-float-slow absolute -left-40 top-10 z-20 hidden items-center gap-2 rounded-2xl border border-white/80 px-3 py-2 shadow-float lg:flex">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/liam.jpg" alt="" className="size-8 rounded-full object-cover" />
              <span>
                <span className="block text-[9px] font-extrabold uppercase tracking-[0.1em] text-muted">
                  Liam Chen
                </span>
                <span className="block text-[11px] font-extrabold text-ink">Frontend Engineering</span>
              </span>
              <BadgeCheck className="ml-1 size-4 text-mint" />
            </div>
            <div className="glass animate-float absolute -right-40 bottom-12 z-20 hidden items-center gap-2 rounded-2xl border border-white/80 px-3 py-2 shadow-float lg:flex">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/sofia.jpg" alt="" className="size-8 rounded-full object-cover" />
              <span>
                <span className="block text-[9px] font-extrabold uppercase tracking-[0.1em] text-muted">
                  Sofia Ramirez
                </span>
                <span className="block text-[11px] font-extrabold text-ink">Product Design</span>
              </span>
              <BadgeCheck className="ml-1 size-4 text-mint" />
            </div>

            <span className="spin-slow absolute -right-4 -top-6 hidden size-16 items-center justify-center rounded-full border-2 border-dashed border-primary/30 text-primary sm:flex">
              <Award className="size-5" />
            </span>
            <span className="absolute -bottom-4 -left-3 hidden size-12 items-center justify-center rounded-2xl bg-amber/85 text-ink shadow-sm sm:flex">
              <ShieldCheck className="size-5" />
            </span>
          </div>
        </Reveal>
      </div>
    </HeroShell>
  );
}
