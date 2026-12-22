"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  Bookmark,
  BookmarkCheck,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Clock,
  FileText,
  Globe2,
  GraduationCap,
  ListChecks,
  PlayCircle,
  Share2,
  Sparkles,
  Star,
  Users,
  Video,
  type LucideIcon,
} from "lucide-react";
import { PublicShell } from "@/components/site/PublicShell";
import { CourseCard, modeLabel } from "@/components/course/CourseCard";
import { Avatar, EmptyState, Pill, Rating } from "@/components/ui";
import { useDemo } from "@/lib/store";
import { CATEGORY_META } from "@/lib/seed";
import {
  activeSubscription,
  cn,
  compact,
  courseAssignments,
  courseLessons,
  courseMinutes,
  formatDate,
  formatDateTime,
  formatDuration,
  getCourse,
  getEnrollment,
  getInstitution,
  getUser,
  hasCourseAccess,
  money,
} from "@/lib/utils";
import { roleHome } from "@/lib/roles";

const LESSON_ICONS: Record<string, LucideIcon> = {
  video: PlayCircle,
  reading: FileText,
  quiz: ListChecks,
  assignment: ClipboardCheck,
  live: Video,
};

const LESSON_LABELS: Record<string, string> = {
  video: "Video",
  reading: "Reading",
  quiz: "Quiz",
  assignment: "Assignment",
  live: "Live class",
};

