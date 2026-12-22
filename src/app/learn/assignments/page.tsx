"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileCheck2,
  ListChecks,
  MessageSquare,
} from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { EmptyState, Pill } from "@/components/ui";
import { useDemo } from "@/lib/store";
import {
  courseAssignments,
  formatDate,
  getCourse,
  getInstitution,
  hasCourseAccess,
} from "@/lib/utils";
import { cn } from "@/lib/utils";

type Filter = "all" | "todo" | "submitted" | "graded";

export default function LearnAssignmentsPage() {
  const { state, currentUser } = useDemo();
  const [filter, setFilter] = useState<Filter>("all");
  if (!currentUser) return null;

  const rows = state.enrollments
    .filter((e) => e.userId === currentUser.id)
    .flatMap((enrollment) => {
      const course = getCourse(state, enrollment.courseId);
      if (!course) return [];
      return courseAssignments(course).map(({ lesson, assignment, module }) => {
        const submission = state.submissions.find(
          (s) => s.userId === currentUser.id && s.courseId === course.id && s.lessonId === lesson.id,
        );
        return { course, lesson, assignment, module, submission };
      });
    })
    .sort((a, b) => {
      const rank = (r: typeof a) => (r.submission?.status === "graded" ? "2" : r.submission ? "1" : "0");
      return rank(a).localeCompare(rank(b)) || (a.assignment.dueDate ?? "9999").localeCompare(b.assignment.dueDate ?? "9999");
    });

  const todo = rows.filter((r) => !r.submission);
  const submitted = rows.filter((r) => r.submission?.status === "submitted");
  const graded = rows.filter((r) => r.submission?.status === "graded");
  const avgGrade = graded.length > 0 ? Math.round(graded.reduce((s, r) => s + (r.submission?.grade ?? 0), 0) / graded.length) : null;

  const visible = rows.filter((r) => {
    if (filter === "todo") return !r.submission;
    if (filter === "submitted") return r.submission?.status === "submitted";
    if (filter === "graded") return r.submission?.status === "graded";
    return true;
  });

  const TABS: { key: Filter; label: string; count: number }[] = [
    { key: "all", label: "All", count: rows.length },
    { key: "todo", label: "To do", count: todo.length },
    { key: "submitted", label: "Submitted", count: submitted.length },
    { key: "graded", label: "Graded", count: graded.length },
  ];

  const recommended = state.courses
    .filter((c) => c.status === "published" && !state.enrollments.some((e) => e.userId === currentUser.id && e.courseId === c.id) && courseAssignments(c).length > 0 && hasCourseAccess(state, c, currentUser.id))
    .slice(0, 2);

  return (
    <AppShell workspace="learn">
      <div className="mb-6">
        <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Projects & feedback</p>
        <h1 className="font-display mt-1.5 text-3xl font-extrabold leading-tight text-ink sm:text-[36px]">Assignments</h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
          Every assignment is a chance to turn theory into proof. Submit your work, get specific feedback from your tutor and build a portfolio as you go.
        </p>
      </div>

      {/* Summary */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "To do", value: todo.length, hint: "Not submitted yet", icon: ClipboardCheck, bg: "bg-[#FFF3D6]", fg: "text-[#8A5A00]" },
          { label: "In review", value: submitted.length, hint: "Waiting for your tutor", icon: Clock, bg: "bg-[#E6F4FF]", fg: "text-[#0B63A8]" },
          { label: "Graded", value: graded.length, hint: "Feedback is ready", icon: CheckCircle2, bg: "bg-mint-soft", fg: "text-[#087A5B]" },
          { label: "Average grade", value: avgGrade !== null ? `${avgGrade}%` : "—", hint: graded.length > 0 ? `Across ${graded.length} graded` : "No grades yet", icon: FileCheck2, bg: "bg-primary-soft", fg: "text-primary-deep" },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="rounded-[26px] border border-line bg-white p-5 shadow-card">
              <div className="flex items-center justify-between">
                <span className={`inline-flex size-11 items-center justify-center rounded-2xl ${s.bg} ${s.fg}`}>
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

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_310px]">
        <div className="min-w-0">
          <div className="no-scrollbar mb-5 flex gap-2 overflow-x-auto rounded-full border border-line bg-white p-1.5 shadow-card">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setFilter(t.key)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition",
                  filter === t.key ? "bg-ink text-white shadow-sm" : "text-ink-soft hover:bg-canvas hover:text-ink",
                )}
              >
                {t.label}
                <span className={cn("inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-extrabold", filter === t.key ? "bg-white/15 text-white" : "bg-canvas text-muted")}>
                  {t.count}
                </span>
              </button>
            ))}
          </div>

          {visible.length === 0 ? (
            <EmptyState
              icon={<ClipboardCheck className="size-5" />}
              title={rows.length === 0 ? "No assignments in your courses yet" : "Nothing in this view right now"}
              text={
                rows.length === 0
                  ? "Once you enroll in a course with graded projects, they will show up here with due dates and feedback."
                  : "Try another tab to see the rest of your assignments."
              }
              action={
                rows.length === 0 ? (
                  <Link href="/courses" className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white">
                    Explore courses <ArrowRight className="size-4" />
                  </Link>
                ) : (
                  <button type="button" onClick={() => setFilter("all")} className="rounded-full bg-ink px-5 py-3 text-sm font-bold text-white">
                    View all assignments
                  </button>
                )
              }
            />
          ) : (
            <div className="space-y-4">
              {visible.map(({ course, lesson, assignment, module, submission }) => {
                const institution = getInstitution(state, course.institutionId);
                const status = submission?.status === "graded" ? "graded" : submission ? "submitted" : "todo";
                return (
                  <article key={`${course.id}-${lesson.id}`} className="card-lift rounded-[28px] border border-line bg-white p-5 shadow-card sm:p-6">
                    <div className="flex flex-col gap-5 sm:flex-row">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={course.cover} alt="" className="hidden h-[92px] w-[122px] shrink-0 rounded-2xl object-cover sm:block" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Pill tone={status === "graded" ? "success" : status === "submitted" ? "sky" : "amber"}>
                            {status === "graded" ? "Graded" : status === "submitted" ? "Submitted · in review" : "To do"}
                          </Pill>
                          <span className="text-[11px] font-semibold text-muted">{institution?.name} · {module.title}</span>
                        </div>
                        <h2 className="font-display mt-2.5 text-balance text-xl font-extrabold leading-snug text-ink">
                          <Link href={`/learn/courses/${course.slug}?lesson=${lesson.id}`} className="transition hover:text-primary-deep">
                            {lesson.title}
                          </Link>
                        </h2>
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-soft">{assignment.brief}</p>

                        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-semibold text-muted">
                          <span className="inline-flex items-center gap-1.5"><ClipboardCheck className="size-3.5 text-primary" /> {course.title}</span>
                          <span className="inline-flex items-center gap-1.5"><ListChecks className="size-3.5 text-primary" /> {assignment.points} points</span>
                          {assignment.dueDate && (
                            <span className="inline-flex items-center gap-1.5"><Clock className="size-3.5 text-primary" /> Due {formatDate(assignment.dueDate)}</span>
                          )}
                          {submission?.status === "graded" && (
                            <span className="inline-flex items-center gap-1.5 font-extrabold text-[#087A5B]"><CheckCircle2 className="size-3.5" /> Score {submission.grade}/100</span>
                          )}
                        </div>

                        {submission?.status === "graded" && submission.feedback && (
                          <div className="mt-4 rounded-2xl bg-canvas px-4 py-3">
                            <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted"><MessageSquare className="size-3.5" /> Tutor feedback</p>
                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-soft">{submission.feedback}</p>
                          </div>
                        )}

                        <div className="mt-5 flex flex-wrap items-center gap-3">
                          <Link
                            href={`/learn/courses/${course.slug}?lesson=${lesson.id}`}
                            className="group inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-white transition hover:bg-primary-deep"
                          >
                            {status === "todo" ? "Open assignment" : status === "submitted" ? "View submission" : "Review feedback"}
                            <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" />
                          </Link>
                          <Link href={`/learn/courses/${course.slug}`} className="text-xs font-extrabold text-ink-soft transition hover:text-primary">
                            Go to course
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

        <aside className="space-y-5 xl:sticky xl:top-24">
          <div className="rounded-[28px] border border-line bg-white p-5 shadow-card">
            <h3 className="font-display text-lg font-extrabold text-ink">How grading works</h3>
            <div className="mt-4 space-y-4">
              {[
                { n: "01", t: "Submit your work", d: "Write your response and add a link to a prototype, doc or repo." },
                { n: "02", t: "Your tutor reviews", d: "Submissions land in the tutor studio for feedback against the brief." },
                { n: "03", t: "Unlock your certificate", d: "Complete every required lesson and assignment to graduate." },
              ].map((step) => (
                <div key={step.n} className="flex gap-3">
                  <span className="font-display text-lg font-extrabold text-line-strong">{step.n}</span>
                  <div>
                    <p className="text-sm font-extrabold text-ink">{step.t}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted">{step.d}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {recommended.length > 0 && (
            <div className="rounded-[28px] bg-[#FFE9DA] p-5">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#B23A17]">Included with your plan</p>
              <h3 className="font-display mt-2 text-lg font-extrabold leading-tight text-ink">Projects waiting for you.</h3>
              <div className="mt-4 space-y-3">
                {recommended.map((c) => (
                  <Link key={c.id} href={`/courses/${c.slug}`} className="group flex items-center gap-3 rounded-2xl bg-white/85 p-3 transition hover:bg-white">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={c.cover} alt="" className="size-11 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-xs font-extrabold leading-snug text-ink">{c.title}</p>
                      <p className="mt-0.5 text-[10px] font-semibold text-muted">{courseAssignments(c).length} assignment{courseAssignments(c).length === 1 ? "" : "s"} · {c.durationWeeks} weeks</p>
                    </div>
                    <ArrowUpRight className="size-4 shrink-0 text-muted transition group-hover:text-primary" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </AppShell>
  );
}
