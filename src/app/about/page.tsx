"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  BookOpen,
  Building2,
  Check,
  Compass,
  Globe2,
  HeartHandshake,
  Lightbulb,
  ShieldCheck,
  Sparkles,
  UsersRound,
  Video,
} from "lucide-react";
import { PublicShell } from "@/components/site/PublicShell";
import { AboutHero } from "@/components/site/LightHero";
import { PartnerLogosMarquee } from "@/components/site/PartnerLogosMarquee";
import { Reveal } from "@/components/ui/Reveal";
import { useDemo } from "@/lib/store";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    n: "01",
    tag: "Discover",
    title: "Find your",
    italic: "path.",
    icon: Compass,
    text: "Browse courses and professional certificates by subject, institution, delivery mode or the career you are aiming for. Every listing shows real outcomes, weekly rhythm and what you will build.",
    points: [
      "Filter by subject, level and how it is taught",
      "See estimated weekly effort and total learning time",
      "Preview the syllabus before you commit",
    ],
    image: "/images/people/portrait-3.jpg",
    imageAlt: "A learner exploring courses on Planode",
    href: "/courses",
    linkLabel: "Explore the catalog",
    tint: "bg-primary-soft text-primary-deep",
    accent: "text-primary",
    chip: "Included with All Access",
  },
  {
    n: "02",
    tag: "Learn by doing",
    title: "Learn by",
    italic: "doing.",
    icon: Video,
    text: "Watch short, sharp lessons, join live classes on Google Meet, submit real projects and get feedback from mentors and your cohort. Your calendar keeps every session one tap away.",
    points: [
      "Self-paced video, readings and practice quizzes",
      "Live cohort classes with recordings and notes",
      "Graded projects with mentor feedback",
    ],
    image: "/images/people/group-5.jpg",
    imageAlt: "A live class discussion with mentors and learners",
    href: "/learn/calendar",
    linkLabel: "Preview the learner calendar",
    tint: "bg-[#FFE9DA] text-[#B23A17]",
    accent: "text-[#D9532F]",
    chip: "Live programme · Google Meet ready",
  },
  {
    n: "03",
    tag: "Earn what's next",
    title: "Prove what you",
    italic: "know.",
    icon: Award,
    text: "Finish your required work, unlock a verified certificate and share a credential that employers can check instantly. Professional certificate bundles combine two connected courses into one career-defining path.",
    points: [
      "Unique credential code with public verification page",
      "Professional certificates for connected two-course bundles",
      "Share on LinkedIn or download a PDF copy",
    ],
    image: "/images/people/portrait-6.jpg",
    imageAlt: "A Planode graduate smiling",
    href: "/verify",
    linkLabel: "Verify a certificate",
    tint: "bg-[#DFF7EE] text-[#087A5B]",
    accent: "text-[#087A5B]",
    chip: "Verified certificate",
  },
];

const VALUES = [
  {
    icon: Lightbulb,
    title: "Outcomes over hours",
    text: "Every course is designed backwards from a real capability — a shipped app, a dashboard, a campaign or a policy brief — not from a playlist of videos.",
  },
  {
    icon: HeartHandshake,
    title: "Institutions people trust",
    text: "We partner with universities, business schools and practitioner-led academies who stand behind their teaching and put their name on every certificate.",
  },
  {
    icon: UsersRound,
    title: "Built for belonging",
    text: "Live cohorts, study groups and community groups make learning social, so momentum survives busy weeks.",
  },
  {
    icon: ShieldCheck,
    title: "Transparent by default",
    text: "One currency, one clear price, one verified proof of learning. No hidden fees, no confusing dashboards, no surprise renewals.",
  },
];

