"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Play,
  Sparkles,
  TrendingUp,
  Trophy,
  UsersRound,
  Video,
} from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { CourseCard } from "@/components/course/CourseCard";
import { Avatar, EmptyState, Pill, Progress } from "@/components/ui";
import { useDemo } from "@/lib/store";
import { CATEGORY_META } from "@/lib/seed";
import {
  activeSubscription,
  courseAssignments,
  courseLessons,
  enrollmentProgress,
  findLesson,
  formatDate,
  formatDateTime,
  formatTime,
  getCourse,
  getEnrollment,
  getInstitution,
  getUser,
  money,
} from "@/lib/utils";

export default function LearnDashboardPage() {
  const { state, currentUser } = useDemo();
  if (!currentUser) return null;

  const myEnrollments = state.enrollments.filter((e) => e.userId === currentUser.id);
  const rows = myEnrollments.flatMap((enrollment) => {
    const course = getCourse(state, enrollment.courseId);
    if (!course) return [];
    return [{ enrollment, course, progress: enrollmentProgress(enrollment, course) }];
  });
  const inProgress = rows.filter((r) => r.progress.percent < 100);
  const completed = rows.filter((r) => r.progress.percent === 100);
  const lessonsDone = rows.reduce((sum, r) => sum + r.progress.completed, 0);
  const enrolledCourseIds = new Set(rows.map((r) => r.course.id));

  const sessions = state.liveSessions
    .filter((s) => enrolledCourseIds.has(s.courseId))
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const nextSessions = sessions.slice(0, 3);

  const pendingAssignments = rows.flatMap(({ course }) =>
    courseAssignments(course).map(({ lesson, assignment, module }) => {
      const submission = state.submissions.find(
        (s) => s.userId === currentUser.id && s.lessonId === lesson.id && s.courseId === course.id,
      );
      return { course, lesson, assignment, module, submission };
    }),
  );
  const sortKey = (a: (typeof pendingAssignments)[number]) =>
    a.submission?.status === "graded" ? "2" : a.submission ? "1" : `0-${a.assignment.dueDate ?? "9999"}`;
  const assignmentRows = [...pendingAssignments]
    .sort((a, b) => sortKey(a).localeCompare(sortKey(b)))
    .slice(0, 4);

  const recommended = state.courses
    .filter((c) => c.status === "published" && !enrolledCourseIds.has(c.id))
    .sort((a, b) => Number(b.featured) - Number(a.featured) || b.rating - a.rating)
    .slice(0, 2);

  const sub = activeSubscription(state, currentUser.id);
  const plan = sub ? state.plans.find((p) => p.id === sub.planId) : null;
  const nextUp = inProgress[0] ?? rows[0] ?? null;

  return (
    <AppShell workspace="learn">
      {/* Greeting */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Your learning space</p>
          <h1 className="font-display mt-1.5 text-3xl font-extrabold leading-tight text-ink sm:text-[36px]">
            Welcome back, {currentUser.name.split(" ")[0]}.
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            {inProgress.length > 0
              ? `You have ${inProgress.length} course${inProgress.length === 1 ? "" : "s"} in progress and ${nextSessions.length} live class${nextSessions.length === 1 ? "" : "es"} coming up.`
              : "A fresh page. Find a course that sparks something and take the first small step."}
          </p>
        </div>
        <Link
          href="/courses"
          className="group inline-flex w-fit items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white transition hover:bg-primary"
        >
          Explore courses
          <ArrowUpRight className="size-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>

      {/* Hero banner */}
      <section className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#5B4BFF] via-[#6B5BFF] to-[#9A7BFF] p-6 text-white shadow-[0_12px_28px_-22px_rgba(91,75,255,0.42)] sm:p-8 lg:p-10">
        <div className="dot-grid-light pointer-events-none absolute inset-0 opacity-30" />
        <div className="pointer-events-none absolute -right-16 -top-24 size-80 rounded-full bg-[#FFB86B]/40 blur-[80px]" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 size-72 rounded-full bg-[#54B8FF]/30 blur-[80px]" />
        <div className="pointer-events-none absolute right-[34%] top-8 size-10 rotate-12 rounded-[14px] bg-amber/90" />
        <Sparkles className="pointer-events-none absolute right-6 top-6 size-8 text-white/60" />

        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] backdrop-blur">
              <Sparkles className="size-3.5" /> Small steps, big shifts
            </span>
            <h2 className="font-display mt-4 text-balance text-3xl font-extrabold leading-[1.05] sm:text-[38px]">
              {nextUp
                ? `Pick up “${nextUp.course.title.split(":")[0]}” where you left off.`
                : "Your next chapter starts with one lesson."}
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-white/75">
              {nextUp
                ? "You're closer than you think. One focused session today keeps the momentum going."
                : "Browse courses from expert institutions, start with a preview lesson and build a path that fits your life."}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {nextUp ? (
                <Link
                  href={`/learn/courses/${nextUp.course.slug}${nextUp.enrollment.lastLessonId ? `?lesson=${nextUp.enrollment.lastLessonId}` : ""}`}
                  className="group inline-flex items-center gap-2.5 rounded-full bg-white px-5 py-3.5 text-sm font-bold text-ink transition hover:bg-ink hover:text-white"
                >
                  <span className="inline-flex size-6 items-center justify-center rounded-full bg-primary text-white">
                    <Play className="ml-0.5 size-3 fill-current" />
                  </span>
                  Continue learning
                  <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                </Link>
              ) : (
                <Link href="/courses" className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3.5 text-sm font-bold text-ink transition hover:bg-ink hover:text-white">
                  Find your first course <ArrowRight className="size-4" />
                </Link>
              )}
              <Link
                href="/learn/calendar"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20"
              >
                <CalendarDays className="size-4" /> View calendar
              </Link>
            </div>
          </div>

          {/* Weekly goal card */}
          <div className="glass w-full max-w-[280px] shrink-0 rounded-[26px] border border-white/70 p-5 text-ink shadow-float">
            <div className="flex items-center gap-4">
              <div className="relative size-[74px] shrink-0">
                <svg viewBox="0 0 80 80" className="size-full -rotate-90">
                  <circle cx="40" cy="40" r="33" fill="none" stroke="#ECE9F7" strokeWidth="8" />
                  <circle
                    cx="40"
                    cy="40"
                    r="33"
                    fill="none"
                    stroke="#5B4BFF"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 33}`}
                    strokeDashoffset={`${2 * Math.PI * 33 * 0.4}`}
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center font-display text-lg font-extrabold text-ink">
                  60%
                </span>
              </div>
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">Weekly goal</p>
                <p className="font-display mt-1 text-xl font-extrabold leading-tight text-ink">3 of 5 lessons</p>
                <p className="mt-1 text-[11px] font-semibold text-muted">Keep the streak alive</p>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-3 rounded-2xl bg-canvas px-3 py-2.5">
              <span className="inline-flex size-8 items-center justify-center rounded-xl bg-[#FFF3D6] text-[#A46A00]">
                <Trophy className="size-4" />
              </span>
              <p className="text-[11px] font-bold leading-snug text-ink-soft">
                {completed.length > 0
                  ? `${completed.length} certificate${completed.length === 1 ? "" : "s"} already earned.`
                  : "Finish your first course to earn a certificate."}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stat cards */}
      <section className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Lessons completed", value: lessonsDone, sub: "Across all your courses", icon: BookOpen, bg: "bg-primary-soft", fg: "text-primary-deep" },
          { label: "Courses in progress", value: inProgress.length, sub: `${completed.length} completed`, icon: TrendingUp, bg: "bg-mint-soft", fg: "text-[#087A5B]" },
          { label: "Live classes ahead", value: nextSessions.length, sub: "Next one on your calendar", icon: Video, bg: "bg-[#FFE9DA]", fg: "text-[#B23A17]" },
          { label: "Certificates earned", value: completed.length, sub: "Shareable & verified", icon: Award, bg: "bg-[#FFF3D6]", fg: "text-[#8A5A00]" },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="rounded-[26px] border border-line bg-white p-5 shadow-card">
              <div className="flex items-start justify-between">
                <span className={`inline-flex size-11 items-center justify-center rounded-2xl ${s.bg} ${s.fg}`}>
                  <Icon className="size-5" />
                </span>
                <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">{s.label}</span>
              </div>
              <p className="font-display mt-5 text-3xl font-extrabold leading-none text-ink">{s.value}</p>
              <p className="mt-2 text-xs font-semibold text-muted">{s.sub}</p>
            </div>
          );
        })}
      </section>

      {/* Main grid */}
      <div className="mt-7 grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-8">
          {/* Continue learning */}
          <section>
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Continue learning</p>
                <h2 className="font-display mt-1.5 text-2xl font-extrabold text-ink">Pick up where you left off.</h2>
              </div>
              <Link href="/learn/courses" className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-extrabold text-ink-soft transition hover:text-primary">
                My courses <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
              </Link>
            </div>

            {inProgress.length === 0 ? (
              <EmptyState
                icon={<BookOpen className="size-5" />}
                title="No courses in progress — yet"
                text="Browse the catalog and enroll in a course that fits your next move. It will show up right here."
                action={
                  <Link href="/courses" className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white transition hover:bg-primary">
                    Explore courses <ArrowRight className="size-4" />
                  </Link>
                }
              />
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {inProgress.map(({ enrollment, course, progress }) => {
                  const meta = CATEGORY_META[course.category] ?? { color: "#5B4BFF", soft: "#ECE9FF" };
                  const institution = getInstitution(state, course.institutionId);
                  const nextLesson = courseLessons(course).find(({ lesson }) => !enrollment.completedLessonIds.includes(lesson.id))?.lesson;
                  return (
                    <article key={enrollment.id} className="card-lift overflow-hidden rounded-[28px] border border-line bg-white shadow-card">
                      <Link href={`/learn/courses/${course.slug}${nextLesson ? `?lesson=${nextLesson.id}` : ""}`} className="group relative block h-[168px] overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={course.cover} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
                        <div className="absolute inset-0 bg-gradient-to-t from-ink/65 via-ink/10 to-transparent" />
                        <span className="absolute left-4 top-4 rounded-full px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.1em]" style={{ background: meta.soft, color: meta.color }}>
                          {course.category}
                        </span>
                        <span className="glass absolute right-4 top-4 rounded-full px-2.5 py-1 text-[10px] font-extrabold text-ink">
                          {progress.percent}% complete
                        </span>
                        <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate text-[11px] font-bold text-white/70">{institution?.name}</p>
                            <h3 className="font-display line-clamp-2 text-lg font-extrabold leading-tight text-white">{course.title}</h3>
                          </div>
                          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-ink shadow-lg transition group-hover:bg-primary group-hover:text-white">
                            <Play className="ml-0.5 size-4 fill-current" />
                          </span>
                        </div>
                      </Link>
                      <div className="p-4 sm:p-5">
                        <div className="flex items-center justify-between text-[11px] font-bold text-muted">
                          <span>{progress.completed} of {progress.total} lessons complete</span>
                          <span>{formatDateTime(enrollment.enrolledAt, { year: false }).split(" · ")[0]} enrolled</span>
                        </div>
                        <Progress value={progress.percent} className="mt-2.5" />
                        <div className="mt-4 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">Next up</p>
                            <p className="mt-0.5 truncate text-xs font-extrabold text-ink">{nextLesson?.title ?? "Review course"}</p>
                          </div>
                          <Link
                            href={`/learn/courses/${course.slug}${nextLesson ? `?lesson=${nextLesson.id}` : ""}`}
                            className="group inline-flex shrink-0 items-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-xs font-bold text-white transition hover:bg-primary"
                          >
                            Continue <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Assignments */}
          <section>
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Assignments</p>
                <h2 className="font-display mt-1.5 text-2xl font-extrabold text-ink">What&apos;s due next.</h2>
              </div>
              <Link href="/learn/assignments" className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-extrabold text-ink-soft transition hover:text-primary">
                View all <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
              </Link>
            </div>
            <div className="rounded-[28px] border border-line bg-white p-2 shadow-card">
              {assignmentRows.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-muted">No assignments yet. They&apos;ll appear here once you enroll in a course.</p>
              ) : (
                assignmentRows.map(({ course, lesson, assignment, submission }, idx) => (
                  <Link
                    key={`${course.id}-${lesson.id}`}
                    href={`/learn/courses/${course.slug}?lesson=${lesson.id}`}
                    className={`group flex flex-col gap-3 rounded-[22px] px-4 py-4 transition hover:bg-canvas sm:flex-row sm:items-center ${idx !== 0 ? "border-t border-line" : ""}`}
                  >
                    <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#FFF1D6] text-[#8A5A00]">
                      <ClipboardCheck className="size-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-extrabold text-ink">{lesson.title}</p>
                      <p className="mt-0.5 truncate text-xs font-semibold text-muted">
                        {course.title} · {assignment.points} pts
                        {assignment.dueDate ? ` · Due ${formatDate(assignment.dueDate, { year: false })}` : ""}
                      </p>
                    </div>
                    {submission?.status === "graded" ? (
                      <Pill tone="success">Graded · {submission.grade}/100</Pill>
                    ) : submission ? (
                      <Pill tone="sky">Submitted · in review</Pill>
                    ) : (
                      <Pill tone="amber">Not submitted</Pill>
                    )}
                    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-line text-ink-soft transition group-hover:bg-ink group-hover:text-white">
                      <ArrowUpRight className="size-3.5" />
                    </span>
                  </Link>
                ))
              )}
            </div>
          </section>

          {/* Recommended */}
          <section>
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Recommended for you</p>
                <h2 className="font-display mt-1.5 text-2xl font-extrabold text-ink">Keep the momentum going.</h2>
              </div>
              <Link href="/courses" className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-extrabold text-ink-soft transition hover:text-primary">
                Browse all <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 2xl:grid-cols-3">
              {recommended.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          </section>
        </div>

        {/* Right rail */}
        <aside className="space-y-5 xl:sticky xl:top-24">
          {/* This week */}
          <div className="rounded-[28px] border border-line bg-white p-5 shadow-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">Your schedule</p>
                <h3 className="font-display mt-1 text-lg font-extrabold text-ink">Live classes ahead</h3>
              </div>
              <Link href="/learn/calendar" className="inline-flex size-8 items-center justify-center rounded-full border border-line text-ink-soft transition hover:bg-ink hover:text-white" aria-label="Open calendar">
                <ArrowUpRight className="size-3.5" />
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {nextSessions.length === 0 ? (
                <p className="rounded-2xl bg-canvas px-4 py-3 text-xs leading-relaxed text-muted">
                  No live classes scheduled for your courses yet. Self-paced lessons are always ready in My courses.
                </p>
              ) : (
                nextSessions.map((s) => {
                  const course = getCourse(state, s.courseId);
                  const d = new Date(s.startsAt);
                  return (
                    <Link key={s.id} href="/learn/calendar" className="flex items-center gap-3 rounded-2xl bg-canvas/70 p-3 transition hover:bg-primary-soft">
                      <span className="flex size-12 shrink-0 flex-col items-center justify-center rounded-xl bg-white text-center shadow-sm">
                        <span className="text-[9px] font-extrabold uppercase tracking-wide text-coral">
                          {d.toLocaleString("en-US", { month: "short", timeZone: "UTC" })}
                        </span>
                        <span className="font-display text-lg font-extrabold leading-none text-ink">
                          {d.toLocaleString("en-US", { day: "numeric", timeZone: "UTC" })}
                        </span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-extrabold text-ink">{s.title}</span>
                        <span className="mt-0.5 block truncate text-[11px] font-semibold text-muted">
                          {formatTime(s.startsAt)} · {course?.title.split(":")[0] ?? "Course"}
                        </span>
                      </span>
                      <Video className="size-4 shrink-0 text-[#087A5B]" />
                    </Link>
                  );
                })
              )}
            </div>
            <Link href="/learn/calendar" className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-4 py-2.5 text-xs font-bold text-white transition hover:bg-primary">
              <CalendarDays className="size-3.5" /> Open my calendar
            </Link>
          </div>

          {/* Plan card */}
          <div className="relative overflow-hidden rounded-[28px] bg-ink p-5 text-white">
            <div className="dot-grid-light pointer-events-none absolute inset-0 opacity-25" />
            <div className="pointer-events-none absolute -right-10 -top-12 size-40 rounded-full bg-primary/60 blur-3xl" />
            <div className="relative">
              <div className="flex items-center justify-between">
                <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-white/12">
                  <Sparkles className="size-5" />
                </span>
                <Pill tone="outline" className="border-white/15 bg-white/10 text-white">
                  {plan ? plan.name : "No plan"}
                </Pill>
              </div>
              {sub && plan ? (
                <>
                  <h3 className="font-display mt-4 text-xl font-extrabold">
                    {sub.cancelAtPeriodEnd ? "Ends soon" : "Your plan is active"}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/65">
                    {plan.name} · billed {sub.billing === "annual" ? "yearly" : "monthly"} ·{" "}
                    {sub.cancelAtPeriodEnd ? "access ends" : "renews"} {formatDate(sub.renewsAt, { year: false })}
                  </p>
                  <Link href="/learn/billing" className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-bold text-ink transition hover:bg-primary hover:text-white">
                    Manage plan <ArrowRight className="size-3.5" />
                  </Link>
                </>
              ) : (
                <>
                  <h3 className="font-display mt-4 text-xl font-extrabold">Unlock the full campus</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/65">
                    One simple membership for every course, live cohort and certificate.
                  </p>
                  <Link href="/pricing" className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-bold text-ink transition hover:bg-primary hover:text-white">
                    Explore plans <ArrowRight className="size-3.5" />
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Community snippet */}
          <div className="rounded-[28px] border border-line bg-white p-5 shadow-card">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex size-9 items-center justify-center rounded-xl bg-[#FFE9DA] text-[#B23A17]">
                <UsersRound className="size-4" />
              </span>
              <h3 className="font-display text-lg font-extrabold text-ink">From the community</h3>
            </div>
            {state.posts[0] && (
              <div className="mt-4 rounded-2xl bg-canvas p-4">
                <div className="flex items-center gap-2.5">
                  <Avatar user={getUser(state, state.posts[0].authorId)} size={30} />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold text-ink">{getUser(state, state.posts[0].authorId)?.name}</p>
                    <p className="text-[10px] font-semibold text-muted">{state.posts[0].group}</p>
                  </div>
                </div>
                <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-ink-soft">{state.posts[0].text}</p>
              </div>
            )}
            <Link href="/learn/community" className="group mt-4 inline-flex items-center gap-2 text-xs font-extrabold text-primary transition hover:text-primary-deep">
              Join the conversation <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" />
            </Link>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
