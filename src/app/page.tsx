"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  BookOpen,
  BrainCircuit,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Globe2,
  GraduationCap,
  Heart,
  HeartPulse,
  Layers,
  Leaf,
  Megaphone,
  MessageSquare,
  Palette,
  Play,
  ShieldCheck,
  Sparkles,
  Star,
  UsersRound,
  Video,
} from "lucide-react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { PricingSection } from "@/components/site/PricingSection";
import { ScrollStack } from "@/components/site/ScrollStack";
import { ReviewsMarquee } from "@/components/site/ReviewsMarquee";
import { FaqSection } from "@/components/site/FaqSection";
import { PartnerLogosMarquee } from "@/components/site/PartnerLogosMarquee";
import { LiveCalendar, type CalendarEvent } from "@/components/calendar/LiveCalendar";
import { CourseCard, ProgramCard } from "@/components/course/CourseCard";
import { Reveal } from "@/components/ui/Reveal";
import { Avatar, Pill } from "@/components/ui";
import { useDemo } from "@/lib/store";
import { CATEGORY_META } from "@/lib/seed";
import { compact, coursesForProgram, money } from "@/lib/utils";

const CATEGORY_ICONS = [
  { name: "Design", icon: Palette, image: "/images/design.jpg", alt: "Colour swatches and design tools" },
  { name: "Data & AI", icon: BrainCircuit, image: "/images/data.jpg", alt: "Data dashboards on screen" },
  { name: "Business & Marketing", icon: Megaphone, image: "/images/marketing.jpg", alt: "A marketing workshop in progress" },
  { name: "Engineering", icon: Code2, image: "/images/frontend.jpg", alt: "Code on a laptop screen" },
  { name: "Health & Society", icon: HeartPulse, image: "/images/health.jpg", alt: "A health professional using a phone" },
  { name: "Science & Climate", icon: Leaf, image: "/images/climate.jpg", alt: "Climate and sustainability learning" },
];

function Stars({ value = 5, className = "" }: { value?: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`} aria-label={`${value} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className="size-3.5 fill-amber text-amber" strokeWidth={0} />
      ))}
    </span>
  );
}