export default function AboutPage() {
  const { state } = useDemo();
  const [active, setActive] = useState(0);
  const step = STEPS[active];
  const published = state.courses.filter((c) => c.status === "published");

  return (
    <PublicShell>
      <AboutHero />

      {/* Stats */}
      <section className="mx-auto max-w-[1320px] px-5 pt-10 sm:px-8">
        <Reveal>
          <div className="grid grid-cols-1 gap-4 rounded-[32px] border border-line bg-white p-6 shadow-card sm:grid-cols-2 sm:p-8 lg:grid-cols-4">
            {[
              { value: "48,000+", label: "Learners across 190+ countries" },
              { value: `${published.length}+`, label: "Live and self-paced courses" },
              { value: `${state.institutions.length}`, label: "Vetted partner institutions" },
              { value: "96%", label: "Would recommend Planode" },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-[34px]">{stat.value}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{stat.label}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* Mission */}
      <section className="mx-auto max-w-[1320px] px-5 pt-20 sm:px-8 lg:pt-28">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14">
          <Reveal>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">Why Planode exists</p>
            <h2 className="font-display mt-3 text-balance text-3xl font-extrabold leading-[1.04] text-ink sm:text-4xl lg:text-[46px]">
              A calmer way to learn something that{" "}
              <span className="display-italic text-[1.12em] font-normal text-primary">matters.</span>
            </h2>
            <p className="mt-5 text-base leading-relaxed text-ink-soft">
              The best learning experiences are not a race through videos. They combine great teaching,
              real practice and people who push you to think again. We built Planode so those three
              things live in one place — and so institutions can focus on teaching while we handle
              discovery, delivery, credentials and payouts.
            </p>
            <p className="mt-4 text-base leading-relaxed text-ink-soft">
              From the first preview lesson to the moment your certificate goes live, every feature is
              shaped around a simple question: does this help someone learn, finish and prove it?
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-xs font-bold text-ink-soft">
                <Globe2 className="size-4 text-primary" /> USD pricing worldwide
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-xs font-bold text-ink-soft">
                <BadgeCheck className="size-4 text-mint" /> Verified certificates
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-xs font-bold text-ink-soft">
                <Building2 className="size-4 text-coral" /> Transparent partner payouts
              </span>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="relative mx-auto h-[350px] w-full max-w-[540px] sm:h-[390px]">
              <div className="absolute right-0 top-0 size-56 rounded-full bg-[#FFE4D6]" />
              <div className="spin-slow absolute -left-4 bottom-0 size-56 rounded-full border-dashed border-[34px] border-[#D9D2FF]" />
              <div className="media-anim absolute right-0 top-2 h-[82%] w-[74%] rotate-2 overflow-hidden rounded-[36px] border-[6px] border-white bg-canvas shadow-soft">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/people/team-collab.jpg"
                  alt="Planode learners and mentors collaborating around laptops"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-transparent" />
              </div>
              <div className="media-anim absolute bottom-0 left-0 aspect-[4/5] w-[40%] -rotate-[4deg] overflow-hidden rounded-[28px] border-[6px] border-white bg-canvas shadow-soft">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/people/portrait-2.jpg"
                  alt="A Planode learner smiling between classes"
                  loading="lazy"
                  className="h-full w-full object-cover object-[50%_22%]"
                />
              </div>
              <div className="glass animate-float absolute bottom-5 right-0 z-10 flex items-center gap-3 rounded-[22px] border border-white/80 p-3.5 shadow-float sm:right-3">
                <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-[#DFF7EE] text-[#087A5B]">
                  <BookOpen className="size-5" />
                </span>
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">In progress</p>
                  <p className="text-sm font-extrabold text-ink">Design Sprint · Week 3</p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Redesigned "How Planode works" — moved from the homepage */}
      <section id="how-planode-works" className="mx-auto max-w-[1320px] px-5 pt-20 sm:px-8 lg:pt-28">
        <Reveal>
          <div className="max-w-3xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">How Planode works</p>
            <h2 className="font-display mt-3 text-balance text-3xl font-extrabold leading-[1.04] text-ink sm:text-4xl lg:text-[46px]">
              From curious to{" "}
              <span className="display-italic text-[1.12em] font-normal text-primary">confident,</span> in three
              clear steps.
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-soft">
              No confusing dashboards or endless tabs. Choose a step to see how Planode takes you from
              your first lesson to a credential you are proud to share.
            </p>
          </div>
        </Reveal>

        <Reveal delay={100}>
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3" role="tablist" aria-label="How Planode works">
            {STEPS.map((item, index) => {
              const Icon = item.icon;
              const selected = active === index;
              return (
                <button
                  key={item.n}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls="how-step-panel"
                  onClick={() => setActive(index)}
                  className={cn(
                    "group flex items-start gap-4 rounded-[28px] border p-5 text-left transition-all duration-500 sm:p-6",
                    selected
                      ? "border-ink/15 bg-white shadow-card"
                      : "border-line bg-white/55 hover:-translate-y-0.5 hover:border-line-strong hover:bg-white",
                  )}
                >
                  <span className={cn("inline-flex size-12 shrink-0 items-center justify-center rounded-2xl", item.tint)}>
                    <Icon className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-3">
                      <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted">
                        {item.tag}
                      </span>
                      <span className="font-display text-sm font-extrabold tabular-nums text-muted">{item.n}</span>
                    </span>
                    <span className="font-display mt-1.5 block text-lg font-extrabold leading-snug text-ink">
                      {item.title}{" "}
                      <span className="display-italic text-[1.12em] font-normal text-primary">
                        {item.italic}
                      </span>
                    </span>
                    <span className="mt-2 flex items-center gap-2">
                      <span
                        className={cn(
                          "h-1 rounded-full transition-all duration-500",
                          selected ? "w-10 bg-primary" : "w-4 bg-line-strong",
                        )}
                      />
                      <span className="text-[11px] font-bold text-muted">{selected ? "Viewing step" : "Tap to view"}</span>
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div
            id="how-step-panel"
            role="tabpanel"
            key={step.n}
            className="animate-panel-in mt-5 grid grid-cols-1 overflow-hidden rounded-[36px] border border-line bg-white shadow-card lg:grid-cols-[0.95fr_1.05fr]"
          >
            <div className="media-anim relative min-h-[260px] overflow-hidden lg:min-h-[420px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={step.image} alt={step.imageAlt} className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/65 via-ink/10 to-transparent" />
              <span className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full bg-white/92 px-3.5 py-2 text-[11px] font-extrabold text-ink backdrop-blur">
                <Sparkles className="size-3.5 text-primary" /> {step.chip}
              </span>
              <span className="absolute bottom-5 left-5 font-display text-[72px] font-extrabold leading-none text-white/90 sm:text-[88px]">
                {step.n}
              </span>
            </div>

            <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-12">
              <p className={cn("text-xs font-extrabold uppercase tracking-[0.18em]", step.accent)}>
                Step {step.n} · {step.tag}
              </p>
              <h3 className="font-display mt-3 text-balance text-3xl font-extrabold leading-[1.05] text-ink sm:text-4xl">
                {step.title}
                <span className="display-italic ml-2 text-[1.1em] font-normal text-primary">
                  {step.italic}
                </span>
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-ink-soft sm:text-base">{step.text}</p>
              <ul className="mt-6 space-y-3">
                {step.points.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-sm font-semibold text-ink-soft">
                    <span className={cn("mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full", step.tint)}>
                      <Check className="size-3 stroke-[3]" />
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href={step.href}
                  className="group inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3.5 text-sm font-bold text-white transition hover:bg-primary"
                >
                  {step.linkLabel}
                  <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                </Link>
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  {STEPS.map((s, i) => (
                    <span
                      key={s.n}
                      className={cn(
                        "h-1.5 rounded-full transition-all duration-500",
                        i === active ? "w-7 bg-ink" : "w-2.5 bg-line-strong",
                      )}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Values */}
      <section className="mx-auto max-w-[1320px] px-5 pt-20 sm:px-8 lg:pt-28">
        <Reveal>
          <div className="max-w-2xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">What we believe</p>
            <h2 className="font-display mt-3 text-balance text-3xl font-extrabold leading-[1.04] text-ink sm:text-4xl lg:text-[46px]">
              Principles that shape every{" "}
              <span className="display-italic text-[1.12em] font-normal text-primary">course.</span>
            </h2>
          </div>
        </Reveal>
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {VALUES.map((value, index) => {
            const Icon = value.icon;
            return (
              <Reveal key={value.title} delay={index * 80} className="h-full">
                <div className="card-lift flex h-full items-start gap-5 rounded-[30px] border border-line bg-white p-6 shadow-card sm:p-8">
                  <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-canvas text-primary">
                    <Icon className="size-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-extrabold leading-tight text-ink">{value.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-soft">{value.text}</p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Partner campus */}
      <div className="pt-6">
        <PartnerLogosMarquee institutions={state.institutions} />
      </div>

      {/* CTA */}
      <section className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 lg:py-28">
        <Reveal>
          <div className="relative overflow-hidden rounded-[40px] border border-line bg-white p-8 shadow-card sm:p-12 lg:p-16">
            <div className="blob-drift pointer-events-none absolute -right-16 -top-20 size-72 rounded-full bg-primary-soft" />
            <div className="spin-slow pointer-events-none absolute -bottom-24 -left-20 size-64 rounded-full border-dashed border-[30px] border-[#FFE2D2]" />
            <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">Start your next chapter</p>
                <h2 className="font-display mt-3 text-balance text-3xl font-extrabold leading-[1.04] text-ink sm:text-4xl lg:text-[44px]">
                  Ready to learn something{" "}
                  <span className="display-italic text-[1.12em] font-normal text-primary">worth sharing?</span>
                </h2>
                <p className="mt-4 text-base leading-relaxed text-ink-soft">
                  Join thousands of learners building practical skills with institutions that care about
                  what happens next.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-3">
                <Link
                  href="/courses"
                  className="group inline-flex items-center gap-2.5 rounded-full bg-ink px-6 py-4 text-sm font-bold text-white transition hover:bg-primary"
                >
                  Explore courses
                  <ArrowUpRight className="size-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-white px-6 py-4 text-sm font-bold text-ink transition hover:border-ink"
                >
                  Create free account
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </PublicShell>
  );
}
