"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Check,
  Clock,
  Play,
  Sparkles,
  Star,
  Users,
  Video,
  type LucideIcon,
} from "lucide-react";
import { useDemo } from "@/lib/store";
import {
  cn,
  compact,
  courseMinutes,
  formatDuration,
  getCourse,
  getInstitution,
  money,
} from "@/lib/utils";

type ThemeKey = "coral" | "night" | "mint" | "sky" | "amber";

interface StackCardDef {
  courseId: string;
  index: string;
  theme: ThemeKey;
  kicker: string;
  headline: string;
  italic: string;
  description: string;
  chips: { icon: LucideIcon; label: string; value: string }[];
}

const THEMES: Record<
  ThemeKey,
  {
    card: string;
    orbA: string;
    orbB: string;
    ring: string;
    muted: string;
    accent: string;
    chip: string;
    line: string;
    check: string;
    btn: string;
  }
> = {
  coral: {
    card: "border-[#F1E3D8] bg-[#FFF4EC] text-ink",
    orbA: "bg-[#FFD8C2]",
    orbB: "bg-[#FFEADF]",
    ring: "border-[#FFD2BC]",
    muted: "text-ink-soft",
    accent: "text-[#D9532F]",
    chip: "border-white/80 bg-white/85 text-ink",
    line: "border-[#EEDFD4]",
    check: "bg-[#FFE1D2] text-[#C2410C]",
    btn: "bg-ink text-white hover:bg-[#D9532F]",
  },
  night: {
    card: "border-[#E2DCFF] bg-[#F3F0FF] text-ink",
    orbA: "bg-[#D9D1FF]",
    orbB: "bg-[#EFEAFF]",
    ring: "border-[#D4CBFF]",
    muted: "text-ink-soft",
    accent: "text-primary",
    chip: "border-white/80 bg-white/85 text-ink",
    line: "border-[#E2DCFF]",
    check: "bg-primary-soft text-primary-deep",
    btn: "bg-ink text-white hover:bg-primary",
  },
  mint: {
    card: "border-[#D9EEE4] bg-[#F0FAF5] text-ink",
    orbA: "bg-[#BFEBD6]",
    orbB: "bg-[#E3F8EF]",
    ring: "border-[#B7EAD3]",
    muted: "text-ink-soft",
    accent: "text-[#087A5B]",
    chip: "border-white/80 bg-white/85 text-ink",
    line: "border-[#D9EEE4]",
    check: "bg-[#D7F5E8] text-[#087A5B]",
    btn: "bg-ink text-white hover:bg-[#0E9F6E]",
  },
  sky: {
    card: "border-[#D9E5F5] bg-[#EEF5FF] text-ink",
    orbA: "bg-[#C6DEFF]",
    orbB: "bg-[#E4F0FF]",
    ring: "border-[#BAD7FF]",
    muted: "text-ink-soft",
    accent: "text-[#1D4ED8]",
    chip: "border-white/80 bg-white/85 text-ink",
    line: "border-[#D9E5F5]",
    check: "bg-[#DBEAFE] text-[#1D4ED8]",
    btn: "bg-ink text-white hover:bg-[#2563EB]",
  },
  amber: {
    card: "border-[#EEDFC4] bg-[#FFF8EA] text-ink",
    orbA: "bg-[#FFE3A6]",
    orbB: "bg-[#FFF2D6]",
    ring: "border-[#FFDD9A]",
    muted: "text-ink-soft",
    accent: "text-[#B23A17]",
    chip: "border-white/80 bg-white/85 text-ink",
    line: "border-[#EEDFC4]",
    check: "bg-[#FFEBC8] text-[#B23A17]",
    btn: "bg-ink text-white hover:bg-[#E0532F]",
  },
};