function HeroVisual() {
  return (
    <div className="relative mx-auto h-[430px] w-full max-w-[560px] sm:h-[520px] lg:h-[560px]">
      {/* Backdrop shapes */}
      <div className="aurora absolute right-[3%] top-[6%] h-[86%] w-[80%] rotate-[4deg] rounded-[56px] shadow-[0_18px_44px_-34px_rgba(255,122,89,0.35)]" />
      <div className="absolute bottom-[4%] left-[2%] size-28 rounded-full bg-[#D7F36B] opacity-90 blur-[1px] sm:size-36" />
      <div className="absolute left-[10%] top-[2%] size-12 rounded-[18px] bg-amber shadow-[0_10px_20px_-12px_rgba(255,201,74,0.5)] sm:size-16" />
      <div className="absolute right-[0%] top-[40%] hidden size-20 rounded-full border-[10px] border-white/80 sm:block" />

      {/* Main portrait */}
      <div className="absolute right-[6%] top-[7%] h-[86%] w-[72%] overflow-hidden rounded-[48px] border-[6px] border-white bg-white shadow-[0_18px_40px_-30px_rgba(35,26,90,0.35)] sm:rounded-[60px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hero.jpg"
          alt="A learner smiling at the camera"
          className="h-full w-full object-cover object-[50%_28%]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/25 via-transparent to-transparent" />
      </div>

      {/* Floating card: live class */}
      <div className="glass animate-float absolute left-0 top-[7%] z-10 flex w-[232px] items-center gap-3 rounded-[22px] border border-white/80 p-3 shadow-float sm:left-[0%] sm:w-[252px]">
        <span className="relative inline-flex size-10 shrink-0 items-center justify-center rounded-2xl bg-[#E7F6EF] text-[#087A5B]">
          <Video className="size-5" />
          <span className="absolute -right-0.5 -top-0.5 flex size-3">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex size-3 rounded-full border-2 border-white bg-emerald-500" />
          </span>
        </span>
        <div className="min-w-0">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#087A5B]">
            Live class · Google Meet
          </p>
          <p className="mt-0.5 truncate text-sm font-extrabold text-ink">Prototype critique</p>
          <p className="truncate text-[11px] font-semibold text-muted">Today · 5:00 PM UTC</p>
        </div>
      </div>

      {/* Floating card: certificate */}
      <div className="glass animate-float-slow absolute right-0 top-[43%] z-10 hidden w-[238px] rounded-[22px] border border-white/80 p-3.5 shadow-float sm:block">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex size-9 items-center justify-center rounded-xl bg-[#FFF3D6] text-[#A46A00]">
            <Award className="size-5" />
          </span>
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">Certificate unlocked</p>
            <p className="text-sm font-extrabold text-ink">Product Design</p>
          </div>
          <BadgeCheck className="ml-auto size-5 shrink-0 text-primary" />
        </div>
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-canvas px-2.5 py-2">
          <span className="inline-flex size-5 items-center justify-center rounded-md bg-white text-[9px] font-extrabold text-ink">
            YL
          </span>
          <span className="text-[11px] font-bold text-ink-soft">Offered by Yoka-Learn</span>
        </div>
      </div>

      {/* Floating card: progress */}
      <div className="glass animate-float absolute bottom-[3%] left-[1%] z-10 w-[226px] rounded-[24px] border border-white/80 p-4 shadow-float sm:left-[3%] sm:w-[250px]">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-primary">Continue learning</p>
            <p className="mt-0.5 text-sm font-extrabold text-ink">Design Sprint · Wk 3</p>
          </div>
          <span className="font-display text-lg font-extrabold text-primary">68%</span>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#ECE9F7]">
          <div className="h-full w-[68%] rounded-full bg-gradient-to-r from-primary to-[#9B7BFF]" />
        </div>
        <div className="mt-3 flex items-center justify-between">
          <div className="flex -space-x-2">
            {["/images/amara.jpg", "/images/liam.jpg", "/images/sofia.jpg"].map((src) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={src}
                src={src}
                alt=""
                className="size-6 rounded-full border-2 border-white object-cover"
              />
            ))}
          </div>
          <span className="text-[11px] font-bold text-muted">+12 learning now</span>
        </div>
      </div>

      {/* Small sparkle */}
      <Sparkles className="absolute right-[2%] top-[2%] size-8 text-primary sm:size-10" />
    </div>
  );
}

