"use client";

import Link from "next/link";
import { ArrowUpRight, Clock, Users } from "lucide-react";
import type { Course, Program } from "@/lib/types";
import { CATEGORY_META } from "@/lib/seed";
import { useDemo } from "@/lib/store";
import { cn, compact, formatDuration, getInstitution, money } from "@/lib/utils";
import { Pill, Rating } from "@/components/ui";

export function modeLabel(mode: Course["mode"]) {
  if (mode === "live-cohort") return "Live cohort";
  if (mode === "hybrid") return "Hybrid";
  return "Self-paced";
}

export function CourseCard({ course, className }: { course: Course; className?: string }) {
  const { state } = useDemo();
  const meta = CATEGORY_META[course.category] ?? { color: "#5B4BFF", soft: "#ECE9FF" };
  const institution = getInstitution(state, course.institutionId);
  const minutes = course.modules.reduce(
    (sum, m) => sum + m.lessons.reduce((s, l) => s + l.durationMin, 0),
    0,
  );

  return (
    <article
      className={cn(
        "card-lift group flex h-full flex-col rounded-[28px] border border-line bg-white p-3 shadow-card",
        className,
      )}
    >
      <Link
        href={`/courses/${course.slug}`}
        className="media-anim relative block aspect-[16/10] overflow-hidden rounded-[20px] bg-canvas"
        aria-label={course.title}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={course.cover}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-transparent" />
        <span
          className="absolute left-3 top-3 rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.08em] shadow-sm"
          style={{ background: meta.soft, color: meta.color }}
        >
          {course.category}
        </span>
        <span className="glass absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold text-ink">
          <span
            className="size-1.5 rounded-full"
            style={{ background: course.mode === "self-paced" ? "#17B897" : "#FF7A59" }}
          />
          {modeLabel(course.mode)}
        </span>
        {course.level && (
          <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-ink">
            {course.level}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col px-2 pb-1 pt-4">
        <div className="mb-3 flex items-center gap-2">
          <span
            className="inline-flex size-6 items-center justify-center rounded-lg text-[9px] font-extrabold"
            style={{ background: institution?.soft ?? meta.soft, color: institution?.accent ?? meta.color }}
          >
            {institution?.initials ?? "PL"}
          </span>
          <span className="truncate text-xs font-semibold text-ink-soft">
            {institution?.name ?? "Planode partner"}
          </span>
          <span className="ml-auto">
            <Rating value={course.rating} compact />
          </span>
        </div>

        <h3 className="font-display text-[19px] font-extrabold leading-snug text-ink">
          <Link href={`/courses/${course.slug}`} className="transition hover:text-primary-deep">
            {course.title}
          </Link>
        </h3>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-semibold text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-3.5" />
            {course.durationWeeks} weeks · {formatDuration(minutes)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="size-3.5" />
            {compact(course.students)} learners
          </span>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-line pt-4">
          <div>
            <div className="font-display text-2xl font-extrabold leading-none text-ink">
              {money(course.price)}
            </div>
            <p className="mt-1.5 text-[11px] font-semibold text-muted">
              {course.subscriptionIncluded ? "Or included with All Access" : "One-time enrollment"}
            </p>
          </div>
          <Link
            href={`/courses/${course.slug}`}
            aria-label={`View ${course.title}`}
            className="inline-flex size-10 items-center justify-center rounded-full bg-ink text-white transition group-hover:bg-primary group-hover:text-white"
          >
            <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function ProgramCard({
  program,
  meta,
  className,
}: {
  program: Program;
  meta?: { institutionName: string; courseCount: number };
  className?: string;
}) {
  return (
    <article
      className={cn(
        "card-lift group relative flex h-full flex-col overflow-hidden rounded-[30px] border border-line bg-white p-3 shadow-card",
        className,
      )}
    >
      <Link
        href={`/programs/${program.slug}`}
        className="media-anim relative block aspect-[16/9] overflow-hidden rounded-[22px]"
        aria-label={program.title}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={program.cover}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/65 via-ink/10 to-transparent" />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-ink backdrop-blur sm:text-[11px]">
          Professional Certificate
        </span>
        <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-ink backdrop-blur">
          {program.courseIds.length} {program.courseIds.length === 1 ? "course" : "courses"}
        </span>
        <div className="absolute inset-x-4 bottom-4 text-white">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/75">
            {meta?.institutionName ?? "Planode partner"}
          </p>
          <h3 className="font-display mt-1 text-balance text-[21px] font-extrabold leading-[1.08] sm:text-[22px]">
            {program.title}
          </h3>
        </div>
      </Link>

      <div className="flex flex-1 flex-col px-2 pb-1 pt-5">
        <p className="text-sm leading-relaxed text-ink-soft">{program.subtitle}</p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Pill tone="primary">{program.level}</Pill>
          <Pill tone="neutral">{program.durationWeeks} weeks</Pill>
          <Pill tone="amber">{program.rating > 0 ? `★ ${program.rating.toFixed(1)}` : "New program"}</Pill>
        </div>
        <div className="mt-5 flex items-end justify-between gap-3 border-t border-line pt-4">
          <div>
            <div className="font-display text-2xl font-extrabold leading-none text-ink">
              {money(program.price)}
            </div>
            <p className="mt-1.5 text-[11px] font-semibold text-muted">Bundle price · save vs. buying separately</p>
          </div>
          <Link
            href={`/programs/${program.slug}`}
            aria-label={`View ${program.title}`}
            className="inline-flex size-10 items-center justify-center rounded-full bg-ink text-white transition group-hover:bg-primary"
          >
            <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
