"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Banknote,
  BarChart3,
  Building2,
  CalendarClock,
  CheckCircle2,
  Globe2,
  Layers,
  LayoutDashboard,
  ShieldCheck,
  Sparkles,
  UsersRound,
} from "lucide-react";
import { PublicShell } from "@/components/site/PublicShell";
import { PartnersHero } from "@/components/site/LightHero";
import { PartnerLogosMarquee } from "@/components/site/PartnerLogosMarquee";
import { Reveal } from "@/components/ui/Reveal";
import { useDemo } from "@/lib/store";

const BENEFITS = [
  {
    icon: LayoutDashboard,
    title: "Your own institution workspace",
    text: "Build courses and modules, upload recordings, schedule live classes and manage cohorts without touching code.",
    tint: "bg-primary-soft text-primary-deep",
  },
  {
    icon: Globe2,
    title: "A global learner audience",
    text: "Publish to a curated catalog of learners across 190+ countries, with subject pages, search and editorial placement.",
    tint: "bg-mint-soft text-[#087A5B]",
  },
  {
    icon: BarChart3,
    title: "Grading & progress insight",
    text: "See submissions in one queue, return grades and feedback, and track learner progress across every course.",
    tint: "bg-[#FFE9DA] text-[#B23A17]",
  },
  {
    icon: Banknote,
    title: "Automated monthly payouts",
    text: "Transparent revenue share calculated from paid orders and paid out on a schedule you can reconcile.",
    tint: "bg-[#FFF3D6] text-[#A46A00]",
  },
];

const LAUNCH_STEPS = [
  {
    n: "01",
    title: "Apply & get verified",
    text: "Tell us about your institution, your faculty and the outcomes you want learners to reach. We review every partner for teaching quality and learner support.",
  },
  {
    n: "02",
    title: "Design your courses",
    text: "Use the curriculum editor to structure modules, lessons, assignments and live sessions. Set preview lessons, pricing and completion rules.",
  },
  {
    n: "03",
    title: "Publish to the catalog",
    text: "Submit courses for review. Once approved they appear in the public catalog, institution page and relevant category collections.",
  },
  {
    n: "04",
    title: "Teach, grade & get paid",
    text: "Run live classes on Google Meet, return feedback in the grading queue and receive your share automatically every payout cycle.",
  },
];

const PAYOUT_EXAMPLE = [
  { label: "Attributed course & certificate sales", value: "$24,800" },
  { label: "Agreed revenue share (example)", value: "70%" },
  { label: "Platform share", value: "$7,440" },
  { label: "Institution payout", value: "$17,360", highlight: true },
];