const STACK_CARDS: StackCardDef[] = [
  {
    courseId: "product-design-sprint",
    index: "01",
    theme: "coral",
    kicker: "Yoka-Learn · Hybrid · 6 weeks",
    headline: "Turn messy problems into",
    italic: "tested prototypes.",
    description:
      "Frame the right problem, interview real users and build a clickable prototype in days — not months. Live critique sessions keep your work honest.",
    chips: [
      { icon: Video, label: "Live critique", value: "Google Meet · weekly" },
      { icon: Sparkles, label: "Portfolio ready", value: "2 case studies" },
    ],
  },
  {
    courseId: "ai-for-productivity",
    index: "02",
    theme: "night",
    kicker: "Yoka-Learn · Self-paced · 4 weeks",
    headline: "Work smarter with",
    italic: "AI that behaves.",
    description:
      "Delegate drafts — not decisions. Build a practical AI workflow for research, writing and planning, with fact-checking and guardrails baked in.",
    chips: [
      { icon: Sparkles, label: "Prompt library", value: "Save 5+ hrs a week" },
      { icon: Video, label: "AI workflow clinic", value: "Live on Google Meet" },
    ],
  },
  {
    courseId: "data-analytics-python-sql",
    index: "03",
    theme: "mint",
    kicker: "Helix Institute · Hybrid · 8 weeks",
    headline: "Turn messy data into",
    italic: "decisions people trust.",
    description:
      "Clean real datasets in Python, write SQL you can defend and build a one-page dashboard that turns analysis into a clear recommendation.",
    chips: [
      { icon: Video, label: "Live analytics lab", value: "Weekly with mentors" },
      { icon: BadgeCheck, label: "Dashboard capstone", value: "Portfolio-ready" },
    ],
  },
  {
    courseId: "frontend-engineering-react",
    index: "04",
    theme: "sky",
    kicker: "Helix Institute · Hybrid · 10 weeks",
    headline: "Build interfaces that",
    italic: "feel effortless.",
    description:
      "Go beyond tutorials. Master React and Next.js patterns, accessibility and performance — then ship a production-ready app reviewed by senior engineers.",
    chips: [
      { icon: Video, label: "Code review clinic", value: "Live feedback" },
      { icon: Play, label: "Ship a real app", value: "Production-ready" },
    ],
  },
  {
    courseId: "public-health-leadership",
    index: "05",
    theme: "amber",
    kicker: "Northbridge University · Live cohort · 8 weeks",
    headline: "Lead health programmes that",
    italic: "change communities.",
    description:
      "Apply systems thinking to real public-health challenges, design with communities and turn evidence into policy options decision-makers can act on.",
    chips: [
      { icon: Video, label: "Policy lab", value: "Live with faculty" },
      { icon: Users, label: "Cohort learning", value: "Peers across 20+ countries" },
    ],
  },
];

