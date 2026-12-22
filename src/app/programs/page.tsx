"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, BadgeCheck, Briefcase, Check, GraduationCap, Layers, Sparkles, Star, Users } from "lucide-react";
import { PublicShell } from "@/components/site/PublicShell";
import { HeroAvatars, HeroBreadcrumb, HeroPill, HeroShell } from "@/components/site/LightHero";
import { Reveal } from "@/components/ui/Reveal";
import { ProgramCard } from "@/components/course/CourseCard";
import { useDemo } from "@/lib/store";
import { coursesForProgram } from "@/lib/utils";

const BENEFITS = [
  {
    icon: Layers,
    title: "A guided sequence",
    text: "Courses are ordered so each one builds on the last. No guessing what to take next.",
    bg: "bg-primary-soft",
    fg: "text-primary-deep",
  },
  {
    icon: BadgeCheck,
    title: "One professional credential",
    text: "Graduate with a single certificate that names the full program — not just a pile of course tabs.",
    bg: "bg-mint-soft",
    fg: "text-[#087A5B]",
  },
  {
    icon: Briefcase,
    title: "Built around real work",
    text: "Every course ends in a project you can show, so you finish with proof, not just notes.",
    bg: "bg-[#FFE9DA]",
    fg: "text-[#B23A17]",
  },
  {
    icon: Users,
    title: "Better together",
    text: "Cohorts, live labs and community groups keep you moving when motivation dips.",
    bg: "bg-[#E8F0FF]",
    fg: "text-[#1D4ED8]",
  },
];