export default function CourseDetailPage() {
  const params = useParams();
  const slug = String(params?.slug ?? "");
  const router = useRouter();
  const { state, currentUser, startCourse, toast, toggleSavedCourse } = useDemo();
  const [openModules, setOpenModules] = useState<Record<string, boolean>>({});

  const course = getCourse(state, slug);
  const visible =
    course &&
    (course.status === "published" ||
      currentUser?.role === "admin" ||
      (currentUser?.role === "tutor" && currentUser.id === course.tutorId));

  const institution = visible ? getInstitution(state, course.institutionId) : null;
  const tutor = visible ? getUser(state, course.tutorId) : null;
  const sessions = useMemo(
    () =>
      course
        ? state.liveSessions
            .filter((s) => s.courseId === course.id)
            .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
        : [],
    [state.liveSessions, course],
  );
  const related = useMemo(() => {
    if (!course) return [];
    return state.courses
      .filter(
        (c) =>
          c.status === "published" &&
          c.id !== course.id &&
          (c.category === course.category || c.institutionId === course.institutionId),
      )
      .slice(0, 3);
  }, [state.courses, course]);

  if (!visible || !course) {
    return (
      <PublicShell>
        <div className="mx-auto max-w-3xl px-5 py-24">
          <EmptyState
            icon={<GraduationCap className="size-5" />}
            title="We couldn't find that course"
            text="It may have been moved, unpublished or the link is incomplete. Explore the catalog for something else that sparks your interest."
            action={
              <Link
                href="/courses"
                className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white"
              >
                Browse courses <ArrowRight className="size-4" />
              </Link>
            }
          />
        </div>
      </PublicShell>
    );
  }

  const meta = CATEGORY_META[course.category] ?? { color: "#5B4BFF", soft: "#ECE9FF" };
  const allLessons = courseLessons(course);
  const assignments = courseAssignments(course);
  const quizCount = allLessons.filter(({ lesson }) => lesson.type === "quiz").length;
  const totalMinutes = courseMinutes(course);
  const enrolled = getEnrollment(state, currentUser?.id, course.id);
  const access = hasCourseAccess(state, course, currentUser?.id);
  const saved = state.savedCourseIds.includes(course.id);
  const activeSub = activeSubscription(state, currentUser?.id);
  const currentPlan = activeSub ? state.plans.find((p) => p.id === activeSub.planId) : null;
  const recommendedPlanId = course.mode === "self-paced" ? "learner" : "all-access";
  const recommendedPlan = state.plans.find((p) => p.id === recommendedPlanId);
  const isStudent = currentUser?.role === "student";
  const isAdmin = currentUser?.role === "admin";
  const ownsCourse = currentUser?.role === "tutor" && currentUser.id === course.tutorId;
  const isPublished = course.status === "published";

  const firstPreview = allLessons.find(({ lesson }) => lesson.preview)?.lesson ?? allLessons[0]?.lesson;

  const goCheckout = (type: "course" | "subscription") => {
    const target =
      type === "course"
        ? `/checkout?type=course&id=${course.id}`
        : `/checkout?type=subscription&plan=${recommendedPlanId}&billing=annual`;
    if (!currentUser) {
      router.push(`/login?next=${encodeURIComponent(target)}`);
    } else {
      router.push(target);
    }
  };

  const handleStart = () => {
    if (!currentUser) {
      router.push(`/login?next=${encodeURIComponent(`/learn/courses/${course.slug}`)}`);
      return;
    }
    if (currentUser.role !== "student") {
      router.push(isAdmin ? `/admin/courses/${course.id}` : ownsCourse ? `/studio/courses/${course.id}` : roleHome(currentUser.role));
      return;
    }
    if (access) {
      const e = startCourse(course.id);
      if (e) router.push(`/learn/courses/${course.slug}`);
    } else {
      router.push(`/checkout?type=course&id=${course.id}`);
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast("Course link copied to clipboard.", "info");
    } catch {
      toast("Copy this page URL to share the course.", "info");
    }
  };

  const enrollmentControls = (
    <div className="space-y-3">
      {!isPublished ? (
        <>
          <div className="rounded-2xl bg-[#FFF4D6] px-4 py-3 text-xs font-bold text-[#8A5A00]">
            This course is currently {course.status}. Only admins and the owning tutor can preview it.
          </div>
          <Link
            href={isAdmin ? `/admin/courses/${course.id}` : `/studio/courses/${course.id}`}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-5 py-3.5 text-sm font-bold text-white transition hover:bg-primary"
          >
            Open course editor <ArrowRight className="size-4" />
          </Link>
        </>
      ) : currentUser && !isStudent ? (
        <>
          <Link
            href={isAdmin ? `/admin/courses/${course.id}` : ownsCourse ? `/studio/courses/${course.id}` : roleHome(currentUser.role)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-5 py-3.5 text-sm font-bold text-white transition hover:bg-primary"
          >
            {isAdmin ? "Manage in admin" : ownsCourse ? "Open in tutor studio" : "Go to my workspace"}
            <ArrowRight className="size-4" />
          </Link>
          <p className="text-center text-[11px] font-semibold text-muted">
            You are viewing the public course page as {isAdmin ? "an administrator" : "a tutor"}.
          </p>
        </>
      ) : enrolled ? (
        <Link
          href={`/learn/courses/${course.slug}`}
          className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-4 text-sm font-bold text-white shadow-[0_10px_22px_-16px_rgba(91,75,255,0.45)] transition hover:bg-primary-deep"
        >
          Continue learning
          <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
        </Link>
      ) : access ? (
        <button
          type="button"
          onClick={handleStart}
          className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-4 text-sm font-bold text-white shadow-[0_10px_22px_-16px_rgba(91,75,255,0.45)] transition hover:bg-primary-deep"
        >
          Start learning
          <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
        </button>
      ) : (
        <>
          <button
            type="button"
            onClick={() => goCheckout("course")}
            className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-4 text-sm font-bold text-white shadow-[0_10px_22px_-16px_rgba(91,75,255,0.45)] transition hover:bg-primary-deep"
          >
            {course.price === 0 ? "Enroll free" : `Enroll now · ${money(course.price)}`}
            <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
          </button>
          {course.subscriptionIncluded && recommendedPlan && (
            <Link
              href={
                currentUser
                  ? `/checkout?type=subscription&plan=${recommendedPlanId}&billing=annual`
                  : `/login?next=${encodeURIComponent(`/checkout?type=subscription&plan=${recommendedPlanId}&billing=annual`)}`
              }
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-line bg-white px-5 py-3.5 text-sm font-bold text-ink transition hover:border-ink"
            >
              <Sparkles className="size-4 text-primary" />
              Or get {recommendedPlan.name} · from {money(Math.round(recommendedPlan.annualPrice / 12))}/mo
            </Link>
          )}
        </>
      )}
    </div>
  );

  return (
    <PublicShell>
      {/* HERO */}
      <section className="px-3 pt-4 sm:px-5">
        <div className="relative mx-auto max-w-[1320px] overflow-hidden rounded-[38px] border border-line bg-white p-6 shadow-card sm:p-9 lg:p-12">
          <div
            className="pointer-events-none absolute -right-24 -top-32 size-[420px] rounded-full opacity-70 blur-3xl"
            style={{ background: meta.soft }}
          />
          <div className="dot-grid pointer-events-none absolute inset-0 opacity-[0.18]" />

          <div className="relative grid grid-cols-1 items-center gap-10 xl:grid-cols-[1.25fr_0.75fr]">
            <div>
              <nav className="mb-7 flex flex-wrap items-center gap-2 text-xs font-semibold text-muted" aria-label="Breadcrumb">
                <Link href="/" className="transition hover:text-ink">Home</Link>
                <span>/</span>
                <Link href="/courses" className="transition hover:text-ink">Courses</Link>
                <span>/</span>
                <Link href={`/courses?category=${encodeURIComponent(course.category)}`} className="transition hover:text-ink">
                  {course.category}
                </Link>
              </nav>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.12em]"
                  style={{ background: meta.soft, color: meta.color }}
                >
                  {course.category}
                </span>
                <Pill tone="neutral">{modeLabel(course.mode)}</Pill>
                <Pill tone="neutral">{course.level}</Pill>
                <Pill tone="success">Certificate included</Pill>
                {course.featured && <Pill tone="amber">★ Popular</Pill>}
              </div>

              <h1 className="font-display mt-5 max-w-4xl text-balance text-4xl font-extrabold leading-[1.04] text-ink sm:text-5xl lg:text-[58px]">
                {course.title}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-soft sm:text-lg">{course.subtitle}</p>

              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
                {institution && (
                  <div className="flex items-center gap-2.5">
                    <span
                      className="inline-flex size-9 items-center justify-center rounded-xl text-[11px] font-extrabold"
                      style={{ background: institution.soft, color: institution.accent }}
                    >
                      {institution.initials}
                    </span>
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">Offered by</p>
                      <Link
                        href={`/institutions/${institution.slug}`}
                        className="text-sm font-extrabold text-ink transition hover:text-primary"
                      >
                        {institution.name}
                      </Link>
                    </div>
                  </div>
                )}
                <div className="h-8 w-px bg-line" />
                <div className="flex items-center gap-2.5">
                  <Rating value={course.rating} count={course.reviews} />
                  <span className="text-xs font-semibold text-muted">· {compact(course.students)} learners</span>
                </div>
                <div className="h-8 w-px bg-line" />
                <div className="flex items-center gap-2 text-sm font-bold text-ink-soft">
                  <Clock className="size-4 text-primary" />
                  {course.durationWeeks} weeks · {course.hoursPerWeek} hrs/week
                </div>
              </div>
            </div>

            {/* Cover visual */}
            <div className="relative hidden h-[300px] xl:block">
              <div className="absolute right-8 top-4 h-[270px] w-[86%] rotate-3 rounded-[42px] opacity-90" style={{ background: `linear-gradient(135deg, ${meta.soft}, #FFE9D9)` }} />
              <div className="absolute right-0 top-0 h-[270px] w-[86%] -rotate-2 overflow-hidden rounded-[42px] border-[6px] border-white shadow-[0_14px_34px_-28px_rgba(35,26,90,0.3)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={course.cover} alt="" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent" />
                <div className="absolute inset-x-5 bottom-5 flex items-center justify-between">
                  <span className="glass rounded-full px-3 py-1.5 text-[11px] font-extrabold text-ink">
                    {allLessons.length} lessons · {formatDuration(totalMinutes)}
                  </span>
                  <span className="inline-flex size-11 items-center justify-center rounded-full bg-white text-ink shadow-lg">
                    <PlayCircle className="size-6" />
                  </span>
                </div>
              </div>
              <div className="glass animate-float absolute -left-2 bottom-4 flex items-center gap-2.5 rounded-2xl border border-white/80 px-3.5 py-3 shadow-float">
                <span className="inline-flex size-9 items-center justify-center rounded-xl bg-[#DFF7EE] text-[#087A5B]">
                  <BadgeCheck className="size-5" />
                </span>
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-muted">On completion</p>
                  <p className="text-xs font-extrabold text-ink">Verified certificate</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BODY */}
      <section className="mx-auto max-w-[1320px] px-5 py-9 sm:px-8 lg:py-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_360px] xl:gap-10">
          {/* Main content */}
          <div className="min-w-0 space-y-7">
            {/* Outcomes */}
            <div className="rounded-[30px] border border-line bg-white p-6 shadow-card sm:p-8">
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">What you&apos;ll be able to do</p>
              <h2 className="font-display mt-2 text-2xl font-extrabold text-ink sm:text-[28px]">
                Real skills, applied to real work.
              </h2>
              <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-3.5 sm:grid-cols-2">
                {course.outcomes.map((outcome) => (
                  <div key={outcome} className="flex items-start gap-3">
                    <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-mint-soft text-[#087A5B]">
                      <Check className="size-3 stroke-[3]" />
                    </span>
                    <p className="text-sm font-semibold leading-relaxed text-ink-soft">{outcome}</p>
                  </div>
                ))}
              </div>
              <div className="mt-7 flex flex-wrap gap-2 border-t border-line pt-5">
                {course.skills.map((skill) => (
                  <span key={skill} className="rounded-full bg-canvas px-3 py-1.5 text-xs font-bold text-ink-soft">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* About */}
            <div className="rounded-[30px] border border-line bg-white p-6 shadow-card sm:p-8">
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">About this course</p>
              <p className="mt-3 text-[15px] leading-[1.8] text-ink-soft">{course.description}</p>
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: "Duration", value: `${course.durationWeeks} weeks`, sub: `${course.hoursPerWeek} hrs / week` },
                  { label: "Format", value: modeLabel(course.mode), sub: course.startDate ? `Starts ${formatDate(course.startDate, { year: false })}` : "Start anytime" },
                  { label: "Level", value: course.level, sub: "No prerequisites" },
                  { label: "Language", value: course.language, sub: "Subtitles in English" },
                ].map((item) => (
                  <div key={item.label} className="rounded-2xl bg-canvas p-3.5">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">{item.label}</p>
                    <p className="mt-1 text-sm font-extrabold text-ink">{item.value}</p>
                    <p className="mt-0.5 text-[11px] font-semibold text-muted">{item.sub}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Curriculum */}
            <div className="rounded-[30px] border border-line bg-white p-6 shadow-card sm:p-8">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Course outline</p>
                  <h2 className="font-display mt-2 text-2xl font-extrabold text-ink sm:text-[28px]">
                    {course.modules.length} modules · {allLessons.length} lessons · {formatDuration(totalMinutes)}
                  </h2>
                </div>
                {firstPreview && (
                  <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#FFF4D6] px-3 py-1.5 text-[11px] font-extrabold text-[#8A5A00]">
                    <PlayCircle className="size-3.5" /> Preview lessons included
                  </span>
                )}
              </div>

              <div className="mt-6 space-y-3">
                {course.modules.map((mod, idx) => {
                  const isOpen = openModules[mod.id] ?? idx === 0;
                  const modMinutes = mod.lessons.reduce((s, l) => s + l.durationMin, 0);
                  return (
                    <div key={mod.id} className={cn("overflow-hidden rounded-[22px] border transition", isOpen ? "border-primary/25 bg-white" : "border-line bg-canvas/50")}>
                      <button
                        type="button"
                        onClick={() => setOpenModules((prev) => ({ ...prev, [mod.id]: !isOpen }))}
                        aria-expanded={isOpen}
                        className="flex w-full items-center gap-4 p-4 text-left sm:p-5"
                      >
                        <span
                          className="font-display inline-flex size-11 shrink-0 items-center justify-center rounded-2xl text-sm font-extrabold"
                          style={{ background: meta.soft, color: meta.color }}
                        >
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-display text-base font-extrabold text-ink sm:text-lg">{mod.title}</span>
                          <span className="mt-0.5 block text-xs font-semibold text-muted">
                            {mod.lessons.length} lessons · {formatDuration(modMinutes)}
                            {mod.summary ? ` · ${mod.summary}` : ""}
                          </span>
                        </span>
                        <span className={cn("inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-line bg-white text-ink-soft transition", isOpen && "rotate-180 bg-ink text-white")}>
                          <ChevronDown className="size-4" />
                        </span>
                      </button>

                      {isOpen && (
                        <div className="border-t border-line px-2 pb-2 sm:px-3 sm:pb-3">
                          {mod.lessons.map((lesson) => {
                            const Icon = LESSON_ICONS[lesson.type] ?? PlayCircle;
                            const row = (
                              <>
                                <span className={cn("inline-flex size-9 shrink-0 items-center justify-center rounded-xl", lesson.type === "live" ? "bg-[#E7F6EF] text-[#087A5B]" : lesson.type === "assignment" ? "bg-[#FFF1D6] text-[#8A5A00]" : lesson.type === "quiz" ? "bg-[#FFE9F2] text-[#B02A65]" : "bg-canvas text-primary-deep")}>
                                  <Icon className="size-[18px]" />
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="flex flex-wrap items-center gap-2">
                                    <span className="text-sm font-bold text-ink">{lesson.title}</span>
                                    {lesson.preview && (
                                      <span className="rounded-full bg-[#FFF4D6] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#8A5A00]">
                                        Preview
                                      </span>
                                    )}
                                  </span>
                                  <span className="mt-0.5 block text-[11px] font-semibold text-muted">
                                    {LESSON_LABELS[lesson.type] ?? "Lesson"}
                                    {lesson.type === "assignment" && lesson.assignment?.dueDate
                                      ? ` · Due ${formatDate(lesson.assignment.dueDate, { year: false })}`
                                      : ""}
                                    {lesson.type === "live" && sessions[0]
                                      ? ` · ${formatDateTime(sessions[0].startsAt, { year: false })}`
                                      : ""}
                                  </span>
                                </span>
                                <span className="shrink-0 text-xs font-bold text-muted">{lesson.durationMin} min</span>
                              </>
                            );
                            return enrolled ? (
                              <Link
                                key={lesson.id}
                                href={`/learn/courses/${course.slug}?lesson=${lesson.id}`}
                                className="mt-2 flex items-center gap-3 rounded-2xl px-3 py-2.5 transition hover:bg-canvas"
                              >
                                {row}
                              </Link>
                            ) : (
                              <div key={lesson.id} className="mt-2 flex items-center gap-3 rounded-2xl px-3 py-2.5">
                                {row}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Live classes */}
            {(sessions.length > 0 || course.startDate) && (
              <div className="rounded-[30px] border border-line bg-white p-6 shadow-card sm:p-8">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Live learning</p>
                    <h2 className="font-display mt-2 text-2xl font-extrabold text-ink sm:text-[28px]">
                      Live classes & key dates
                    </h2>
                  </div>
                  <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#E7F6EF] px-3 py-1.5 text-[11px] font-extrabold text-[#087A5B]">
                    <Video className="size-3.5" /> Google Meet-ready
                  </span>
                </div>

                {course.startDate && (
                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-2xl bg-canvas p-4">
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">Cohort starts</p>
                      <p className="mt-1 text-sm font-extrabold text-ink">{formatDate(course.startDate)}</p>
                    </div>
                    <div className="rounded-2xl bg-canvas p-4">
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">Cohort ends</p>
                      <p className="mt-1 text-sm font-extrabold text-ink">{course.endDate ? formatDate(course.endDate) : "Self-paced finish"}</p>
                    </div>
                    <div className="rounded-2xl bg-canvas p-4">
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">Enrollment closes</p>
                      <p className="mt-1 text-sm font-extrabold text-ink">
                        {course.enrollmentDeadline ? formatDate(course.enrollmentDeadline) : "Open until start"}
                      </p>
                    </div>
                  </div>
                )}

                {sessions.length > 0 && (
                  <div className="mt-5 space-y-3">
                    {sessions.map((session) => {
                      const d = new Date(session.startsAt);
                      return (
                        <div key={session.id} className="flex flex-col gap-3 rounded-[22px] border border-line bg-canvas/50 p-4 sm:flex-row sm:items-center">
                          <div className="flex size-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-white text-center shadow-sm">
                            <span className="text-[10px] font-extrabold uppercase tracking-wide text-coral">
                              {d.toLocaleString("en-US", { month: "short", timeZone: "UTC" })}
                            </span>
                            <span className="font-display text-xl font-extrabold leading-none text-ink">
                              {d.toLocaleString("en-US", { day: "numeric", timeZone: "UTC" })}
                            </span>
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-extrabold text-ink">{session.title}</p>
                            <p className="mt-0.5 text-xs font-semibold text-muted">
                              {formatDateTime(session.startsAt)} · {session.durationMin} min · Hosted by {session.host}
                            </p>
                          </div>
                          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11px] font-bold text-ink-soft ring-1 ring-line">
                            <Video className="size-3.5 text-[#087A5B]" />
                            {session.provider === "google-meet" ? "Google Meet" : session.provider === "zoom" ? "Zoom" : "External link"}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
                <p className="mt-4 text-xs font-medium leading-relaxed text-muted">
                  Join links are added to your learner calendar. Sessions are delivered through Google Meet or the host&apos;s preferred external platform.
                </p>
              </div>
            )}

            {/* Assessments */}
            {(assignments.length > 0 || quizCount > 0) && (
              <div className="rounded-[30px] border border-line bg-white p-6 shadow-card sm:p-8">
                <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">How you&apos;re assessed</p>
                <h2 className="font-display mt-2 text-2xl font-extrabold text-ink sm:text-[28px]">Projects over pop quizzes.</h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                  {assignments.length} graded {assignments.length === 1 ? "assignment" : "assignments"}
                  {quizCount > 0 ? ` and ${quizCount} knowledge ${quizCount === 1 ? "check" : "checks"}` : ""}. Complete every required item to unlock your certificate.
                </p>
                <div className="mt-5 space-y-2.5">
                  {assignments.map(({ lesson, assignment, module }) => (
                    <div key={lesson.id} className="flex flex-col gap-2 rounded-2xl bg-canvas px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#FFF1D6] text-[#8A5A00]">
                          <ClipboardCheck className="size-4" />
                        </span>
                        <div>
                          <p className="text-sm font-extrabold text-ink">{lesson.title}</p>
                          <p className="mt-0.5 text-[11px] font-semibold text-muted">
                            {module.title} · {assignment.points} points
                            {assignment.dueDate ? ` · Due ${formatDate(assignment.dueDate)}` : ""}
                          </p>
                        </div>
                      </div>
                      <span className="w-fit rounded-full bg-white px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-ink-soft ring-1 ring-line">
                        {assignment.submissionType === "text" ? "Written" : assignment.submissionType === "file" ? "File upload" : "Link + write-up"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Certificate */}
            <div className="relative overflow-hidden rounded-[30px] bg-primary-soft p-6 sm:p-8">
              <div className="pointer-events-none absolute -right-10 -top-14 size-56 rounded-full bg-white/60 blur-2xl" />
              <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
                <span className="inline-flex size-16 shrink-0 items-center justify-center rounded-[22px] bg-white text-primary shadow-sm">
                  <Award className="size-8" />
                </span>
                <div className="flex-1">
                  <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary-deep">Certificate of completion</p>
                  <h2 className="font-display mt-1.5 text-2xl font-extrabold leading-tight text-ink">
                    {course.certificateTitle}
                  </h2>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-soft">
                    Issued by {institution?.name ?? "your institution"} through Planode. Share it with a unique credential ID and public verification link that employers can trust.
                  </p>
                </div>
                <Link
                  href="/certificates/PLAN-2026-8F3K2A"
                  className="group inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-extrabold text-ink shadow-sm transition hover:bg-ink hover:text-white"
                >
                  View sample <ArrowUpRight className="size-3.5" />
                </Link>
              </div>
            </div>

            {/* Instructor */}
            {tutor && (
              <div className="rounded-[30px] border border-line bg-white p-6 shadow-card sm:p-8">
                <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Your instructor</p>
                <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-start">
                  <Avatar user={tutor} size={76} />
                  <div className="min-w-0">
                    <h3 className="font-display text-xl font-extrabold text-ink">{tutor.name}</h3>
                    <p className="mt-0.5 text-sm font-bold text-ink-soft">
                      {tutor.headline} · {institution?.name}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-muted">
                      <span className="inline-flex items-center gap-1.5"><Star className="size-3.5 fill-amber text-amber" strokeWidth={0} /> {course.rating.toFixed(1)} instructor rating</span>
                      <span className="inline-flex items-center gap-1.5"><Users className="size-3.5" /> {compact(course.students)} learners</span>
                      <span className="inline-flex items-center gap-1.5"><Globe2 className="size-3.5" /> {tutor.location}</span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-ink-soft">{tutor.bio}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Community */}
            <div className="relative overflow-hidden rounded-[30px] bg-[#FFE9DA] p-6 sm:p-8">
              <div className="pointer-events-none absolute -bottom-10 -right-10 size-48 rounded-full bg-white/50" />
              <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex -space-x-3">
                    {["/images/amara.jpg", "/images/liam.jpg", "/images/sofia.jpg"].map((src) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={src} src={src} alt="" className="size-12 rounded-full border-[3px] border-[#FFE9DA] object-cover" />
                    ))}
                    <span className="inline-flex size-12 items-center justify-center rounded-full border-[3px] border-[#FFE9DA] bg-white text-xs font-extrabold text-ink">
                      +84k
                    </span>
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-extrabold text-ink">Learn alongside a community.</h3>
                    <p className="mt-1 max-w-md text-sm leading-relaxed text-ink-soft">
                      Share work-in-progress, ask questions and get feedback from peers and mentors in the {course.category} community.
                    </p>
                  </div>
                </div>
                <Link
                  href="/community"
                  className="group inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white transition hover:bg-primary"
                >
                  Visit community <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Sticky enrollment card */}
          <aside>
            <div className="lg:sticky lg:top-28">
              <div className="overflow-hidden rounded-[30px] border border-line bg-white p-4 shadow-soft">
                <div className="relative aspect-[16/9] overflow-hidden rounded-[22px] xl:hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={course.cover} alt="" className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/50 via-transparent to-transparent" />
                  <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wide text-ink">
                    {modeLabel(course.mode)}
                  </span>
                </div>

                <div className="p-2 pt-4 xl:pt-2">
                  {access && !enrolled && isStudent ? (
                    <div>
                      <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#087A5B]">Included in your plan</p>
                      <p className="font-display mt-1 text-3xl font-extrabold text-ink">{currentPlan?.name ?? "All Access"}</p>
                      <p className="mt-1 text-xs font-semibold text-muted">No extra payment needed. Enroll and start today.</p>
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-end gap-2">
                        <span className="font-display text-4xl font-extrabold leading-none text-ink">{money(course.price)}</span>
                        <span className="pb-1 text-xs font-bold text-muted">USD · one-time</span>
                      </div>
                      <p className="mt-1.5 text-xs font-semibold text-muted">
                        {course.subscriptionIncluded
                          ? `Or included with ${recommendedPlan?.name ?? "All Access"} — from ${money(Math.round((recommendedPlan?.annualPrice ?? 0) / 12))}/mo`
                          : "One-time enrollment · certificate included"}
                      </p>
                    </div>
                  )}

                  <div className="mt-5">{enrollmentControls}</div>

                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleSavedCourse(course.id)}
                      className={cn(
                        "inline-flex flex-1 items-center justify-center gap-2 rounded-full border px-4 py-2.5 text-xs font-bold transition",
                        saved ? "border-primary bg-primary-soft text-primary-deep" : "border-line text-ink-soft hover:border-ink",
                      )}
                    >
                      {saved ? <BookmarkCheck className="size-4" /> : <Bookmark className="size-4" />}
                      {saved ? "Saved" : "Save for later"}
                    </button>
                    <button
                      type="button"
                      onClick={handleShare}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-line px-4 py-2.5 text-xs font-bold text-ink-soft transition hover:border-ink"
                    >
                      <Share2 className="size-4" /> Share
                    </button>
                  </div>

                  <div className="mt-5 space-y-3 border-t border-line pt-5">
                    {[
                      { icon: Clock, text: `${course.durationWeeks} weeks · ${course.hoursPerWeek} hours per week` },
                      { icon: PlayCircle, text: `${allLessons.length} lessons · ${formatDuration(totalMinutes)} of learning` },
                      { icon: GraduationCap, text: `${course.level} · Taught in ${course.language}` },
                      { icon: BadgeCheck, text: "Verified certificate of completion" },
                      { icon: CalendarDays, text: course.startDate ? `Cohort starts ${formatDate(course.startDate)}` : "Self-paced · start whenever you like" },
                      ...(sessions.length > 0 ? [{ icon: Video, text: `${sessions.length} live ${sessions.length === 1 ? "class" : "classes"} via Google Meet / external link` }] : []),
                      ...(course.capacity ? [{ icon: Users, text: `Limited to ${course.capacity} learners in this cohort` }] : []),
                    ].map((item) => {
                      const Icon = item.icon;
                      return (
                        <div key={item.text} className="flex items-start gap-2.5">
                          <Icon className="mt-0.5 size-4 shrink-0 text-primary" />
                          <span className="text-xs font-semibold leading-relaxed text-ink-soft">{item.text}</span>
                        </div>
                      );
                    })}
                  </div>

                  {enrolled && (
                    <div className="mt-4 flex items-center gap-2 rounded-2xl bg-mint-soft px-3.5 py-3 text-xs font-bold text-[#087A5B]">
                      <CheckCircle2 className="size-4 shrink-0" /> You&apos;re enrolled in this course.
                    </div>
                  )}
                </div>
              </div>

              {institution && (
                <Link
                  href={`/institutions/${institution.slug}`}
                  className="mt-4 flex items-center gap-3 rounded-[24px] border border-line bg-white p-4 transition hover:border-line-strong"
                >
                  <span
                    className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl text-xs font-extrabold"
                    style={{ background: institution.soft, color: institution.accent }}
                  >
                    {institution.initials}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">Academic partner</p>
                    <p className="truncate text-sm font-extrabold text-ink">{institution.name}</p>
                  </div>
                  <ArrowUpRight className="size-4 text-muted" />
                </Link>
              )}
            </div>
          </aside>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <div className="mt-20">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Keep exploring</p>
                <h2 className="font-display mt-2 text-3xl font-extrabold text-ink">Learners also took these courses.</h2>
              </div>
              <Link href="/courses" className="group inline-flex w-fit items-center gap-2 text-sm font-extrabold text-ink transition hover:text-primary">
                View all courses
                <span className="inline-flex size-8 items-center justify-center rounded-full bg-ink text-white transition group-hover:bg-primary">
                  <ArrowRight className="size-3.5" />
                </span>
              </Link>
            </div>
            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {related.map((c) => (
                <CourseCard key={c.id} course={c} />
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Mobile sticky enrollment bar */}
      {isPublished && (!currentUser || isStudent) && (
        <div className="fixed inset-x-3 bottom-3 z-40 flex items-center justify-between gap-3 rounded-full border border-line bg-white/95 px-4 py-2.5 shadow-soft backdrop-blur lg:hidden">
          <div className="min-w-0">
            <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-muted">
              {enrolled ? "You're enrolled" : access ? "Included in your plan" : "One-time · USD"}
            </p>
            <p className="font-display text-xl font-extrabold leading-tight text-ink">
              {enrolled || access ? "Ready to learn" : money(course.price)}
            </p>
          </div>
          {enrolled ? (
            <Link
              href={`/learn/courses/${course.slug}`}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary px-5 py-3 text-xs font-bold text-white"
            >
              Continue <ArrowRight className="size-3.5" />
            </Link>
          ) : access ? (
            <button
              type="button"
              onClick={handleStart}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary px-5 py-3 text-xs font-bold text-white"
            >
              Start learning <ArrowRight className="size-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => goCheckout("course")}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary px-5 py-3 text-xs font-bold text-white"
            >
              {course.price === 0 ? "Enroll free" : "Enroll now"} <ArrowRight className="size-3.5" />
            </button>
          )}
        </div>
      )}
    </PublicShell>
  );
}
