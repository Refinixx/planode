"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Search,
  TrendingUp,
  UsersRound,
} from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { Avatar, EmptyState, Pill, Progress } from "@/components/ui";
import { useDemo } from "@/lib/store";
import {
  cn,
  enrollmentProgress,
  formatDate,
  getCourse,
  getUser,
  compact,
} from "@/lib/utils";

export default function StudioStudentsPage() {
  const { state, currentUser } = useDemo();
  const [query, setQuery] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");

  const myCourses = useMemo(
    () => state.courses.filter((c) => currentUser && c.tutorId === currentUser.id),
    [state.courses, currentUser],
  );
  const myCourseIds = useMemo(() => new Set(myCourses.map((c) => c.id)), [myCourses]);

  const rows = useMemo(
    () =>
      state.enrollments
        .filter((e) => myCourseIds.has(e.courseId))
        .flatMap((enrollment) => {
          const course = getCourse(state, enrollment.courseId);
          const user = getUser(state, enrollment.userId);
          if (!course || !user) return [];
          const progress = enrollmentProgress(enrollment, course);
          return [{ enrollment, course, user, progress }];
        })
        .sort((a, b) => b.enrollment.enrolledAt.localeCompare(a.enrollment.enrolledAt)),
    [state, myCourseIds],
  );

  const uniqueLearners = new Set(rows.map((r) => r.user.id)).size;
  const completed = rows.filter((r) => r.progress.percent === 100).length;
  const avgProgress =
    rows.length > 0
      ? Math.round(rows.reduce((sum, r) => sum + r.progress.percent, 0) / rows.length)
      : 0;

  const filtered = rows
    .filter((r) => (courseFilter === "all" ? true : r.course.id === courseFilter))
    .filter((r) => {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return `${r.user.name} ${r.user.email} ${r.course.title}`.toLowerCase().includes(q);
    });

  if (!currentUser) return null;

  return (
    <AppShell workspace="studio">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#087A5B]">Your classroom</p>
          <h1 className="font-display mt-1.5 text-3xl font-extrabold leading-tight text-ink sm:text-[36px]">
            Students
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
            Every learner enrolled in your courses, with their progress, latest activity and completion
            status — the view Tutor LMS instructors use to follow their class.
          </p>
        </div>
        <Link
          href="/studio/grading"
          className="inline-flex w-fit items-center gap-2 rounded-full border border-line bg-white px-5 py-3 text-sm font-bold text-ink transition hover:border-ink"
        >
          Open grading queue <ArrowUpRight className="size-4" />
        </Link>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Courses",
            value: myCourses.length,
            hint: "Published & drafts you teach",
            icon: BookOpen,
            bg: "bg-primary-soft",
            fg: "text-primary-deep",
          },
          {
            label: "Enrolled learners",
            value: uniqueLearners,
            hint: `${compact(myCourses.reduce((s, c) => s + c.students, 0))} reached lifetime`,
            icon: UsersRound,
            bg: "bg-mint-soft",
            fg: "text-[#087A5B]",
          },
          {
            label: "Average progress",
            value: `${avgProgress}%`,
            hint: "Across active enrollments",
            icon: TrendingUp,
            bg: "bg-[#FFE9DA]",
            fg: "text-[#B23A17]",
          },
          {
            label: "Completed courses",
            value: completed,
            hint: "Certificates unlocked",
            icon: CheckCircle2,
            bg: "bg-[#FFF3D6]",
            fg: "text-[#8A5A00]",
          },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="rounded-[26px] border border-line bg-white p-5 shadow-card">
              <div className="flex items-center justify-between">
                <span className={cn("inline-flex size-11 items-center justify-center rounded-2xl", s.bg, s.fg)}>
                  <Icon className="size-5" />
                </span>
                <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">{s.label}</span>
              </div>
              <p className="font-display mt-4 text-3xl font-extrabold leading-none text-ink">{s.value}</p>
              <p className="mt-1.5 text-xs font-semibold text-muted">{s.hint}</p>
            </div>
          );
        })}
      </div>

      <div className="mb-5 flex flex-col gap-3 rounded-[26px] border border-line bg-white p-3 shadow-card lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          <button
            type="button"
            onClick={() => setCourseFilter("all")}
            className={cn(
              "inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition",
              courseFilter === "all" ? "bg-[#0B7A5B] text-white" : "text-ink-soft hover:bg-canvas hover:text-ink",
            )}
          >
            All courses
            <span className={cn("rounded-full px-1.5 py-0.5 text-[10px] font-extrabold", courseFilter === "all" ? "bg-white/20 text-white" : "bg-canvas text-muted")}>
              {rows.length}
            </span>
          </button>
          {myCourses.map((course) => {
            const count = rows.filter((r) => r.course.id === course.id).length;
            const active = courseFilter === course.id;
            return (
              <button
                key={course.id}
                type="button"
                onClick={() => setCourseFilter(course.id)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition",
                  active ? "bg-[#0B7A5B] text-white" : "text-ink-soft hover:bg-canvas hover:text-ink",
                )}
              >
                {course.title.split(":")[0]}
                <span className={cn("rounded-full px-1.5 py-0.5 text-[10px] font-extrabold", active ? "bg-white/20 text-white" : "bg-canvas text-muted")}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
        <div className="relative sm:w-[260px]">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search students…"
            aria-label="Search students"
            className="w-full rounded-full border border-line bg-canvas/60 py-2.5 pl-10 pr-4 text-sm font-semibold text-ink placeholder:text-muted focus:border-primary focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<UsersRound className="size-5" />}
          title={rows.length === 0 ? "No students yet" : "No students match that view"}
          text={
            rows.length === 0
              ? "Publish a course and invite learners. New enrollments will appear here with their progress."
              : "Try another course tab or clear your search."
          }
          action={
            rows.length === 0 ? (
              <Link href="/studio/courses" className="inline-flex items-center gap-2 rounded-full bg-[#0B7A5B] px-5 py-3 text-sm font-bold text-white">
                Go to my courses
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCourseFilter("all");
                }}
                className="rounded-full bg-ink px-5 py-3 text-sm font-bold text-white"
              >
                Clear filters
              </button>
            )
          }
        />
      ) : (
        <div className="overflow-hidden rounded-[28px] border border-line bg-white shadow-card">
          <div className="scroll-slim overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left">
              <thead>
                <tr className="border-b border-line bg-canvas/40 text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">
                  <th className="px-5 py-4 sm:px-6">Student</th>
                  <th className="px-4 py-4">Course</th>
                  <th className="px-4 py-4">Progress</th>
                  <th className="px-4 py-4">Enrolled</th>
                  <th className="px-5 py-4 text-right sm:px-6">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(({ enrollment, course, user, progress }) => (
                  <tr key={enrollment.id} className="border-b border-line/70 last:border-0">
                    <td className="px-5 py-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        <Avatar user={user} size={38} />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-extrabold text-ink">{user.name}</p>
                          <p className="truncate text-[11px] font-semibold text-muted">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <Link
                        href={`/studio/courses/${course.id}`}
                        className="inline-flex max-w-[230px] items-center gap-1.5 truncate text-xs font-bold text-ink-soft transition hover:text-[#0B7A5B]"
                      >
                        {course.title.split(":")[0]} <ArrowUpRight className="size-3.5 shrink-0" />
                      </Link>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2.5">
                        <Progress value={progress.percent} className="w-[110px]" />
                        <span className="text-xs font-extrabold text-ink">{progress.percent}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-xs font-semibold text-muted">{formatDate(enrollment.enrolledAt)}</td>
                    <td className="px-5 py-4 text-right sm:px-6">
                      <Pill tone={progress.percent === 100 ? "success" : "primary"}>
                        {progress.percent === 100 ? "Completed" : "In progress"}
                      </Pill>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AppShell>
  );
}