export default function HomePage() {
  const { state } = useDemo();
  const published = state.courses.filter((c) => c.status === "published");
  const programs = state.programs.filter((p) => p.status === "published").slice(0, 3);
  const instMap = new Map(state.institutions.map((i) => [i.id, i]));
  const totalCourses = published.length;
  const totalInstitutions = state.institutions.length;
  const liveCourse = published.find((c) => c.mode === "hybrid" || c.mode === "live-cohort") ?? published[0];
  const calendarEvents: CalendarEvent[] = state.liveSessions
    .map((session) => {
      const course = state.courses.find((c) => c.id === session.courseId);
      return {
        id: session.id,
        title: session.title,
        startsAt: session.startsAt,
        durationMin: session.durationMin,
        provider: session.provider,
        host: session.host,
        courseTitle: course?.title,
        courseSlug: course?.slug,
        joinUrl: session.joinUrl,
        color: course?.accent,
      };
    })
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));

  return (
    <div className="min-h-screen bg-white">
      <SiteHeader />

      <main className="pb-0">
        {/* ============================== HERO ============================== */}
        <section className="px-5 pt-4 sm:px-8">
          <div className="hero-gradient relative mx-auto max-w-[1320px] overflow-hidden rounded-[40px] p-2.5 sm:p-4">
            <div className="relative overflow-hidden rounded-[32px] bg-white px-5 pb-8 pt-9 sm:px-8 sm:pt-12 lg:px-14 lg:pb-10 lg:pt-14">
              {/* Visible animated circular accents */}
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="blob-drift absolute -left-24 -top-24 size-72 rounded-full bg-[#ECE8FF]/80" />
                <div className="spin-slow absolute -right-24 -top-20 size-[320px] rounded-full border-dashed border-[34px] border-[#FFE4D6]/70" />
                <div className="dot-grid pointer-events-none absolute inset-0 opacity-20" />
              </div>
              <div className="relative z-10 grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-6">
                <div className="relative z-10">
                  <div className="inline-flex items-center gap-2 rounded-full border border-line bg-white/80 px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-ink-soft shadow-sm">
                    <span className="inline-flex size-2 rounded-full bg-mint" />
                    {compact(48000)}+ learners · {totalInstitutions} partner institutions
                  </div>

                  <h1 className="font-display mt-6 text-balance text-[42px] font-extrabold leading-[0.98] text-ink sm:text-[58px] lg:text-[66px] xl:text-[72px]">
                    Learn without limits.
                    <br />
                    Earn what&apos;s{" "}
                    <span className="relative inline-block whitespace-nowrap">
                      <span className="display-italic text-[1.12em] font-normal leading-[0.9] text-primary">
                        <span className="dotted-underline">next.</span>
                      </span>
                      <Sparkles className="absolute -right-7 -top-4 hidden size-8 text-coral sm:block" />
                    </span>
                  </h1>

                  <p className="mt-6 max-w-[500px] text-[16px] leading-relaxed text-ink-soft sm:text-[17px]">
                    Courses, live classes and verified certificates from the world&apos;s most
                    practical institutions — all in one beautifully simple place.
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <Link
                      href="/courses"
                      className="group inline-flex items-center gap-3 rounded-full bg-primary px-6 py-4 text-sm font-bold text-white shadow-[0_10px_24px_-16px_rgba(91,75,255,0.55)] transition hover:bg-primary-deep"
                    >
                      Explore courses
                      <span className="inline-flex size-7 items-center justify-center rounded-full bg-white/20 transition group-hover:translate-x-0.5">
                        <ArrowRight className="size-4" />
                      </span>
                    </Link>
                    <Link
                      href="#how-it-works"
                      className="group inline-flex items-center gap-3 rounded-full border border-line bg-white py-2 pl-2 pr-5 text-sm font-bold text-ink transition hover:border-line-strong hover:bg-canvas"
                    >
                      <span className="inline-flex size-11 items-center justify-center rounded-full bg-ink text-white transition group-hover:bg-primary">
                        <Play className="ml-0.5 size-4 fill-current" />
                      </span>
                      See how it works
                    </Link>
                  </div>

                  <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-3">
                    <div className="flex -space-x-2.5">
                      {[
                        "/images/people/portrait-1.jpg",
                        "/images/people/portrait-2.jpg",
                        "/images/people/portrait-5.jpg",
                        "/images/people/portrait-6.jpg",
                      ].map((src) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          key={src}
                          src={src}
                          alt=""
                          className="size-9 rounded-full border-[2.5px] border-white object-cover"
                        />
                      ))}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <Stars />
                        <span className="text-sm font-extrabold text-ink">4.9</span>
                      </div>
                      <p className="mt-0.5 text-xs font-semibold text-muted">
                        Loved by {compact(12400)} learners worldwide
                      </p>
                    </div>
                  </div>
                </div>

                <HeroVisual />
              </div>

              {/* Stats row */}
              <div className="relative z-10 mt-12 grid grid-cols-2 gap-x-4 gap-y-6 border-t border-line pt-8 sm:grid-cols-4">
                {[
                  { value: `${totalCourses * 12}+`, label: "Expert-led courses & sessions" },
                  { value: `${totalInstitutions}+`, label: "Partner institutions" },
                  { value: "96%", label: "Would recommend Planode" },
                  { value: "USD", label: "One global, simple pricing" },
                ].map((stat) => (
                  <div key={stat.label} className="text-center sm:text-left">
                    <div className="font-display text-3xl font-extrabold text-ink sm:text-[34px]">{stat.value}</div>
                    <p className="mt-1 text-xs font-semibold leading-relaxed text-muted">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ============================== PARTNER LOGOS MARQUEE ============================== */}
        <PartnerLogosMarquee institutions={state.institutions} />

        {/* ============================== CATEGORIES ============================== */}
        <section className="mx-auto max-w-[1320px] px-5 pt-20 sm:px-8 lg:pt-24">
          <Reveal>
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">Explore by category</p>
                <h2 className="font-display mt-3 text-balance text-3xl font-extrabold leading-[1.04] text-ink sm:text-4xl lg:text-[46px]">
                  Whatever you want to master, start{" "}
                  <span className="display-italic text-[1.12em] font-normal text-primary">here.</span>
                </h2>
              </div>
              <Link
                href="/courses"
                className="group inline-flex w-fit items-center gap-2 rounded-full border border-line-strong bg-white px-5 py-3 text-sm font-bold text-ink transition hover:border-ink"
              >
                Browse all courses
                <ArrowUpRight className="size-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORY_ICONS.map(({ name, icon: Icon, image, alt }, index) => {
              const meta = CATEGORY_META[name];
              const count = published.filter((c) => c.category === name).length;
              return (
                <Reveal key={name} delay={index * 70} className="h-full">
                  <Link
                    href={`/courses?category=${encodeURIComponent(name)}`}
                    className="card-lift group relative flex h-full flex-col overflow-hidden rounded-[28px] border border-line bg-white p-4 shadow-card sm:p-5"
                  >
                    <div className="media-anim relative aspect-[16/9] overflow-hidden rounded-[22px] bg-canvas">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={image} alt={alt} loading="lazy" className="h-full w-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-transparent" />
                      <span
                        className="absolute bottom-3 left-3 inline-flex size-11 items-center justify-center rounded-2xl bg-white/95 shadow-sm"
                        style={{ color: meta.color }}
                      >
                        <Icon className="size-5" />
                      </span>
                      <span className="absolute right-3 top-3 inline-flex size-9 items-center justify-center rounded-full bg-white/95 text-ink shadow-sm transition duration-300 group-hover:bg-ink group-hover:text-white">
                        <ArrowUpRight className="size-4 transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </span>
                    </div>
                    <div className="px-2 pb-1 pt-5">
                      <h3 className="font-display text-xl font-extrabold text-ink">{name}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted">{meta.blurb}</p>
                      <p className="mt-4 text-xs font-extrabold uppercase tracking-[0.1em]" style={{ color: meta.color }}>
                        {count} {count === 1 ? "course" : "courses"} + live sessions
                      </p>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* ============================== SIGNATURE SCROLL STACK ============================== */}
        <ScrollStack />

        {/* ============================== INTERACTIVE CALENDAR ============================== */}
        <section id="live-calendar" className="relative overflow-hidden bg-white py-20 lg:py-24">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="blob-drift absolute -left-24 top-10 size-[320px] rounded-full bg-[#ECE8FF]/70" />
            <div className="spin-slow absolute -right-24 top-16 size-[340px] rounded-full border-dashed border-[36px] border-[#FFE4D6]/70" />
          </div>
          <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8">
            <Reveal>
              <div className="mb-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <div className="max-w-2xl">
                  <p className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-primary shadow-sm">
                    <CalendarDays className="size-3.5" /> Plan your week · live and interactive
                  </p>
                  <h2 className="font-display mt-4 text-balance text-3xl font-extrabold leading-[1.04] text-ink sm:text-4xl lg:text-[46px]">
                    A calendar that keeps you{" "}
                    <span className="display-italic text-[1.12em] font-normal text-primary">moving.</span>
                  </h2>
                </div>

                <div className="flex flex-col gap-4 md:items-end">
                  <div className="flex flex-wrap items-center gap-3 md:justify-end">
                    <div className="flex -space-x-2.5">
                      {["/images/people/portrait-1.jpg", "/images/people/portrait-2.jpg", "/images/people/portrait-5.jpg"].map(
                        (src) => (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            key={src}
                            src={src}
                            alt=""
                            loading="lazy"
                            className="size-9 rounded-full border-2 border-white object-cover shadow-sm"
                          />
                        ),
                      )}
                    </div>
                    <div className="media-anim h-11 w-16 overflow-hidden rounded-xl border-[3px] border-white bg-canvas shadow-card">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/people/group-3.jpg"
                        alt="Learners joining a live class together"
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <p className="max-w-[270px] text-xs font-semibold leading-relaxed text-ink-soft md:text-right">
                      <span className="font-extrabold text-ink">Tap any day</span> to see what&apos;s on. Join a
                      live class in one click or add it to your own calendar.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 md:justify-end">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-[11px] font-bold text-ink-soft shadow-sm">
                      <Video className="size-3.5 text-[#087A5B]" /> Google Meet ready
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-[11px] font-bold text-ink-soft shadow-sm">
                      <CalendarDays className="size-3.5 text-primary" /> 1-click .ics sync
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-[11px] font-bold text-ink-soft shadow-sm">
                      <UsersRound className="size-3.5 text-coral" /> Study sessions with peers
                    </span>
                  </div>
                </div>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <LiveCalendar events={calendarEvents} eyebrow="Live classes · UTC" />
            </Reveal>
          </div>
        </section>

        {/* ============================== LIVE + COMMUNITY BENTO ============================== */}
        <section id="how-it-works" className="mx-auto max-w-[1320px] px-5 pt-20 sm:px-8 lg:pt-28">
          <Reveal>
            <div className="mb-10 max-w-2xl">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">More than videos</p>
              <h2 className="font-display mt-3 text-balance text-3xl font-extrabold leading-[1.04] text-ink sm:text-4xl lg:text-[46px]">
                Live classes that feel close. A community in your{" "}
                <span className="display-italic text-[1.12em] font-normal text-primary">corner.</span>
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.45fr_0.8fr]">
            {/* Live class feature */}
            <Reveal className="h-full">
              <div className="relative flex h-full flex-col overflow-hidden rounded-[36px] border border-line bg-white p-6 shadow-card sm:p-9 lg:p-11">
                <div className="dot-grid pointer-events-none absolute inset-0 opacity-[0.12]" />
                <div className="blob-drift pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-primary-soft" />
                <div className="spin-slow pointer-events-none absolute -bottom-24 -left-16 size-64 rounded-full border-dashed border-[28px] border-[#FFE1D2]" />
                <div className="pointer-events-none absolute left-[36%] top-8 size-12 rounded-full bg-[#DDF6EA]" />

                <div className="relative grid grid-cols-1 flex-1 items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
                  <div>
                    <Pill tone="primary" className="bg-primary-soft">
                      <Video className="size-3.5" /> Hybrid &amp; live cohorts
                    </Pill>
                    <h3 className="font-display mt-5 text-balance text-3xl font-extrabold leading-[1.04] text-ink sm:text-4xl">
                      Learn live with mentors who know your{" "}
                      <span className="display-italic text-[1.12em] font-normal text-primary">name.</span>
                    </h3>
                    <p className="mt-4 text-sm leading-relaxed text-ink-soft sm:text-base">
                      Join scheduled classes and labs straight from your calendar. Bring your work,
                      ask real questions and leave with feedback you can use.
                    </p>
                    <ul className="mt-6 space-y-3 text-sm font-semibold text-ink-soft">
                      {[
                        "One-click Google Meet classes & calendar sync",
                        "Mentor feedback and peer critique studios",
                        "Recordings and notes in your course library",
                      ].map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-deep">
                            <Check className="size-3 stroke-[3]" />
                          </span>
                          {item}
                        </li>
                      ))}
                    </ul>
                    {liveCourse && (
                      <Link
                        href={`/courses/${liveCourse.slug}`}
                        className="group mt-8 inline-flex items-center gap-3 rounded-full bg-ink px-5 py-3.5 text-sm font-bold text-white transition hover:bg-primary"
                      >
                        Explore live courses
                        <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                      </Link>
                    )}
                  </div>

                  {/* Mock class card */}
                  <div className="relative mx-auto w-full max-w-[430px]">
                    <div className="absolute -inset-3 rotate-2 rounded-[30px] bg-[#F1ECFF]" />
                    <div className="relative rounded-[28px] border border-line bg-white p-4 text-ink shadow-card sm:p-5">
                      <div className="relative overflow-hidden rounded-[20px] p-4 text-white sm:p-5">
                        <div className="aurora absolute inset-0" />
                        <div className="dot-grid-light absolute inset-0 opacity-30" />
                        <div className="relative flex items-center justify-between">
                          <span className="rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-ink">
                            Live class
                          </span>
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/25 px-2.5 py-1 text-[10px] font-bold backdrop-blur">
                            <span className="size-1.5 rounded-full bg-emerald-300" /> Google Meet
                          </span>
                        </div>
                        <p className="relative mt-8 text-[10px] font-extrabold uppercase tracking-[0.14em] text-white/75">
                          Product Design Sprint
                        </p>
                        <h4 className="font-display relative mt-1 text-balance text-[22px] font-extrabold leading-tight">
                          Live critique: wireframes to prototype
                        </h4>
                        <div className="relative mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold text-white/85">
                          <span className="inline-flex items-center gap-1.5">
                            <CalendarDays className="size-3.5" /> Jan 6, 2027
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="size-3.5" /> 5:00 PM UTC · 60 min
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2.5 px-1">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <Avatar src="/images/daniel.jpg" name="Daniel Mensah" size={36} />
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-extrabold leading-tight">Daniel Mensah</p>
                            <p className="truncate text-[10px] font-semibold text-muted">Yoka-Learn · Lead mentor</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-ink px-3.5 py-2.5 text-[11px] font-bold text-white"
                        >
                          Join class <ArrowUpRight className="size-3.5" />
                        </button>
                      </div>

                      <div className="mt-4 grid grid-cols-7 gap-1.5 rounded-2xl bg-canvas p-2 text-center">
                        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                          <div key={`${d}-${i}`} className="rounded-xl py-1.5">
                            <p className="text-[10px] font-bold text-muted">{d}</p>
                            <p
                              className={`mx-auto mt-1 inline-flex size-7 items-center justify-center rounded-full text-xs font-extrabold ${
                                i === 2 ? "bg-primary text-white" : "text-ink"
                              }`}
                            >
                              {i + 4}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>

            {/* Right column cards */}
            <div className="grid min-w-0 grid-cols-1 gap-5">
              <Reveal delay={100} className="h-full">
                <div className="relative flex h-full flex-col overflow-hidden rounded-[32px] border border-line bg-white p-6 shadow-card sm:p-7">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-[#FFE9DA] text-[#B23A17]">
                      <UsersRound className="size-5" />
                    </span>
                    <Pill tone="coral" className="bg-[#FFF3EC]">
                      84k members
                    </Pill>
                  </div>
                  <h3 className="font-display mt-5 text-2xl font-extrabold leading-tight text-ink">
                    You never have to learn alone.
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                    Ask questions, swap feedback and celebrate wins in course groups and study
                    communities.
                  </p>
                  <div className="mt-5 space-y-2.5">
                    <div className="flex items-center gap-2.5 rounded-2xl bg-canvas p-2.5">
                      <Avatar src="/images/sofia.jpg" name="Sofia" size={30} />
                      <p className="min-w-0 flex-1 truncate text-xs font-bold text-ink">
                        Sharing my prototype for feedback…
                      </p>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-muted">
                        <Heart className="size-3.5 fill-coral text-coral" /> 24
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5 rounded-2xl bg-canvas/70 p-2.5">
                      <Avatar src="/images/daniel.jpg" name="Daniel" size={30} />
                      <p className="min-w-0 flex-1 truncate text-xs font-bold text-ink">
                        Try adding one sentence of reasoning…
                      </p>
                      <MessageSquare className="size-3.5 text-muted" />
                    </div>
                  </div>
                  <Link
                    href="/community"
                    className="group relative mt-5 inline-flex items-center gap-2 text-sm font-extrabold text-ink"
                  >
                    Visit the community
                    <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </Reveal>

              <Reveal delay={180} className="h-full">
                <div className="relative flex h-full flex-col overflow-hidden rounded-[32px] border border-line bg-white p-6 shadow-card sm:p-7">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-primary-soft text-primary-deep">
                      <Award className="size-5" />
                    </span>
                    <Pill tone="primary" className="bg-primary-soft">
                      Verified
                    </Pill>
                  </div>
                  <h3 className="font-display mt-5 text-2xl font-extrabold leading-tight text-ink">
                    Certificates worth sharing.
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                    Every certificate has a unique code and a public verification page employers can
                    trust.
                  </p>
                  <div className="mt-5 flex items-center gap-3 rounded-2xl border border-line bg-canvas/60 p-3">
                    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF3D6] text-[#A46A00]">
                      <GraduationCap className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[11px] font-extrabold uppercase tracking-[0.1em] text-muted">
                        Credential ID
                      </p>
                      <p className="truncate font-display text-sm font-extrabold text-ink">PLAN-2026-8F3K2A</p>
                    </div>
                    <CheckCircle2 className="ml-auto size-5 shrink-0 text-mint" />
                  </div>
                  <Link
                    href="/certificates/PLAN-2026-8F3K2A"
                    className="group relative mt-5 inline-flex items-center gap-2 text-sm font-extrabold text-primary-deep"
                  >
                    See a verified certificate
                    <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ============================== PROGRAMS ============================== */}
        <section className="mx-auto max-w-[1320px] px-5 pt-20 sm:px-8 lg:pt-28">
          <Reveal>
            <div className="relative overflow-hidden rounded-[40px] border border-line bg-white px-5 py-10 sm:px-9 sm:py-12 lg:px-12 lg:py-14">
              <div className="relative flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
                <div className="max-w-2xl">
                  <Pill tone="amber" className="bg-[#FFF7E4]">
                    <Layers className="size-3.5" /> Professional certificates
                  </Pill>
                  <h2 className="font-display mt-4 text-balance text-3xl font-extrabold leading-[1.04] text-ink sm:text-4xl lg:text-[46px]">
                    Stack skills into a credential that opens{" "}
                    <span className="display-italic text-[1.12em] font-normal text-primary">doors.</span>
                  </h2>
                  <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-soft">
                    Bundle connected courses into one focused path. Save on the bundle, follow a
                    guided sequence and graduate with a professional certificate from your institution.
                  </p>
                </div>
                <Link
                  href="/programs"
                  className="group inline-flex w-fit items-center gap-2 rounded-full border border-line bg-white px-5 py-3 text-sm font-bold text-ink transition hover:border-ink"
                >
                  View all programs
                  <ArrowUpRight className="size-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>

              <div className="relative mt-10 grid grid-cols-1 gap-5 lg:grid-cols-3">
                {programs.map((program, index) => {
                  const inst = instMap.get(program.institutionId);
                  return (
                    <Reveal key={program.id} delay={index * 90} className="h-full">
                      <ProgramCard
                        program={program}
                        meta={{
                          institutionName: inst?.name ?? "Planode partner",
                          courseCount: coursesForProgram(state, program).length,
                        }}
                      />
                    </Reveal>
                  );
                })}
              </div>

              <div className="relative mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-ink-soft">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="size-4 text-mint" /> Save up to 15% vs. buying separately
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="size-4 text-mint" /> One professional certificate
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="size-4 text-mint" /> Included with All Access
                </span>
              </div>
            </div>
          </Reveal>
        </section>

        {/* ============================== PRICING ============================== */}
        <div className="pt-20 lg:pt-28">
          <Reveal>
            <PricingSection />
          </Reveal>
        </div>

        {/* ============================== REVIEWS MARQUEE ============================== */}
        <ReviewsMarquee />

        {/* ============================== FAQ ============================== */}
        <FaqSection defaultCategory="getting-started" />

        {/* ============================== FINAL CTA ============================== */}
        <section className="mx-auto max-w-[1320px] px-5 pt-20 sm:px-8 lg:pt-28">
          <Reveal>
            <div className="relative overflow-hidden rounded-[40px] border border-line bg-white p-6 shadow-card sm:p-10 lg:p-14">
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="blob-drift absolute -left-20 -top-24 size-72 rounded-full bg-[#ECE8FF]/80" />
                <div className="spin-slow absolute -right-10 top-10 size-40 rounded-full border-dashed border-[24px] border-[#DDF6EA]/70" />
                <div className="dot-grid pointer-events-none absolute inset-0 opacity-[0.08]" />
              </div>

              <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
                <div className="min-w-0">
                  <Pill tone="primary" className="bg-primary-soft">
                    <Sparkles className="size-3.5" /> Your next chapter
                  </Pill>
                  <h2 className="font-display mt-5 text-balance text-4xl font-extrabold leading-[1.02] text-ink sm:text-5xl lg:text-[54px]">
                    Your next chapter starts with{" "}
                    <span className="display-italic text-[1.12em] font-normal text-primary">one course.</span>
                  </h2>
                  <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-soft">
                    Join thousands of learners building practical skills with institutions that care
                    about what happens next.
                  </p>
                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <Link
                      href="/courses"
                      className="group inline-flex items-center gap-2.5 rounded-full bg-ink px-6 py-4 text-sm font-bold text-white transition hover:bg-primary"
                    >
                      Explore courses
                      <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                    </Link>
                    <Link
                      href="/pricing"
                      className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-white px-6 py-4 text-sm font-bold text-ink transition hover:border-ink"
                    >
                      Compare plans
                    </Link>
                  </div>
                  <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <Star className="size-3.5 fill-amber text-amber" strokeWidth={0} /> 4.9 from 12,400+ reviews
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <BadgeCheck className="size-3.5 text-mint" /> Verified certificates included
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Globe2 className="size-3.5 text-primary" /> Learn from anywhere
                    </span>
                  </div>
                </div>

                {/* Real people collage */}
                <div className="relative mx-auto h-[330px] w-full max-w-[470px] sm:h-[370px]">
                  <div className="absolute right-2 top-0 size-48 rounded-full bg-[#FFE9DA]" />
                  <div className="absolute bottom-2 left-2 size-40 rounded-full bg-[#ECE8FF]" />

                  <div className="media-anim absolute right-0 top-2 h-[84%] w-[74%] rotate-[2deg] overflow-hidden rounded-[36px] border-[6px] border-white bg-canvas shadow-soft">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/people/group-5.jpg"
                      alt="Planode learners collaborating around a table"
                      className="h-full w-full object-cover object-[50%_42%]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-transparent" />
                  </div>

                  <div className="media-anim absolute bottom-0 left-0 aspect-[4/5] w-[40%] -rotate-[5deg] overflow-hidden rounded-[28px] border-[6px] border-white bg-canvas shadow-soft">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/people/portrait-2.jpg"
                      alt="A Planode learner smiling"
                      className="h-full w-full object-cover object-[50%_20%]"
                    />
                  </div>

                  <div className="glass animate-float absolute left-[6%] top-[8%] z-20 flex items-center gap-2.5 rounded-2xl border border-white/80 px-3 py-2.5 shadow-float">
                    <span className="inline-flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary-deep">
                      <CalendarDays className="size-4" />
                    </span>
                    <span>
                      <span className="block text-[9px] font-extrabold uppercase tracking-[0.12em] text-muted">
                        Next live class
                      </span>
                      <span className="block text-xs font-extrabold text-ink">Jan 6 · Google Meet</span>
                    </span>
                  </div>

                  <div className="glass animate-float-slow absolute bottom-[16%] right-0 z-20 flex items-center gap-2.5 rounded-2xl border border-white/80 px-3 py-2.5 shadow-float">
                    <span className="inline-flex size-9 items-center justify-center rounded-xl bg-[#FFF3D6] text-[#A46A00]">
                      <GraduationCap className="size-4" />
                    </span>
                    <span>
                      <span className="block text-[9px] font-extrabold uppercase tracking-[0.12em] text-muted">
                        Certificate unlocked
                      </span>
                      <span className="block text-xs font-extrabold text-ink">Product Design</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
