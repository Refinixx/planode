"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ExternalLink,
  FileText,
  MessageSquare,
  Pencil,
  Send,
  TrendingUp,
} from "lucide-react";
import { Avatar, EmptyState, Pill, inputClass } from "@/components/ui";
import { Select } from "@/components/ui/Select";
import { useDemo } from "@/lib/store";
import {
  cn,
  findLesson,
  formatDateTime,
  getCourse,
  getUser,
  timeAgo,
} from "@/lib/utils";

type Filter = "pending" | "graded" | "all";

export function GradingView({ scope }: { scope: "studio" | "admin" }) {
  const { state, currentUser, gradeSubmission, toast } = useDemo();
  const [filter, setFilter] = useState<Filter>("pending");
  const [courseFilter, setCourseFilter] = useState("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, { grade: string; feedback: string }>>({});

  if (!currentUser) return null;

  const myCourses =
    scope === "admin"
      ? state.courses
      : state.courses.filter((c) => c.tutorId === currentUser.id);
  const myCourseIds = new Set(myCourses.map((c) => c.id));

  const allSubs = state.submissions
    .filter((s) => myCourseIds.has(s.courseId))
    .sort((a, b) => {
      if (a.status !== b.status) return a.status === "submitted" ? -1 : 1;
      return b.submittedAt.localeCompare(a.submittedAt);
    });
  const pending = allSubs.filter((s) => s.status === "submitted");
  const graded = allSubs.filter((s) => s.status === "graded");
  const avgGrade =
    graded.length > 0 ? Math.round(graded.reduce((sum, s) => sum + (s.grade ?? 0), 0) / graded.length) : null;

  const visible = allSubs
    .filter((s) => (filter === "all" ? true : filter === "pending" ? s.status === "submitted" : s.status === "graded"))
    .filter((s) => courseFilter === "all" || s.courseId === courseFilter);

  const getDraft = (id: string, fallbackGrade?: number, fallbackFeedback?: string) =>
    drafts[id] ?? {
      grade: fallbackGrade !== undefined ? String(fallbackGrade) : "",
      feedback: fallbackFeedback ?? "",
    };

  const setDraftField = (id: string, field: "grade" | "feedback", value: string, fallbackGrade?: number, fallbackFeedback?: string) => {
    setDrafts((prev) => ({
      ...prev,
      [id]: { ...getDraft(id, fallbackGrade, fallbackFeedback), [field]: value },
    }));
  };

  const submitGrade = (id: string, fallbackGrade?: number, fallbackFeedback?: string) => {
    const draft = getDraft(id, fallbackGrade, fallbackFeedback);
    const grade = Number(draft.grade);
    if (draft.grade === "" || Number.isNaN(grade) || grade < 0 || grade > 100) {
      toast("Enter a grade between 0 and 100.", "error");
      return;
    }
    if (draft.feedback.trim().length < 8) {
      toast("Add a little feedback (at least 8 characters) so your student knows what to do next.", "error");
      return;
    }
    gradeSubmission(id, grade, draft.feedback);
    setDrafts((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setEditingId(null);
    toast("Grade and feedback sent to the learner.", "success");
  };

  const TABS: { key: Filter; label: string; count: number }[] = [
    { key: "pending", label: "Needs grading", count: pending.length },
    { key: "graded", label: "Graded", count: graded.length },
    { key: "all", label: "All submissions", count: allSubs.length },
  ];

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Assignments</p>
          <h1 className="font-display mt-1.5 text-3xl font-extrabold leading-tight text-ink sm:text-[36px]">
            {scope === "admin" ? "Assignments & grading" : "Grading & feedback"}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
            Read each submission, leave specific feedback and return a grade. Learners see your feedback instantly in their assignment page.
          </p>
        </div>
        <Link
          href={scope === "admin" ? "/admin/courses" : "/studio/courses"}
          className="inline-flex w-fit items-center gap-2 rounded-full border border-line bg-white px-5 py-3 text-sm font-bold text-ink transition hover:border-ink"
        >
          Manage courses
        </Link>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-[26px] border border-line bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-[#FFF3D6] text-[#8A5A00]"><Clock className="size-5" /></span>
            <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">Needs grading</span>
          </div>
          <p className="font-display mt-4 text-3xl font-extrabold leading-none text-ink">{pending.length}</p>
          <p className="mt-1.5 text-xs font-semibold text-muted">{pending.length === 0 ? "Inbox zero — nicely done." : "Students are waiting for feedback"}</p>
        </div>
        <div className="rounded-[26px] border border-line bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-mint-soft text-[#087A5B]"><CheckCircle2 className="size-5" /></span>
            <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">Graded</span>
          </div>
          <p className="font-display mt-4 text-3xl font-extrabold leading-none text-ink">{graded.length}</p>
          <p className="mt-1.5 text-xs font-semibold text-muted">Feedback delivered</p>
        </div>
        <div className="rounded-[26px] border border-line bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-primary-soft text-primary-deep"><TrendingUp className="size-5" /></span>
            <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">Average grade</span>
          </div>
          <p className="font-display mt-4 text-3xl font-extrabold leading-none text-ink">{avgGrade !== null ? `${avgGrade}%` : "—"}</p>
          <p className="mt-1.5 text-xs font-semibold text-muted">{graded.length > 0 ? `Across ${graded.length} graded submissions` : "Grade your first submission"}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar flex gap-2 overflow-x-auto rounded-full border border-line bg-white p-1.5 shadow-card">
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
        {myCourses.length > 1 && (
          <Select
            value={courseFilter}
            onChange={setCourseFilter}
            ariaLabel="Filter by course"
            variant="pill"
            align="right"
            className="w-full lg:w-[280px]"
            minPanelWidth={340}
            maxPanelWidth={380}
            options={[
              { value: "all", label: "All courses" },
              ...myCourses.map((c) => ({ value: c.id, label: c.title })),
            ]}
          />
        )}
      </div>

      {/* Submissions */}
      {visible.length === 0 ? (
        <EmptyState
          icon={<ClipboardCheck className="size-5" />}
          title={filter === "pending" ? "Inbox zero — no submissions waiting" : "Nothing in this view right now"}
          text={
            filter === "pending"
              ? "When a learner submits an assignment in one of your courses, it will appear here for feedback."
              : "Try another tab or course filter to see more submissions."
          }
          action={
            <button type="button" onClick={() => { setFilter("all"); setCourseFilter("all"); }} className="rounded-full bg-ink px-5 py-3 text-sm font-bold text-white">
              View all submissions
            </button>
          }
        />
      ) : (
        <div className="space-y-5">
          {visible.map((sub) => {
            const course = getCourse(state, sub.courseId);
            const student = getUser(state, sub.userId);
            const lesson = course ? findLesson(course, sub.lessonId)?.lesson : null;
            const isPending = sub.status === "submitted";
            const showForm = isPending || editingId === sub.id;
            const draft = getDraft(sub.id, sub.grade, sub.feedback);
            return (
              <article key={sub.id} className="overflow-hidden rounded-[28px] border border-line bg-white shadow-card">
                <div className="flex flex-col gap-4 border-b border-line bg-canvas/40 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar user={student} size={44} />
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-ink">{student?.name ?? "Learner"}</p>
                      <p className="truncate text-xs font-semibold text-muted">
                        {submittedOrGradedLabel(isPending, sub.submittedAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Pill tone={isPending ? "amber" : "success"}>
                      {isPending ? "Needs grading" : `Graded · ${sub.grade}/100`}
                    </Pill>
                    {course && (
                      <Link href={scope === "admin" ? `/admin/courses/${course.id}?tab=curriculum` : `/studio/courses/${course.id}`} className="text-[11px] font-bold text-primary transition hover:text-primary-deep">
                        {course.title}
                      </Link>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-0 lg:grid-cols-[minmax(0,1fr)_330px]">
                  {/* Submission */}
                  <div className="border-b border-line p-5 sm:p-6 lg:border-b-0 lg:border-r">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-primary">Submission</p>
                    <h2 className="font-display mt-1.5 text-xl font-extrabold leading-snug text-ink">
                      {lesson?.title ?? "Assignment"}
                    </h2>
                    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold text-muted">
                      <span className="inline-flex items-center gap-1.5"><FileText className="size-3.5" /> {lesson?.assignment?.submissionType === "text" ? "Written response" : lesson?.assignment?.submissionType === "file" ? "File upload" : "Write-up + link"}</span>
                      {lesson?.assignment && <><span>·</span><span>{lesson.assignment.points} points</span></>}
                      {lesson?.assignment?.dueDate && <><span>·</span><span>Due {lesson.assignment.dueDate}</span></>}
                    </div>

                    <div className="mt-4 rounded-[22px] bg-canvas/70 p-4 sm:p-5">
                      <p className="whitespace-pre-line text-sm leading-[1.8] text-ink-soft">{sub.text}</p>
                    </div>

                    {(sub.link || sub.fileName) && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {sub.link && (
                          <a href={sub.link} target="_blank" rel="noreferrer" className="inline-flex max-w-full items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-xs font-bold text-primary transition hover:border-primary">
                            <ExternalLink className="size-3.5 shrink-0" />
                            <span className="truncate">{sub.link.replace(/^https?:\/\//, "")}</span>
                          </a>
                        )}
                        {sub.fileName && (
                          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-xs font-bold text-ink-soft">
                            <FileText className="size-3.5" /> {sub.fileName}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Grade panel */}
                  <div className="flex flex-col bg-white p-5 sm:p-6">
                    {showForm ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          submitGrade(sub.id, sub.grade, sub.feedback);
                        }}
                        className="flex flex-1 flex-col"
                      >
                        <div className="flex items-center justify-between">
                          <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-primary">{isPending ? "Grade submission" : "Update grade"}</p>
                          <span className="text-[11px] font-semibold text-muted">out of 100</span>
                        </div>
                        <div className="mt-3 flex items-center gap-2">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={draft.grade}
                            onChange={(e) => setDraftField(sub.id, "grade", e.target.value, sub.grade, sub.feedback)}
                            placeholder="0–100"
                            aria-label="Grade out of 100"
                            className={cn(inputClass, "w-28 font-display text-lg font-extrabold")}
                          />
                          <span className="whitespace-nowrap pb-1 font-display text-lg font-extrabold text-muted">/ 100</span>
                        </div>
                        <label htmlFor={`feedback-${sub.id}`} className="mt-4 flex items-center gap-1.5 text-xs font-extrabold text-ink">
                          <MessageSquare className="size-3.5 text-primary" /> Feedback for the learner
                        </label>
                        <textarea
                          id={`feedback-${sub.id}`}
                          value={draft.feedback}
                          onChange={(e) => setDraftField(sub.id, "feedback", e.target.value, sub.grade, sub.feedback)}
                          rows={5}
                          placeholder="What worked well? What is the one thing that would make this stronger?"
                          className="mt-1.5 w-full flex-1 resize-y rounded-2xl border border-line bg-white px-4 py-3 text-sm leading-relaxed text-ink placeholder:text-muted focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
                        />
                        <div className="mt-4 flex flex-wrap gap-2">
                          <button type="submit" className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-white transition hover:bg-primary-deep">
                            <Send className="size-3.5" /> {isPending ? "Return grade" : "Update feedback"}
                          </button>
                          {!isPending && (
                            <button type="button" onClick={() => setEditingId(null)} className="rounded-full border border-line px-4 py-3 text-sm font-bold text-ink-soft transition hover:border-ink">
                              Cancel
                            </button>
                          )}
                        </div>
                      </form>
                    ) : (
                      <div className="flex flex-1 flex-col">
                        <div className="flex items-center justify-between">
                          <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#087A5B]">Returned with feedback</p>
                          <span className="font-display text-3xl font-extrabold leading-none text-ink">
                            {sub.grade}<span className="text-sm font-bold text-muted">/100</span>
                          </span>
                        </div>
                        <div className="mt-4 rounded-2xl bg-mint-soft/70 p-4">
                          <p className="text-xs leading-relaxed text-[#075E48]">{sub.feedback}</p>
                        </div>
                        <p className="mt-3 text-[11px] font-semibold text-muted">
                          Graded {formatDateTime(sub.gradedAt ?? sub.submittedAt, { year: false })}
                        </p>
                        <button
                          type="button"
                          onClick={() => setEditingId(sub.id)}
                          className="mt-auto inline-flex items-center justify-center gap-2 rounded-full border border-line px-4 py-2.5 pt-2.5 text-xs font-bold text-ink-soft transition hover:border-ink hover:text-ink"
                        >
                          <Pencil className="size-3.5" /> Edit grade & feedback
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

function submittedOrGradedLabel(isPending: boolean, submittedAt: string) {
  const when = timeAgo(submittedAt);
  return isPending ? `Submitted ${when} · waiting for feedback` : `Submitted ${when}`;
}