export default function PartnersPage() {
  const { state } = useDemo();

  return (
    <PublicShell>
      <PartnersHero />

      <PartnerLogosMarquee institutions={state.institutions} />

      {/* Benefits */}
      <section className="mx-auto max-w-[1320px] px-5 pt-14 sm:px-8 lg:pt-20">
        <Reveal>
          <div className="max-w-2xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">Why partner with us</p>
            <h2 className="font-display mt-3 text-balance text-3xl font-extrabold leading-[1.04] text-ink sm:text-4xl lg:text-[46px]">
              Everything you need to teach, in one{" "}
              <span className="display-italic text-[1.12em] font-normal text-primary">workspace.</span>
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-soft">
              Planode handles discovery, hosting, payments and credential infrastructure so your
              faculty can focus on teaching and feedback.
            </p>
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {BENEFITS.map((benefit, index) => {
            const Icon = benefit.icon;
            return (
              <Reveal key={benefit.title} delay={index * 80} className="h-full">
                <div className="card-lift flex h-full items-start gap-5 rounded-[30px] border border-line bg-white p-6 shadow-card sm:p-8">
                  <span className={`inline-flex size-12 shrink-0 items-center justify-center rounded-2xl ${benefit.tint}`}>
                    <Icon className="size-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-extrabold leading-tight text-ink">{benefit.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-soft">{benefit.text}</p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Revenue share & payouts */}
      <section id="payouts" className="mx-auto max-w-[1320px] scroll-mt-24 px-5 pt-20 sm:px-8 lg:pt-28">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.02fr_0.98fr]">
          <Reveal className="h-full">
            <div className="flex h-full flex-col rounded-[36px] border border-line bg-white p-7 shadow-card sm:p-10">
              <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-mint-soft text-[#087A5B]">
                <Banknote className="size-6" />
              </span>
              <p className="mt-6 text-xs font-extrabold uppercase tracking-[0.18em] text-primary">
                Revenue share & payouts
              </p>
              <h2 className="font-display mt-2 text-balance text-3xl font-extrabold leading-[1.06] text-ink sm:text-4xl">
                Clear economics.{" "}
                <span className="display-italic text-[1.12em] font-normal text-primary">On time.</span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-ink-soft sm:text-base">
                Each institution has an agreed revenue share, for example 70% of attributed course
                and program sales. On the monthly payout day, Planode automatically calculates each
                partner&apos;s share from paid orders and sends the payout through the configured
                rail, with a reconciliation reference stored in the payout register.
              </p>
              <ul className="mt-6 space-y-3 text-sm font-semibold text-ink-soft">
                {[
                  "Attribution follows the institution named on each course or certificate.",
                  "Refunds and chargebacks are reconciled before the payout run.",
                  "Statements are itemised per order and downloadable from the admin workspace.",
                  "Payout rails include Paystack, Stripe and Flutterwave transfers.",
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-mint" /> {line}
                  </li>
                ))}
              </ul>
              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-bold text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarClock className="size-4 text-primary" /> Monthly payout cycle
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="size-4 text-mint" /> Reconciled statements
                </span>
              </div>
            </div>
          </Reveal>

          <Reveal delay={120} className="h-full">
            <div className="relative flex h-full flex-col overflow-hidden rounded-[36px] border border-line bg-[#faf9ff] p-7 text-ink shadow-card sm:p-10">
              <div className="dot-grid pointer-events-none absolute inset-0 opacity-[0.12]" />
              <div className="blob-drift pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-primary/15" />
              <div className="relative">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">
                    Example payout statement
                  </p>
                  <span className="rounded-full border border-line bg-white px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-ink-soft">
                    Monthly
                  </span>
                </div>
                <p className="font-display mt-4 text-4xl font-extrabold leading-none text-ink sm:text-5xl">
                  $17,360
                  <span className="ml-2 text-sm font-bold text-muted">this cycle</span>
                </p>
                <div className="mt-7 space-y-2.5">
                  {PAYOUT_EXAMPLE.map((row) => (
                    <div
                      key={row.label}
                      className={
                        row.highlight
                          ? "flex items-center justify-between gap-4 rounded-2xl border border-primary/15 bg-primary-soft px-4 py-3.5"
                          : "flex items-center justify-between gap-4 rounded-2xl border border-line bg-white/80 px-4 py-3 text-sm"
                      }
                    >
                      <span className={row.highlight ? "text-xs font-extrabold uppercase tracking-[0.1em] text-primary-deep" : "font-semibold text-ink-soft"}>
                        {row.label}
                      </span>
                      <span className={row.highlight ? "font-display text-lg font-extrabold text-ink" : "font-display text-sm font-extrabold text-ink"}>
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="mt-6 text-xs leading-relaxed text-muted">
                  Illustrative figures only. Actual share, sales and payout timing depend on your
                  partner agreement and the orders attributed in each cycle.
                </p>
                <Link
                  href="/admin/payouts"
                  className="group mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white transition hover:bg-primary"
                >
                  View the payout register demo
                  <ArrowUpRight className="size-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Launch steps */}
      <section className="mx-auto max-w-[1320px] px-5 pt-20 sm:px-8 lg:pt-28">
        <Reveal>
          <div className="max-w-2xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">From application to first cohort</p>
            <h2 className="font-display mt-3 text-balance text-3xl font-extrabold leading-[1.04] text-ink sm:text-4xl lg:text-[46px]">
              Launch in four clear{" "}
              <span className="display-italic text-[1.12em] font-normal text-primary">steps.</span>
            </h2>
          </div>
        </Reveal>
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {LAUNCH_STEPS.map((step, index) => (
            <Reveal key={step.n} delay={index * 80} className="h-full">
              <div className="card-lift flex h-full flex-col rounded-[28px] border border-line bg-white p-6 shadow-card">
                <div className="flex items-center justify-between">
                  <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-canvas text-primary">
                    <Layers className="size-5" />
                  </span>
                  <span className="font-display text-sm font-extrabold tabular-nums text-muted">{step.n}</span>
                </div>
                <h3 className="font-display mt-5 text-lg font-extrabold leading-snug text-ink">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{step.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 lg:py-24">
        <Reveal>
          <div className="relative overflow-hidden rounded-[40px] border border-line bg-white p-8 shadow-card sm:p-12 lg:p-14">
            <div className="blob-drift pointer-events-none absolute -right-16 -top-20 size-72 rounded-full bg-primary-soft" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 size-64 rounded-full bg-[#FFE9DA]" />
            <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">Ready when you are</p>
                <h2 className="font-display mt-3 text-balance text-3xl font-extrabold leading-[1.04] text-ink sm:text-4xl lg:text-[44px]">
                  Put your institution in front of learners{" "}
                  <span className="display-italic text-[1.12em] font-normal text-primary">worldwide.</span>
                </h2>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-soft">
                  Tell us about your courses and we&apos;ll help you shape a launch plan, pricing and
                  payout schedule that fit your institution.
                </p>
              </div>
              <div className="rounded-[28px] border border-line bg-canvas/50 p-5 sm:p-6">
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-white text-primary">
                    <Building2 className="size-5" />
                  </span>
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">Partner enquiries</p>
                    <a href="mailto:partners@planode.com" className="text-sm font-extrabold text-ink transition hover:text-primary">
                      partners@planode.com
                    </a>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap gap-3">
                  <a
                    href="mailto:partners@planode.com?subject=Partnership%20with%20Planode"
                    className="group inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3.5 text-sm font-bold text-white transition hover:bg-primary"
                  >
                    <Sparkles className="size-4" /> Start the conversation
                    <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                  </a>
                  <Link
                    href="/institutions"
                    className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-white px-5 py-3.5 text-sm font-bold text-ink transition hover:border-ink"
                  >
                    <UsersRound className="size-4" /> See our partners
                  </Link>
                </div>
                <p className="mt-4 flex items-center gap-1.5 text-[11px] font-semibold text-muted">
                  <BadgeCheck className="size-3.5 text-mint" /> Every partner is vetted for teaching quality.
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </PublicShell>
  );
}