export default function ProgramsPage() {
  const { state } = useDemo();
  const programs = state.programs.filter((p) => p.status === "published");
  const instMap = new Map(state.institutions.map((i) => [i.id, i]));

  return (
    <PublicShell>
      <HeroShell glow="amber">
        <div className="grid grid-cols-1 items-center gap-10 px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-[1.03fr_0.97fr] lg:gap-8 lg:px-14 lg:py-16">
          <div className="min-w-0">
            <Reveal>
              <HeroBreadcrumb crumb="Programs" />
              <HeroPill icon={Layers} iconClassName="text-[#A46A00]">
                Professional certificates
              </HeroPill>
              <h1 className="font-display mt-5 text-balance text-4xl font-extrabold leading-[1.02] text-ink sm:text-5xl lg:text-[58px]">
                Two courses. One career-defining{" "}
                <span className="display-italic text-[1.12em] font-normal text-primary">certificate.</span>
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-soft sm:text-lg">
                Professional certificate programs combine connected courses into one guided path —
                designed with partner institutions to take you from foundational skills to a
                portfolio-ready project.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white/85 px-3.5 py-2 text-xs font-bold text-ink-soft">
                  <Check className="size-3.5 text-[#087A5B]" strokeWidth={3} /> Save vs. buying separately
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white/85 px-3.5 py-2 text-xs font-bold text-ink-soft">
                  <Check className="size-3.5 text-[#087A5B]" strokeWidth={3} /> Included with All Access
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white/85 px-3.5 py-2 text-xs font-bold text-ink-soft">
                  <Check className="size-3.5 text-[#087A5B]" strokeWidth={3} /> Verified certificate
                </span>
              </div>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="#programs-list"
                  className="group inline-flex items-center gap-2.5 rounded-full bg-ink px-5 py-3.5 text-sm font-bold text-white transition hover:bg-primary"
                >
                  Explore programs
                  <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                </a>
                <Link
                  href="/pricing"
                  className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-white px-5 py-3.5 text-sm font-bold text-ink transition hover:border-ink"
                >
                  Compare plans
                </Link>
              </div>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <HeroAvatars
                  srcs={["/images/people/portrait-1.jpg", "/images/people/portrait-2.jpg", "/images/people/portrait-5.jpg", "/images/people/portrait-6.jpg"]}
                />
                <p className="text-xs font-semibold leading-relaxed text-muted">
                  <span className="font-extrabold text-ink">One credential, two connected courses.</span>
                  <br />
                  Graduate with proof employers can verify.
                </p>
              </div>
            </Reveal>
          </div>

          <Reveal delay={120}>
            <div className="relative mx-auto h-[400px] w-full max-w-[510px] sm:h-[450px]">
              <div className="blob-drift absolute right-4 top-0 size-52 rounded-full bg-[#FFEFC4]" />
              <div className="spin-slow absolute -bottom-2 left-0 size-44 rounded-full border-dashed border-[26px] border-[#D9D2FF]/80" />

              {/* Classroom photo behind */}
              <div className="media-anim absolute right-0 top-0 h-[74%] w-[70%] rotate-[4deg] overflow-hidden rounded-[34px] border-[6px] border-white bg-canvas shadow-soft">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/people/group-1.jpg"
                  alt="Mentors and learners collaborating on a professional certificate"
                  className="h-full w-full object-cover object-[52%_38%]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-transparent" />
              </div>

              {/* Certificate card */}
              <div className="animate-float-slow absolute bottom-2 left-0 z-20 flex w-[86%] max-w-[360px] -rotate-2 flex-col gap-4 rounded-[30px] border border-line bg-white p-5 shadow-soft sm:p-6">
                <div className="flex items-center justify-between">
                  <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-primary-soft text-primary-deep">
                    <Layers className="size-5" />
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-mint-soft px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-[#087A5B]">
                    <BadgeCheck className="size-3.5" /> Verified
                  </span>
                </div>
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted">
                    Professional Certificate
                  </p>
                  <p className="font-display mt-1.5 text-2xl font-extrabold leading-tight text-ink">
                    Product Design
                  </p>
                  <p className="mt-1 text-xs font-semibold text-muted">Yoka-Learn · 11 weeks</p>
                </div>
                <div className="flex items-center gap-2.5 rounded-2xl bg-canvas/70 px-3 py-2.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/images/sofia.jpg" alt="" className="size-8 rounded-full object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-extrabold text-ink">Sofia Ramirez</p>
                    <p className="text-[10px] font-semibold text-muted">Graduated Dec 2026</p>
                  </div>
                  <GraduationCap className="size-4 shrink-0 text-primary" />
                </div>
                <div className="flex items-center justify-between border-t border-line pt-3.5">
                  <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted">Credential ID</span>
                  <span className="font-display text-xs font-extrabold text-ink">PLAN-2026-7H2N5X</span>
                </div>
              </div>

              <div className="glass animate-float-slow absolute right-2 top-4 z-30 flex items-center gap-2.5 rounded-2xl border border-white/80 px-3 py-2.5 shadow-float">
                <span className="inline-flex size-9 items-center justify-center rounded-xl bg-mint-soft text-[#087A5B]">
                  <Users className="size-4" />
                </span>
                <span>
                  <span className="block text-[9px] font-extrabold uppercase tracking-[0.12em] text-muted">
                    Graduate with proof
                  </span>
                  <span className="block text-xs font-extrabold text-ink">2 courses · 1 certificate</span>
                </span>
              </div>
            </div>
          </Reveal>
        </div>
      </HeroShell>

      <section id="programs-list" className="mx-auto max-w-[1320px] scroll-mt-24 px-5 pt-14 sm:px-8 lg:pt-20">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">Choose your path</p>
            <h2 className="font-display mt-2 text-3xl font-extrabold leading-tight text-ink sm:text-4xl">
              {programs.length} professional certificates to{" "}
              <span className="display-italic text-[1.1em] font-normal text-primary">explore.</span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-muted">
            Each certificate is issued by the partner institution named on it. Complete every course
            in the bundle to unlock the program certificate.
          </p>
        </div>
        <div className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {programs.map((program, index) => {
            const inst = instMap.get(program.institutionId);
            return (
              <Reveal key={program.id} delay={(index % 3) * 80} className="h-full">
                <ProgramCard
                  program={program}
                  meta={{ institutionName: inst?.name ?? "Planode partner", courseCount: coursesForProgram(state, program).length }}
                />
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-5 pt-20 sm:px-8 lg:pt-24">
        <div className="rounded-[36px] border border-line bg-white p-6 shadow-card sm:p-10 lg:p-12">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">Why a professional certificate?</p>
            <h2 className="font-display mt-3 text-balance text-3xl font-extrabold leading-[1.05] text-ink sm:text-4xl">
              More than a course. A clear route to a new capability.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-ink-soft">
              Bundles take the guesswork out of what to learn next, while keeping the flexibility to
              study around your life.
            </p>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {BENEFITS.map((b, index) => {
              const Icon = b.icon;
              return (
                <Reveal key={b.title} delay={index * 70} className="h-full">
                  <div className="h-full rounded-[26px] border border-line bg-canvas/50 p-5">
                    <span className={`inline-flex size-11 items-center justify-center rounded-2xl ${b.bg} ${b.fg}`}>
                      <Icon className="size-5" />
                    </span>
                    <h3 className="font-display mt-5 text-lg font-extrabold text-ink">{b.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-soft">{b.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-[36px] border border-line bg-white px-6 py-12 text-center shadow-card sm:px-10">
            <div className="blob-drift pointer-events-none absolute -left-20 top-0 size-72 rounded-full bg-primary-soft" />
            <div className="spin-slow pointer-events-none absolute -right-12 bottom-0 size-64 rounded-full border-dashed border-[30px] border-[#FFE9DA]" />
            <div className="dot-grid pointer-events-none absolute inset-0 opacity-[0.12]" />
            <div className="relative mx-auto max-w-xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-ink-soft shadow-sm">
                <Sparkles className="size-3.5 text-primary" /> All Access
              </span>
              <h2 className="font-display mt-4 text-balance text-3xl font-extrabold leading-tight text-ink sm:text-4xl">
                Want every certificate on one{" "}
                <span className="display-italic text-[1.1em] font-normal text-primary">plan?</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft sm:text-base">
                All Access unlocks every course and professional certificate bundle, with live cohorts
                and mentor feedback included.
              </p>
              <Link
                href="/pricing"
                className="group mt-7 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-4 text-sm font-bold text-white transition hover:bg-primary"
              >
                Compare plans <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </PublicShell>
  );
}