export function ScrollStack() {
  const { state } = useDemo();
  const [activeIndex, setActiveIndex] = useState(0);
  const wrapperRefs = useRef<(HTMLDivElement | null)[]>([]);

  const cards = STACK_CARDS.flatMap((def) => {
    const course = getCourse(state, def.courseId);
    if (!course) return [];
    return [{ def, course }];
  });

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const HEADER = 72;
      let current = 0;

      wrapperRefs.current.forEach((el, i) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const nextEl = wrapperRefs.current[i + 1];
        const nextTop = nextEl ? nextEl.getBoundingClientRect().top : Number.POSITIVE_INFINITY;

        if (rect.top <= HEADER + 40) current = i;

        // Fade content in quickly as the card rises into view (no blank card face),
        // and fade it out only once the next card has covered almost all of it.
        const enter = Math.min(1, Math.max(0, (vh - rect.top) / (vh * 0.3)));
        const uncovered = nextEl ? Math.max(0, nextTop - HEADER) : vh;
        const leave = Math.min(1, uncovered / (vh * 0.2));
        const opacity = Math.max(0, Math.min(enter, leave));

        const content = el.querySelector<HTMLElement>("[data-stack-content]");
        if (content) {
          content.style.opacity = opacity.toFixed(3);
          content.style.transform = `translate3d(0, ${((1 - enter) * 18).toFixed(1)}px, 0)`;
        }
        el.querySelectorAll<HTMLElement>("[data-stack-chip]").forEach((chip) => {
          chip.style.opacity = opacity.toFixed(3);
          chip.style.transform = `translate3d(0, ${((1 - enter) * 14).toFixed(1)}px, 0)`;
        });
      });

      setActiveIndex((prev) => (prev === current ? prev : current));
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [cards.length]);

  return (
    <section id="signature-courses" className="relative overflow-x-clip bg-white">
      {/* A few visible animated circles and rings on the white backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="blob-drift absolute -left-28 top-[8%] size-[420px] rounded-full bg-[#FFE2D2]/80" />
        <div className="spin-slow absolute -right-28 top-[22%] size-[460px] rounded-full border-dashed border-[44px] border-primary/10" />
        <div className="absolute left-[10%] top-[42%] size-36 rounded-full bg-[#DDF6EA]/80" />
        <div className="spin-slow absolute -right-24 top-[62%] size-[420px] rounded-full border-dashed border-[40px] border-[#D9D2FF]/60" />
        <div className="animate-float-slow absolute left-[16%] top-[84%] size-24 rounded-full bg-[#FFEBC8]/90" />
      </div>
      <div className="relative z-10 mx-auto max-w-[1320px] px-5 pb-10 pt-20 sm:px-8 lg:pb-14 lg:pt-28">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">
              The signature collection
            </p>
            <h2 className="font-display mt-3 text-balance text-3xl font-extrabold leading-[1.02] text-ink sm:text-5xl lg:text-[58px]">
              Five courses. One{" "}
              <span className="display-italic text-[1.12em] font-normal text-primary">unstoppable</span>{" "}
              you.
            </h2>
          </div>
          <div className="max-w-sm md:pb-1.5 md:text-right">
            <p className="text-sm leading-relaxed text-ink-soft">
              Scroll through the courses shaping this year&apos;s most ambitious learners. Each card pins,
              opens up and hands the stage to the next.
            </p>
            <p className="mt-3 inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-muted">
              Keep scrolling <span className="h-px w-8 bg-line-strong" /> cards reveal
            </p>
          </div>
        </div>
      </div>

      <div className="relative">
        {cards.map(({ def, course }, i) => {
          const theme = THEMES[def.theme];
          const isActive = activeIndex === i;
          const institution = getInstitution(state, course.institutionId);
          const minutes = courseMinutes(course);

          return (
            <div
              key={def.courseId}
              ref={(el) => {
                wrapperRefs.current[i] = el;
              }}
              className="sticky top-[72px] flex h-[calc(100svh+20px)] items-start justify-center px-5 pt-2.5 sm:h-[calc(100svh+28px)] sm:px-8 sm:pt-4"
              style={{ zIndex: i + 1 }}
            >
              <article
                className={cn(
                  "stack-card relative mx-auto grid h-[calc(100svh-92px)] w-full max-w-[1320px] grid-rows-[182px_minmax(0,1fr)] overflow-hidden rounded-[30px] border shadow-[0_10px_28px_-20px_rgba(20,20,43,0.22)] sm:h-[calc(100svh-100px)] sm:grid-rows-[220px_minmax(0,1fr)] sm:rounded-[36px] lg:grid-cols-[1.02fr_0.98fr] lg:grid-rows-1",
                  theme.card,
                )}
              >
                {/* A couple of visible circular colour accents at reduced opacity */}
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                  <div className={cn("blob-drift absolute -right-24 -top-28 size-[340px] rounded-full opacity-60", theme.orbA)} />
                  <div className={cn("spin-slow absolute -bottom-32 -left-24 size-[360px] rounded-full border-dashed border-[42px] opacity-50", theme.ring)} />
                  <div className="dot-grid pointer-events-none absolute inset-0 opacity-[0.07]" />
                </div>

                {/* Visual side */}
                <div
                  className={cn(
                    "relative order-first min-h-0 overflow-hidden lg:order-last lg:h-full",
                    isActive ? "pointer-events-auto" : "pointer-events-none",
                  )}
                  onPointerMove={(e) => {
                    if (!isActive) return;
                    const r = e.currentTarget.getBoundingClientRect();
                    const px = (e.clientX - r.left) / r.width - 0.5;
                    const py = (e.clientY - r.top) / r.height - 0.5;
                    e.currentTarget.style.setProperty("--sx", `${(-px * 18).toFixed(2)}px`);
                    e.currentTarget.style.setProperty("--sy", `${(-py * 14).toFixed(2)}px`);
                    e.currentTarget.style.setProperty("--rx", `${(-py * 5).toFixed(2)}deg`);
                    e.currentTarget.style.setProperty("--ry", `${(px * 5).toFixed(2)}deg`);
                  }}
                  onPointerLeave={(e) => {
                    e.currentTarget.style.setProperty("--sx", "0px");
                    e.currentTarget.style.setProperty("--sy", "0px");
                    e.currentTarget.style.setProperty("--rx", "0deg");
                    e.currentTarget.style.setProperty("--ry", "0deg");
                  }}
                >
                  <div
                    className="relative h-full w-full [transform:perspective(1200px)_rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))] transition-transform duration-500 ease-out"
                    style={{ transformStyle: "preserve-3d" }}
                  >
                    <div className="absolute inset-2.5 overflow-hidden rounded-[20px] sm:inset-4 sm:rounded-[24px]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={course.cover}
                        alt={course.title}
                        loading="lazy"
                        draggable={false}
                        className="h-full w-full scale-[1.06] object-cover transition-transform duration-700 ease-out"
                        style={{ transform: "translate3d(var(--sx,0px), var(--sy,0px), 0) scale(1.07)" }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D1A]/80 via-[#0B0D1A]/10 to-transparent" />
                      <div className="absolute inset-x-4 left-4 right-4 top-4 flex items-start justify-between gap-2 sm:left-5 sm:right-5 sm:top-5">
                        <span className="rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-ink shadow-sm">
                          {course.level} · {course.durationWeeks} weeks
                        </span>
                        <span className="rounded-full bg-black/35 px-2.5 py-1.5 text-[10px] font-bold text-white">
                          {formatDuration(minutes)} of learning
                        </span>
                      </div>
                      <div className="absolute inset-x-4 bottom-4 left-4 right-4 flex items-end justify-between gap-3 text-white sm:left-5 sm:right-5 sm:bottom-5">
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/65">Offered by</p>
                          <p className="truncate text-sm font-extrabold sm:text-base">{institution?.name}</p>
                        </div>
                        <span className="shrink-0 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-extrabold text-ink shadow-sm">
                          {course.subscriptionIncluded ? "Included with All Access" : money(course.price)}
                        </span>
                      </div>
                    </div>

                    {/* Floating interactive chips */}
                    <div
                      data-stack-chip
                      className={cn(
                        "absolute left-3 top-14 z-10 flex items-center gap-2.5 rounded-2xl border px-3 py-2.5 shadow-[0_8px_20px_-14px_rgba(15,23,42,0.26)] will-change-[opacity,transform] sm:left-5 sm:top-20 lg:left-0",
                        theme.chip,
                      )}
                    >
                      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#E7F6EF] text-[#087A5B]">
                        {(() => {
                          const Icon = def.chips[0].icon;
                          return <Icon className="size-4" />;
                        })()}
                      </span>
                      <span>
                        <span className="block text-[10px] font-extrabold uppercase tracking-[0.1em] opacity-55">{def.chips[0].label}</span>
                        <span className="block text-xs font-extrabold">{def.chips[0].value}</span>
                      </span>
                    </div>

                    <div
                      data-stack-chip
                      className={cn(
                        "absolute bottom-5 right-3 z-10 hidden items-center gap-2.5 rounded-2xl border px-3 py-2.5 shadow-[0_8px_20px_-14px_rgba(15,23,42,0.26)] will-change-[opacity,transform] sm:flex sm:right-5 lg:bottom-2 lg:right-0",
                        theme.chip,
                      )}
                    >
                      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#FFF3D6] text-[#A16207]">
                        {(() => {
                          const Icon = def.chips[1].icon;
                          return <Icon className="size-4" />;
                        })()}
                      </span>
                      <span>
                        <span className="block text-[10px] font-extrabold uppercase tracking-[0.1em] opacity-55">{def.chips[1].label}</span>
                        <span className="block text-xs font-extrabold">{def.chips[1].value}</span>
                      </span>
                    </div>

                    <span
                      data-stack-chip
                      className="absolute right-5 top-3 z-10 hidden items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11px] font-extrabold text-ink shadow-sm will-change-[opacity,transform] sm:inline-flex lg:right-8 lg:top-0"
                    >
                      <Star className="size-3.5 fill-amber text-amber" strokeWidth={0} /> {course.rating.toFixed(1)}
                    </span>
                  </div>
                </div>

                {/* Content side */}
                <div
                  data-stack-content
                  className="relative z-10 flex min-h-0 flex-col p-4 pt-2 will-change-[opacity,transform] sm:p-8 sm:pt-6 lg:justify-center lg:p-11 xl:p-14"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white/70 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.1em] text-ink-soft sm:gap-2 sm:px-3.5 sm:py-1.5 sm:text-[10px] sm:tracking-[0.12em]">
                      <span className="size-1.5 rounded-full" style={{ background: "currentColor" }} />
                      {def.kicker}
                    </span>
                    <span className="font-display shrink-0 text-xs font-extrabold tabular-nums opacity-45 sm:text-sm">
                      {def.index} <span className="font-semibold">/ 05</span>
                    </span>
                  </div>

                  <div className="flex min-h-0 flex-1 flex-col justify-center py-1.5 sm:py-5 lg:py-6">
                    <h3 className="font-display text-balance text-[26px] font-extrabold leading-[1.02] text-ink sm:text-[40px] lg:text-[46px] xl:text-[54px]">
                      {def.headline}{" "}
                      <span className={cn("display-italic block text-[1.1em] font-normal leading-[0.98]", theme.accent)}>
                        {def.italic}
                      </span>
                    </h3>
                    <p className={cn("mt-2 max-w-[500px] text-xs leading-relaxed sm:mt-4 sm:text-sm lg:text-[15px]", theme.muted)}>
                      {def.description}
                    </p>

                    <ul className="mt-3 space-y-1.5 sm:mt-5 sm:space-y-2.5">
                      {course.outcomes.slice(0, 3).map((outcome) => (
                        <li key={outcome} className="flex items-start gap-2 sm:gap-2.5">
                          <span className={cn("mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full sm:size-5", theme.check)}>
                            <Check className="size-2.5 stroke-[3] sm:size-3" />
                          </span>
                          <span className="text-[11px] font-semibold leading-relaxed text-ink-soft sm:text-[13px]">
                            {outcome}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className={cn("flex flex-wrap items-center gap-x-4 gap-y-2 border-t pt-3 sm:gap-x-6 sm:pt-4", theme.line)}>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold sm:gap-x-4 sm:text-[13px]">
                      <span className="inline-flex items-center gap-1.5">
                        <Star className="size-3.5 fill-amber text-amber" strokeWidth={0} /> {course.rating.toFixed(1)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="size-3.5 opacity-60" /> {compact(course.students)} learners
                      </span>
                      <span className="hidden items-center gap-1.5 sm:inline-flex">
                        <Clock className="size-3.5 opacity-60" /> {course.durationWeeks} weeks
                      </span>
                    </div>
                    <Link
                      href={`/courses/${course.slug}`}
                      className={cn(
                        "group ml-auto inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-[11px] font-bold transition sm:gap-2 sm:px-5 sm:py-3 sm:text-sm",
                        theme.btn,
                      )}
                    >
                      Explore course
                      <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5 sm:size-4" />
                    </Link>
                  </div>
                </div>
              </article>
            </div>
          );
        })}
        {/* Let the final card hold its pinned moment before the stack releases and the page continues. */}
        <div aria-hidden="true" className="h-[42svh]" />
      </div>
    </section>
  );
}
