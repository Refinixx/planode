"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock,
  Play,
  Star,
  Video,
} from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { EmptyState, Pill, Progress, Rating } from "@/components/ui";
import { useDemo } from "@/lib/store";
import { CATEGORY_META } from "@/lib/seed";
import {
  cn,
  courseLessons,
  enrollmentProgress,
  formatDate,
  formatTime,
  getCourse,
  getInstitution,
  providerLabel,
} from "@/lib/utils";

type TabKey = "all" | "progress" | "upcoming" | "completed";

export default function MyCoursesPage() {
  const { state, currentUser } = useDemo();
  const [tab, setTab] = useState<TabKey>("all");
  if (!currentUser) return null;

  const rows = state.enrollments
    .filter((e) => e.userId === currentUser.id)
    .flatMap((enrollment) => {
      const course = getCourse(state, enrollment.courseId);
      if (!course) return [];
      return [{ enrollment, course, progress: enrollmentProgress(enrollment, course) }];
    });

  const inProgress = rows.filter((r) => r.progress.percent < 100);
  const completed = rows.filter((r) => r.progress.percent === 100);
  const upcoming = rows.filter((r) => Boolean(r.course.startDate));
  const visible =
    tab === "all"
      ? rows
      : tab === "progress"
        ? inProgress
        : tab === "upcoming"
          ? upcoming
          : completed;

  const enrolledIds = new Set(rows.map((r) => r.course.id));
  const sessions = state.liveSessions
    .filter((s) => enrolledIds.has(s.courseId))
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));

  const TABS: { key: TabKey; label: string; count: number }[] = [
    { key: "all", label: "All", count: rows.length },
    { key: "progress", label: "In progress", count: inProgress.length },
    { key: "upcoming", label: "Upcoming", count: upcoming.length },
    { key: "completed", label: "Completed", count: completed.length },
  ];

  return (
    <AppShell workspace="learn">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Your library</p>
          <h1 className="font-display mt-1.5 text-3xl font-extrabold leading-tight text-ink sm:text-[36px]">
            My courses
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            {rows.length} course{rows.length === 1 ? "" : "s"} in your library. Keep going — you&apos;re building something real.
          </p>
        </div>
        <Link
          href="/courses"
          className="group inline-flex w-fit items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white transition hover:bg-primary"
        >
          Browse courses <ArrowUpRight className="size-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_330px]">
        <div className="min-w-0">
          {/* Tabs */}
          <div className="no-scrollbar mb-5 flex gap-2 overflow-x-auto rounded-full border border-line bg-white p-1.5 shadow-card">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition",
                  tab === t.key ? "bg-ink text-white shadow-sm" : "text-ink-soft hover:bg-canvas hover:text-ink",
                )}
              >
                {t.label}
                <span
                  className={cn(
                    "inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-extrabold",
                    tab === t.key ? "bg-white/15 text-white" : "bg-canvas text-muted",
                  )}
                >
                  {t.count}
                </span>
              </button>
            ))}
          </div>

          {rows.length === 0 ? (
            <EmptyState
              icon={<BookOpen className="size-5" />}
              title="Your library is waiting for its first course"
              text="When you enroll in a course, it will appear here with your progress, next lesson and certificate status."
              action={
                <Link href="/courses" className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white transition hover:bg-primary">
                  Explore courses <ArrowRight className="size-4" />
                </Link>
              }
            />
          ) : visible.length === 0 ? (
            <EmptyState
              icon={<CheckCircle2 className="size-5" />}
              title="Nothing in this view right now"
              text="Try another tab to see the rest of your courses."
              action={
                <button type="button" onClick={() => setTab("all")} className="rounded-full bg-ink px-5 py-3 text-sm font-bold text-white">
                  View all courses
                </button>
              }
            />
          ) : (
            <div className="space-y-4">
              {visible.map(({ enrollment, course, progress }) => {
                const meta = CATEGORY_META[course.category] ?? { color: "#5B4BFF", soft: "#ECE9FF" };
                const institution = getInstitution(state, course.institutionId);
                const nextLesson = courseLessons(course).find(({ lesson }) => !enrollment.completedLessonIds.includes(lesson.id))?.lesson;
                const finished = progress.percent === 100;
                const courseSessions = sessions.filter((s) => s.courseId === course.id);
                return (
                  <article
                    key={enrollment.id}
                    className="card-lift flex flex-col gap-5 rounded-[30px] border border-line bg-white p-4 shadow-card sm:flex-row sm:p-5"
                  >
                    <Link
                      href={`/learn/courses/${course.slug}${nextLesson ? `?lesson=${nextLesson.id}` : ""}`}
                      className="group relative block h-[180px] shrink-0 overflow-hidden rounded-[22px] sm:h-[176px] sm:w-[240px]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={course.cover} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.05]" />
                      <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent" />
                      <span
                        className="absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.1em]"
                        style={{ background: meta.soft, color: meta.color }}
                      >
                        {course.category}
                      </span>
                      <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-extrabold text-ink backdrop-blur">
                        <Video className="size-3" /> {course.mode === "self-paced" ? "Self-paced" : course.mode === "hybrid" ? "Hybrid" : "Live cohort"}
                      </span>
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="flex items-center gap-2 text-[11px] font-bold text-muted">
                            <span className="inline-flex size-5 items-center justify-center rounded-md text-[8px] font-extrabold" style={{ background: institution?.soft, color: institution?.accent }}>
                              {institution?.initials}
                            </span>
                            {institution?.name}
                          </p>
                          <h2 className="font-display mt-1.5 text-balance text-xl font-extrabold leading-snug text-ink">
                            <Link href={`/learn/courses/${course.slug}`} className="transition hover:text-primary-deep">
                              {course.title}
                            </Link>
                          </h2>
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-soft">{course.subtitle}</p>
                        </div>
                        <Rating value={course.rating} compact className="hidden shrink-0 sm:inline-flex" />
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        {finished ? (
                          <Pill tone="success"><CheckCircle2 className="size-3" /> Completed</Pill>
                        ) : (
                          <Pill tone={progress.percent > 0 ? "primary" : "neutral"}>
                            {progress.percent > 0 ? `${progress.percent}% complete` : "Not started"}
                          </Pill>
                        )}
                        <span className="text-[11px] font-semibold text-muted">
                          {progress.completed} of {progress.total} lessons
                        </span>
                        {course.startDate && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted">
                            <CalendarDays className="size-3.5" /> Starts {formatDate(course.startDate, { year: false })}
                          </span>
                        )}
                      </div>

                      <Progress value={progress.percent} className="mt-4" />

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1">
                        <div className="min-w-0">
                          {finished ? (
                            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#087A5B]">
                              <CheckCircle2 className="size-3.5" /> Course complete · certificate earned
                            </p>
                          ) : (
                            <p className="truncate text-xs font-semibold text-muted">
                              Next: <span className="font-extrabold text-ink">{nextLesson?.title ?? "Review lesson"}</span>
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          {finished && enrollment.certificateId && (
                            <Link
                              href="/learn/certificates"
                              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-4 py-2.5 text-xs font-bold text-ink transition hover:border-ink"
                            >
                              Certificate
                            </Link>
                          )}
                          <Link
                            href={`/learn/courses/${course.slug}${nextLesson ? `?lesson=${nextLesson.id}` : ""}`}
                            className="group inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-white transition hover:bg-primary-deep"
                          >
                            {finished ? "Review course" : progress.percent > 0 ? "Continue" : "Start course"}
                            <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Calendar rail */}
        <aside className="space-y-5 xl:sticky xl:top-24">
          <div className="rounded-[28px] border border-line bg-white p-5 shadow-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">Class calendar</p>
                <h3 className="font-display mt-1 text-lg font-extrabold text-ink">
                  {sessions[0]
                    ? new Date(sessions[0].startsAt).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })
                    : "Schedule"}
                </h3>
              </div>
              <Link href="/learn/calendar" className="inline-flex size-8 items-center justify-center rounded-full border border-line text-ink-soft transition hover:bg-ink hover:text-white" aria-label="Open full calendar">
                <ArrowUpRight className="size-3.5" />
              </Link>
            </div>

            <div className="mt-4 grid grid-cols-7 gap-1 text-center">
              {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                <div key={`${d}-${i}`} className="rounded-xl py-2">
                  <p className="text-[10px] font-bold text-muted">{d}</p>
                  <p
                    className={cn(
                      "mx-auto mt-1 inline-flex size-7 items-center justify-center rounded-full text-xs font-extrabold",
                      i === 2 ? "bg-primary text-white" : "text-ink",
                    )}
                  >
                    {i + 4}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 border-t border-line pt-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-extrabold text-ink">Your schedule</p>
                <Link href="/learn/calendar" className="text-[11px] font-extrabold text-primary">See all</Link>
              </div>
              <div className="mt-3 space-y-2">
                {sessions.length === 0 ? (
                  <p className="rounded-2xl bg-canvas px-3.5 py-3 text-[11px] font-semibold leading-relaxed text-muted">
                    No live sessions on your calendar yet.
                  </p>
                ) : (
                  sessions.slice(0, 4).map((s) => {
                    const course = getCourse(state, s.courseId);
                    const d = new Date(s.startsAt);
                    return (
                      <Link key={s.id} href="/learn/calendar" className="flex items-start gap-3 rounded-2xl px-2 py-2.5 transition hover:bg-canvas">
                        <span className="font-display w-8 shrink-0 text-2xl font-extrabold leading-none text-ink">
                          {String(d.getUTCDate()).padStart(2, "0")}
                        </span>
                        <span className="min-w-0 flex-1 border-l border-line pl-3">
                          <span className="block truncate text-xs font-extrabold text-ink">{s.title}</span>
                          <span className="mt-0.5 block truncate text-[10px] font-semibold text-muted">
                            {formatTime(s.startsAt)} · {providerLabel(s.provider)}
                          </span>
                          <span className="mt-0.5 block truncate text-[10px] font-semibold text-muted">{course?.title.split(":")[0]}</span>
                        </span>
                      </Link>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[28px] bg-[#FFE9DA] p-5">
            <div className="pointer-events-none absolute -right-8 -top-10 size-32 rounded-full bg-white/50" />
            <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-white text-[#B23A17] shadow-sm">
              <Clock className="size-5" />
            </span>
            <h3 className="font-display relative mt-4 text-xl font-extrabold leading-tight text-ink">A little every week adds up.</h3>
            <p className="relative mt-2 text-xs leading-relaxed text-ink-soft">
              Learners who block two short sessions a week are far more likely to finish. Try protecting 30 minutes on {sessions[0] ? formatDate(sessions[0].startsAt, { weekday: true, year: false }) : "Wednesday"} and Saturday.
            </p>
            <div className="relative mt-4 flex items-center gap-2 text-[11px] font-extrabold text-ink">
              <Star className="size-3.5 fill-amber text-amber" strokeWidth={0} /> Small steps, big shifts
            </div>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
