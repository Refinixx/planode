"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  ClipboardCheck,
  Clock,
  Eye,
  FileText,
  Globe2,
  Info,
  Layers,
  ListChecks,
  Pencil,
  Play,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Upload,
  Users,
  Video,
  X,
  type LucideIcon,
} from "lucide-react";
import { EmptyState, FieldLabel, Modal, Pill, inputClass } from "@/components/ui";
import { Select } from "@/components/ui/Select";
import { CATEGORY_META } from "@/lib/seed";
import { useDemo } from "@/lib/store";
import type { AssignmentInfo, Course, CourseStatus, Lesson, LessonType, Module, QuizQuestion } from "@/lib/types";
import {
  canManageCourse,
  cn,
  courseLessons,
  courseMinutes,
  formatDuration,
  money,
  slugify,
  uid,
} from "@/lib/utils";

const LESSON_META: Record<LessonType, { label: string; icon: LucideIcon; bg: string; fg: string }> = {
  video: { label: "Video", icon: Play, bg: "bg-primary-soft", fg: "text-primary-deep" },
  reading: { label: "Reading", icon: FileText, bg: "bg-[#E6F4FF]", fg: "text-[#0B63A8]" },
  quiz: { label: "Quiz", icon: ListChecks, bg: "bg-[#FFE9F2]", fg: "text-[#B02A65]" },
  assignment: { label: "Assignment", icon: ClipboardCheck, bg: "bg-[#FFF3D6]", fg: "text-[#8A5A00]" },
  live: { label: "Live class", icon: Video, bg: "bg-mint-soft", fg: "text-[#087A5B]" },
};

const COVER_OPTIONS = [
  { src: "/images/design.jpg", label: "Design" },
  { src: "/images/ux.jpg", label: "UX" },
  { src: "/images/data.jpg", label: "Data" },
  { src: "/images/ai.jpg", label: "AI" },
  { src: "/images/sql.jpg", label: "SQL" },
  { src: "/images/frontend.jpg", label: "Code" },
  { src: "/images/marketing.jpg", label: "Marketing" },
  { src: "/images/finance.jpg", label: "Finance" },
  { src: "/images/health.jpg", label: "Health" },
  { src: "/images/climate.jpg", label: "Climate" },
];

function moveItem<T>(arr: T[], index: number, delta: number): T[] {
  const target = index + delta;
  if (target < 0 || target >= arr.length) return arr;
  const copy = [...arr];
  [copy[index], copy[target]] = [copy[target], copy[index]];
  return copy;
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn("relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition", checked ? "bg-primary" : "bg-line-strong")}
    >
      <span className={cn("inline-block size-[18px] rounded-full bg-white shadow-sm transition", checked ? "translate-x-[22px]" : "translate-x-[3px]")} />
    </button>
  );
}

function blankQuestion(): QuizQuestion {
  return { id: uid("q"), prompt: "", options: ["", "", "", ""], correctIndex: 0, explanation: "" };
}

function linesToArray(text: string) {
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

// ============================== LESSON EDITOR MODAL ==============================
function LessonEditorModal({
  moduleId,
  moduleTitle,
  lesson,
  onClose,
  onSave,
}: {
  moduleId: string;
  moduleTitle: string;
  lesson: Lesson | null;
  onClose: () => void;
  onSave: (moduleId: string, lesson: Lesson) => void;
}) {
  const { toast } = useDemo();
  const [title, setTitle] = useState(lesson?.title ?? "");
  const [type, setType] = useState<LessonType>(lesson?.type ?? "video");
  const [durationMin, setDurationMin] = useState(String(lesson?.durationMin ?? 10));
  const [preview, setPreview] = useState(Boolean(lesson?.preview));
  const [summary, setSummary] = useState(lesson?.summary ?? "");
  const [keyPointsText, setKeyPointsText] = useState((lesson?.keyPoints ?? []).join("\n"));
  const [bodyText, setBodyText] = useState((lesson?.body ?? []).join("\n\n"));
  const [videoFile, setVideoFile] = useState(lesson?.videoFile ?? "");
  const [questions, setQuestions] = useState<QuizQuestion[]>(
    lesson?.quiz && lesson.quiz.length > 0 ? lesson.quiz : [blankQuestion()],
  );
  const [assignment, setAssignment] = useState<AssignmentInfo>(
    lesson?.assignment ?? { brief: "", points: 100, dueDate: "", submissionType: "text-link" },
  );

  const updateQuestion = (qi: number, patch: Partial<QuizQuestion>) => {
    setQuestions((prev) => prev.map((q, i) => (i === qi ? { ...q, ...patch } : q)));
  };
  const updateOption = (qi: number, oi: number, value: string) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === qi ? { ...q, options: q.options.map((o, j) => (j === oi ? value : o)) } : q)),
    );
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3) {
      toast("Give the lesson a title with at least 3 characters.", "error");
      return;
    }
    const minutes = Math.max(1, Math.min(600, Math.round(Number(durationMin) || 1)));
    const base: Lesson = {
      id: lesson?.id ?? uid("lesson"),
      title: title.trim(),
      type,
      durationMin: minutes,
      preview,
    };
    if (summary.trim()) base.summary = summary.trim();

    if (type === "video") {
      if (videoFile.trim()) base.videoFile = videoFile.trim();
      const points = linesToArray(keyPointsText);
      if (points.length > 0) base.keyPoints = points;
    } else if (type === "reading") {
      const paragraphs = bodyText
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean);
      if (paragraphs.length === 0) {
        toast("Add at least one paragraph of reading content.", "error");
        return;
      }
      base.body = paragraphs;
      const points = linesToArray(keyPointsText);
      if (points.length > 0) base.keyPoints = points;
    } else if (type === "quiz") {
      const cleaned = questions
        .map((q) => ({
          ...q,
          prompt: q.prompt.trim(),
          options: q.options.map((o, i) => o.trim() || `Option ${String.fromCharCode(65 + i)}`),
          correctIndex: Math.max(0, Math.min(3, q.correctIndex)),
          explanation: q.explanation?.trim() || undefined,
        }))
        .filter((q) => q.prompt.length > 0);
      if (cleaned.length === 0) {
        toast("Add at least one question with a prompt.", "error");
        return;
      }
      base.quiz = cleaned;
    } else if (type === "assignment") {
      if (assignment.brief.trim().length < 20) {
        toast("Write a clearer brief (at least 20 characters).", "error");
        return;
      }
      base.assignment = {
        brief: assignment.brief.trim(),
        points: Math.max(1, Math.round(Number(assignment.points) || 100)),
        dueDate: assignment.dueDate?.trim() || undefined,
        submissionType: assignment.submissionType,
      };
    } else if (type === "live") {
      if (summary.trim().length < 10) base.summary = "Join this live session with your mentor and cohort.";
    }

    onSave(moduleId, base);
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={lesson ? "Edit lesson" : "Add a lesson"}
      description={`${moduleTitle} · ${LESSON_META[type].label.toLowerCase()}`}
      size="lg"
    >
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_170px]">
          <div>
            <FieldLabel htmlFor="lesson-title">Lesson title</FieldLabel>
            <input
              id="lesson-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Mapping the problem space"
              className={inputClass}
              autoFocus
            />
          </div>
          <div>
            <FieldLabel htmlFor="lesson-type">Lesson type</FieldLabel>
            <Select
              id="lesson-type"
              value={type}
              onChange={(next) => setType(next as LessonType)}
              ariaLabel="Lesson type"
              options={(Object.keys(LESSON_META) as LessonType[]).map((t) => ({
                value: t,
                label: LESSON_META[t].label,
              }))}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[170px_1fr]">
          <div>
            <FieldLabel htmlFor="lesson-duration" hint="minutes">Duration</FieldLabel>
            <input
              id="lesson-duration"
              type="number"
              min={1}
              max={600}
              value={durationMin}
              onChange={(e) => setDurationMin(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="flex items-end">
            <div className="flex w-full items-center justify-between gap-4 rounded-2xl border border-line bg-canvas/60 px-4 py-3">
              <div>
                <p className="text-sm font-extrabold text-ink">Free preview lesson</p>
                <p className="text-[11px] font-semibold text-muted">Visible to visitors before they enroll</p>
              </div>
              <Toggle checked={preview} onChange={setPreview} label="Free preview lesson" />
            </div>
          </div>
        </div>

        <div>
          <FieldLabel htmlFor="lesson-summary" hint="Shown under the lesson">Summary</FieldLabel>
          <textarea
            id="lesson-summary"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            rows={2}
            placeholder="One or two sentences describing what this lesson covers."
            className="w-full resize-none rounded-2xl border border-line bg-white px-4 py-3 text-sm font-medium leading-relaxed text-ink placeholder:text-muted focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
          />
        </div>

        {type === "video" && (
          <div className="space-y-4 rounded-[22px] bg-canvas/70 p-4">
            <div>
              <FieldLabel>Prerecorded video</FieldLabel>
              <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-line-strong bg-white px-4 py-5 text-center transition hover:border-primary">
                <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-primary-soft text-primary-deep">
                  <Upload className="size-5" />
                </span>
                <span className="text-sm font-extrabold text-ink">{videoFile ? "Replace recording" : "Upload a recording"}</span>
                <span className="max-w-md text-[11px] font-semibold leading-relaxed text-muted">
                  MP4, MOV or WebM. In this demo the file name is stored locally; production uploads go to private storage and stream through Mux / Cloudflare Stream.
                </span>
                <input
                  type="file"
                  accept="video/*"
                  className="sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      setVideoFile(f.name);
                      toast(`“${f.name}” selected for upload (demo).`, "success");
                    }
                  }}
                />
              </label>
              {videoFile && (
                <div className="mt-2 flex items-center justify-between gap-3 rounded-2xl bg-white px-4 py-2.5">
                  <span className="inline-flex min-w-0 items-center gap-2 text-xs font-bold text-ink">
                    <Video className="size-4 shrink-0 text-primary" />
                    <span className="truncate">{videoFile}</span>
                  </span>
                  <button type="button" onClick={() => setVideoFile("")} className="inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-line text-muted hover:text-ink" aria-label="Remove video file">
                    <X className="size-3.5" />
                  </button>
                </div>
              )}
            </div>
            <div>
              <FieldLabel htmlFor="lesson-keypoints" hint="one per line">Key takeaways</FieldLabel>
              <textarea
                id="lesson-keypoints"
                value={keyPointsText}
                onChange={(e) => setKeyPointsText(e.target.value)}
                rows={3}
                placeholder={"Ask about real past behaviour\nFive interviews beat fifty surveys"}
                className="w-full resize-y rounded-2xl border border-line bg-white px-4 py-3 text-sm font-medium leading-relaxed text-ink placeholder:text-muted focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
              />
            </div>
          </div>
        )}

        {type === "reading" && (
          <div className="space-y-4 rounded-[22px] bg-canvas/70 p-4">
            <div>
              <FieldLabel htmlFor="lesson-body" hint="blank line = new paragraph">Reading content</FieldLabel>
              <textarea
                id="lesson-body"
                value={bodyText}
                onChange={(e) => setBodyText(e.target.value)}
                rows={7}
                placeholder={"Write the first paragraph…\n\nWrite the second paragraph…"}
                className="w-full resize-y rounded-2xl border border-line bg-white px-4 py-3 text-sm font-medium leading-[1.8] text-ink placeholder:text-muted focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
              />
            </div>
            <div>
              <FieldLabel htmlFor="lesson-keypoints-r" hint="one per line">Key takeaways</FieldLabel>
              <textarea
                id="lesson-keypoints-r"
                value={keyPointsText}
                onChange={(e) => setKeyPointsText(e.target.value)}
                rows={3}
                placeholder="Remember this…"
                className="w-full resize-y rounded-2xl border border-line bg-white px-4 py-3 text-sm font-medium leading-relaxed text-ink placeholder:text-muted focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
              />
            </div>
          </div>
        )}

        {type === "quiz" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <FieldLabel>Questions</FieldLabel>
              <span className="text-[11px] font-semibold text-muted">{questions.length} question{questions.length === 1 ? "" : "s"} · pass mark 70%</span>
            </div>
            {questions.map((q, qi) => (
              <div key={q.id} className="rounded-[22px] border border-line bg-canvas/60 p-4">
                <div className="flex items-start gap-2">
                  <span className="mt-2 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-primary-soft text-[11px] font-extrabold text-primary-deep">{qi + 1}</span>
                  <input
                    value={q.prompt}
                    onChange={(e) => updateQuestion(qi, { prompt: e.target.value })}
                    placeholder="Type the question…"
                    aria-label={`Question ${qi + 1}`}
                    className={inputClass}
                  />
                  {questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setQuestions((prev) => prev.filter((_, i) => i !== qi))}
                      aria-label="Remove question"
                      className="mt-1 inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-line bg-white text-muted transition hover:border-rose-200 hover:text-rose-600"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  )}
                </div>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {q.options.map((opt, oi) => (
                    <div key={oi} className="flex items-center gap-2 rounded-2xl border border-line bg-white px-3 py-2">
                      <button
                        type="button"
                        onClick={() => updateQuestion(qi, { correctIndex: oi })}
                        aria-label={`Mark option ${String.fromCharCode(65 + oi)} as correct`}
                        className={cn(
                          "inline-flex size-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-extrabold transition",
                          q.correctIndex === oi ? "border-mint bg-mint text-white" : "border-line-strong text-muted hover:border-mint",
                        )}
                      >
                        {q.correctIndex === oi ? <Check className="size-3.5" strokeWidth={3} /> : String.fromCharCode(65 + oi)}
                      </button>
                      <input
                        value={opt}
                        onChange={(e) => updateOption(qi, oi, e.target.value)}
                        placeholder={`Option ${String.fromCharCode(65 + oi)}`}
                        aria-label={`Option ${String.fromCharCode(65 + oi)}`}
                        className="min-w-0 flex-1 bg-transparent py-1 text-sm font-semibold text-ink placeholder:text-muted focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <span className="shrink-0 text-[10px] font-extrabold uppercase tracking-[0.1em] text-muted">Why</span>
                  <input
                    value={q.explanation ?? ""}
                    onChange={(e) => updateQuestion(qi, { explanation: e.target.value })}
                    placeholder="Explain why the correct answer is right (shown after checking)"
                    aria-label="Answer explanation"
                    className="min-w-0 flex-1 rounded-xl border border-line bg-white px-3 py-2 text-xs font-semibold text-ink placeholder:text-muted focus:border-primary focus:outline-none"
                  />
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setQuestions((prev) => [...prev, blankQuestion()])}
              className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-xs font-bold text-ink-soft transition hover:border-ink hover:text-ink"
            >
              <Plus className="size-3.5" /> Add another question
            </button>
          </div>
        )}

        {type === "assignment" && (
          <div className="space-y-4 rounded-[22px] bg-canvas/70 p-4">
            <div>
              <FieldLabel htmlFor="lesson-brief">Assignment brief</FieldLabel>
              <textarea
                id="lesson-brief"
                value={assignment.brief}
                onChange={(e) => setAssignment((prev) => ({ ...prev, brief: e.target.value }))}
                rows={4}
                placeholder="Explain what learners should submit and how it will be assessed."
                className="w-full resize-y rounded-2xl border border-line bg-white px-4 py-3 text-sm font-medium leading-relaxed text-ink placeholder:text-muted focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <FieldLabel htmlFor="lesson-points">Points</FieldLabel>
                <input
                  id="lesson-points"
                  type="number"
                  min={1}
                  value={assignment.points}
                  onChange={(e) => setAssignment((prev) => ({ ...prev, points: Number(e.target.value) }))}
                  className={inputClass}
                />
              </div>
              <div>
                <FieldLabel htmlFor="lesson-due">Due date</FieldLabel>
                <input
                  id="lesson-due"
                  type="date"
                  value={assignment.dueDate ?? ""}
                  onChange={(e) => setAssignment((prev) => ({ ...prev, dueDate: e.target.value }))}
                  className={inputClass}
                />
              </div>
              <div>
                <FieldLabel htmlFor="lesson-subtype">Submission type</FieldLabel>
                <Select
                  id="lesson-subtype"
                  value={assignment.submissionType}
                  onChange={(next) =>
                    setAssignment((prev) => ({
                      ...prev,
                      submissionType: next as AssignmentInfo["submissionType"],
                    }))
                  }
                  ariaLabel="Submission type"
                  options={[
                    { value: "text-link", label: "Write-up + link" },
                    { value: "text", label: "Written response" },
                    { value: "file", label: "File upload" },
                  ]}
                />
              </div>
            </div>
          </div>
        )}

        {type === "live" && (
          <div className="flex items-start gap-3 rounded-[22px] bg-mint-soft/60 p-4">
            <Info className="mt-0.5 size-5 shrink-0 text-[#087A5B]" />
            <p className="text-xs font-semibold leading-relaxed text-[#075E48]">
              This lesson will show learners the next live session scheduled for this course. Create the actual session — date, time, Google Meet or external link — from the <strong>Live classes</strong> page.
            </p>
          </div>
        )}

        <div className="flex flex-col-reverse gap-2.5 border-t border-line pt-4 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="inline-flex items-center justify-center rounded-full border border-line px-5 py-3 text-sm font-bold text-ink transition hover:border-ink">
            Cancel
          </button>
          <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-white transition hover:bg-primary-deep">
            <Save className="size-4" /> {lesson ? "Save lesson" : "Add lesson"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ============================== COURSE EDITOR ==============================
type EditorTab = "details" | "curriculum" | "pricing";
type Danger =
  | { type: "module"; moduleId: string; title: string }
  | { type: "lesson"; moduleId: string; lessonId: string; title: string }
  | { type: "course" }
  | null;

export function CourseEditor({
  courseId,
  workspace,
}: {
  courseId: string;
  workspace: "admin" | "studio";
}) {
  const router = useRouter();
  const { state, currentUser, hydrated, saveCourse, deleteCourse, toast } = useDemo();
  const course = state.courses.find((c) => c.id === courseId) ?? null;
  const [draft, setDraft] = useState<Course | null>(null);
  const [tab, setTab] = useState<EditorTab>("details");
  const [dirty, setDirty] = useState(false);
  const [skillsText, setSkillsText] = useState("");
  const [lessonModal, setLessonModal] = useState<{ moduleId: string; lesson: Lesson | null } | null>(null);
  const [danger, setDanger] = useState<Danger>(null);

  useEffect(() => {
    if (!hydrated) return;
    setDraft(course ?? null);
    setSkillsText(course?.skills.join(", ") ?? "");
    setDirty(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId, hydrated]);

  useEffect(() => {
    if (!hydrated || draft || !course) return;
    setDraft(course);
    setSkillsText(course.skills.join(", "));
  }, [hydrated, course, draft]);

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("tab");
    if (requested === "details" || requested === "curriculum" || requested === "pricing") {
      setTab(requested);
    }
  }, [courseId]);

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  if (!hydrated || (!draft && course)) {
    return (
      <div className="rounded-[28px] border border-line bg-white p-10 text-center shadow-card">
        <p className="text-sm font-semibold text-muted">Loading course editor…</p>
      </div>
    );
  }

  if (!course || !draft) {
    return (
      <EmptyState
        icon={<BookOpen className="size-5" />}
        title="Course not found"
        text="This course may have been deleted or the link is incomplete."
        action={
          <Link href={`/${workspace}/courses`} className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white">
            <ArrowLeft className="size-4" /> Back to courses
          </Link>
        }
      />
    );
  }

  if (!currentUser || !canManageCourse(state, course, currentUser.id)) {
    return (
      <EmptyState
        icon={<AlertTriangle className="size-5" />}
        title="You don't have access to this course"
        text="Only platform admins and the tutor who owns this course can edit it."
        action={
          <Link href={`/${workspace}/courses`} className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white">
            Back to my courses
          </Link>
        }
      />
    );
  }

  const d = draft;
  const lessons = courseLessons(d);
  const totalMinutes = courseMinutes(d);
  const actualEnrollments = state.enrollments.filter((e) => e.courseId === d.id).length;
  const tutorOptions = state.users.filter(
    (u) => u.role === "tutor" && (u.institutionId === d.institutionId || u.id === d.tutorId),
  );

  const update = (patch: Partial<Course>) => {
    setDraft((prev) => (prev ? { ...prev, ...patch } : prev));
    setDirty(true);
  };

  const normalize = (c: Course, statusOverride?: CourseStatus): Course => {
    let slug = slugify(c.slug || c.title) || c.id;
    if (state.courses.some((other) => other.id !== c.id && other.slug === slug)) {
      slug = `${slug}-${c.id.slice(0, 6)}`;
    }
    return {
      ...c,
      slug,
      title: c.title.trim(),
      subtitle: c.subtitle.trim(),
      description: c.description.trim(),
      outcomes: c.outcomes.map((o) => o.trim()).filter(Boolean),
      skills: c.skills.map((s) => s.trim()).filter(Boolean),
      certificateTitle: c.certificateTitle.trim(),
      price: Math.max(0, Math.round(Number(c.price) || 0)),
      durationWeeks: Math.max(1, Math.round(Number(c.durationWeeks) || 1)),
      hoursPerWeek: Math.max(1, Math.round(Number(c.hoursPerWeek) || 1)),
      status: statusOverride ?? c.status,
    };
  };

  const commit = (nextDraft: Course, message: string) => {
    saveCourse(nextDraft);
    setDraft(nextDraft);
    setDirty(false);
    toast(message, "success");
  };

  const handleSave = () => {
    if (d.title.trim().length < 3) {
      toast("Give your course a title with at least 3 characters.", "error");
      setTab("details");
      return;
    }
    if (!d.modules.some((m) => m.lessons.length > 0)) {
      toast("Add at least one lesson before saving the curriculum.", "error");
      setTab("curriculum");
      return;
    }
    const next = normalize(d, d.status);
    commit(next, d.status === "published" ? "Changes saved and live in the catalog." : "Draft saved.");
  };

  const togglePublish = () => {
    if (d.status === "published") {
      commit(normalize(d, "draft"), "Course unpublished and hidden from the catalog.");
      return;
    }
    if (d.title.trim().length < 3) {
      toast("Add a course title before publishing.", "error");
      setTab("details");
      return;
    }
    if (!d.modules.some((m) => m.lessons.length > 0)) {
      toast("Add at least one lesson before publishing.", "error");
      setTab("curriculum");
      return;
    }
    commit(normalize(d, "published"), "Course published — it's now live in the catalog.");
  };

  // ---------- curriculum helpers ----------
  const addModule = () => {
    const mod: Module = {
      id: uid("m"),
      title: "New module",
      summary: "What will learners achieve in this module?",
      lessons: [],
    };
    update({ modules: [...d.modules, mod] });
  };

  const updateModuleField = (moduleId: string, patch: Partial<Module>) => {
    update({ modules: d.modules.map((m) => (m.id === moduleId ? { ...m, ...patch } : m)) });
  };

  const reorderModule = (index: number, delta: number) => {
    update({ modules: moveItem(d.modules, index, delta) });
  };

  const reorderLesson = (moduleId: string, index: number, delta: number) => {
    update({
      modules: d.modules.map((m) =>
        m.id === moduleId ? { ...m, lessons: moveItem(m.lessons, index, delta) } : m,
      ),
    });
  };

  const saveLesson = (moduleId: string, lesson: Lesson) => {
    const exists = d.modules.some((m) => m.id === moduleId && m.lessons.some((l) => l.id === lesson.id));
    update({
      modules: d.modules.map((m) =>
        m.id === moduleId
          ? {
              ...m,
              lessons: exists
                ? m.lessons.map((l) => (l.id === lesson.id ? lesson : l))
                : [...m.lessons, lesson],
            }
          : m,
      ),
    });
    setLessonModal(null);
    toast(exists ? "Lesson updated. Remember to save your changes." : "Lesson added. Remember to save your changes.", "success");
  };

  const confirmDanger = () => {
    if (!danger) return;
    if (danger.type === "module") {
      update({ modules: d.modules.filter((m) => m.id !== danger.moduleId) });
      toast("Module removed.", "info");
    } else if (danger.type === "lesson") {
      update({
        modules: d.modules.map((m) =>
          m.id === danger.moduleId ? { ...m, lessons: m.lessons.filter((l) => l.id !== danger.lessonId) } : m,
        ),
      });
      toast("Lesson removed.", "info");
    } else if (danger.type === "course") {
      deleteCourse(d.id);
      toast("Course deleted.", "info");
      router.push(`/${workspace}/courses`);
      return;
    }
    setDanger(null);
  };

  const activeModule = lessonModal ? d.modules.find((m) => m.id === lessonModal.moduleId) : null;

  const checklist = [
    { ok: d.title.trim().length >= 3, label: "Course title is set" },
    { ok: d.subtitle.trim().length >= 12, label: "Subtitle explains the outcome" },
    { ok: d.description.trim().length >= 60, label: "Description is written" },
    { ok: d.outcomes.filter((o) => o.trim()).length >= 3, label: "At least 3 learning outcomes" },
    { ok: d.modules.length > 0 && d.modules.every((m) => m.title.trim() && m.lessons.length > 0), label: "Every module has lessons" },
    { ok: lessons.some(({ lesson }) => lesson.preview), label: "At least one preview lesson" },
    { ok: lessons.some(({ lesson }) => lesson.type === "assignment"), label: "At least one assignment" },
    { ok: Boolean(d.certificateTitle.trim()), label: "Certificate title is set" },
    { ok: d.status === "published", label: "Course is published" },
  ];
  const healthCount = checklist.filter((c) => c.ok).length;

  const tabs: { key: EditorTab; label: string; icon: LucideIcon }[] = [
    { key: "details", label: "Details", icon: BookOpen },
    { key: "curriculum", label: "Curriculum", icon: Layers },
    { key: "pricing", label: "Pricing & schedule", icon: CalendarDays },
  ];

  return (
    <div>
      {/* Top bar */}
      <div className="mb-6">
        <Link href={`/${workspace}/courses`} className="inline-flex items-center gap-1.5 text-xs font-extrabold text-ink-soft transition hover:text-primary">
          <ArrowLeft className="size-3.5" /> {workspace === "admin" ? "All courses" : "My courses"}
        </Link>
        <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Pill tone={d.status === "published" ? "success" : d.status === "review" ? "amber" : "neutral"}>
                {d.status === "published" ? "Published" : d.status === "review" ? "In review" : "Draft"}
              </Pill>
              <Pill tone="neutral">{d.category}</Pill>
              <Pill tone="neutral">{d.mode === "self-paced" ? "Self-paced" : d.mode === "hybrid" ? "Hybrid" : "Live cohort"}</Pill>
              {dirty && <Pill tone="amber">Unsaved changes</Pill>}
            </div>
            <h1 className="font-display mt-2.5 line-clamp-1 text-2xl font-extrabold leading-tight text-ink sm:text-3xl">
              {d.title || "Untitled course"}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/courses/${d.slug}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-4 py-2.5 text-xs font-bold text-ink-soft transition hover:border-ink hover:text-ink"
            >
              <Eye className="size-3.5" /> View page
            </Link>
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-xs font-bold text-ink transition hover:border-ink"
            >
              <Save className="size-3.5" /> Save changes
            </button>
            <button
              type="button"
              onClick={togglePublish}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold transition",
                d.status === "published"
                  ? "border border-line bg-white text-ink-soft hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                  : "bg-primary text-white shadow-[0_8px_18px_-14px_rgba(91,75,255,0.4)] hover:bg-primary-deep",
              )}
            >
              {d.status === "published" ? (
                <>
                  <X className="size-3.5" /> Unpublish
                </>
              ) : (
                <>
                  <Globe2 className="size-3.5" /> Publish course
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          {/* Tabs */}
          <div className="no-scrollbar mb-5 flex gap-2 overflow-x-auto rounded-full border border-line bg-white p-1.5 shadow-card">
            {tabs.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTab(t.key)}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition",
                    tab === t.key ? "bg-ink text-white shadow-sm" : "text-ink-soft hover:bg-canvas hover:text-ink",
                  )}
                >
                  <Icon className="size-4" /> {t.label}
                </button>
              );
            })}
          </div>

          {/* ============ DETAILS TAB ============ */}
          {tab === "details" && (
            <div className="space-y-6">
              <section className="rounded-[28px] border border-line bg-white p-6 shadow-card sm:p-7">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary-deep"><BookOpen className="size-4" /></span>
                  <div>
                    <h2 className="font-display text-xl font-extrabold text-ink">Course basics</h2>
                    <p className="text-xs font-semibold text-muted">What learners see first in the catalog and on the course page.</p>
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  <div>
                    <FieldLabel htmlFor="ed-title">Course title</FieldLabel>
                    <input
                      id="ed-title"
                      value={d.title}
                      onChange={(e) => update({ title: e.target.value })}
                      placeholder="e.g. Product Design Sprint: From Idea to Prototype"
                      className={inputClass}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_1fr]">
                    <div>
                      <FieldLabel htmlFor="ed-subtitle">Subtitle</FieldLabel>
                      <input
                        id="ed-subtitle"
                        value={d.subtitle}
                        onChange={(e) => update({ subtitle: e.target.value })}
                        placeholder="A one-line promise of the outcome"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <FieldLabel htmlFor="ed-slug" hint="public URL">Slug</FieldLabel>
                      <div className="flex items-center rounded-2xl border border-line bg-canvas/50 pl-4 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10">
                        <span className="shrink-0 text-xs font-bold text-muted">/courses/</span>
                        <input
                          id="ed-slug"
                          value={d.slug}
                          onChange={(e) => update({ slug: e.target.value })}
                          placeholder="course-slug"
                          className="min-w-0 flex-1 bg-transparent px-1 py-3 text-sm font-semibold text-ink focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <FieldLabel htmlFor="ed-desc" hint={`${d.description.length} characters`}>Description</FieldLabel>
                    <textarea
                      id="ed-desc"
                      value={d.description}
                      onChange={(e) => update({ description: e.target.value })}
                      rows={5}
                      placeholder="Describe the transformation: who this is for, what they will build and why it matters."
                      className="w-full resize-y rounded-2xl border border-line bg-white px-4 py-3 text-sm font-medium leading-[1.75] text-ink placeholder:text-muted focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <FieldLabel htmlFor="ed-institution">Offering institution</FieldLabel>
                      <Select
                        id="ed-institution"
                        value={d.institutionId}
                        onChange={(next) => {
                          const inst = state.institutions.find((i) => i.id === next);
                          update({
                            institutionId: next,
                            accent: inst?.accent ?? d.accent,
                          });
                        }}
                        ariaLabel="Offering institution"
                        options={state.institutions.map((inst) => ({ value: inst.id, label: inst.name }))}
                      />
                    </div>
                    <div>
                      <FieldLabel htmlFor="ed-tutor">Instructor</FieldLabel>
                      <Select
                        id="ed-tutor"
                        value={d.tutorId}
                        onChange={(next) => update({ tutorId: next })}
                        ariaLabel="Instructor"
                        options={tutorOptions.map((t) => ({ value: t.id, label: t.name }))}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <FieldLabel htmlFor="ed-category">Subject</FieldLabel>
                      <Select
                        id="ed-category"
                        value={d.category}
                        onChange={(next) => update({ category: next })}
                        ariaLabel="Subject"
                        options={[
                          ...Object.keys(CATEGORY_META),
                          ...(!CATEGORY_META[d.category] ? [d.category] : []),
                        ]}
                      />
                    </div>
                    <div>
                      <FieldLabel htmlFor="ed-level">Level</FieldLabel>
                      <Select
                        id="ed-level"
                        value={d.level}
                        onChange={(next) => update({ level: next as Course["level"] })}
                        ariaLabel="Level"
                        options={["Beginner", "Intermediate", "Advanced"]}
                      />
                    </div>
                    <div>
                      <FieldLabel htmlFor="ed-language">Language</FieldLabel>
                      <input
                        id="ed-language"
                        value={d.language}
                        onChange={(e) => update({ language: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 rounded-2xl bg-canvas/70 px-4 py-3.5">
                    <div>
                      <p className="text-sm font-extrabold text-ink">Feature this course</p>
                      <p className="mt-0.5 text-xs font-semibold text-muted">Featured courses appear in the homepage spotlight.</p>
                    </div>
                    <Toggle checked={d.featured} onChange={(v) => update({ featured: v })} label="Feature this course" />
                  </div>
                </div>
              </section>

              {/* Outcomes & skills */}
              <section className="rounded-[28px] border border-line bg-white p-6 shadow-card sm:p-7">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex size-9 items-center justify-center rounded-xl bg-mint-soft text-[#087A5B]"><Sparkles className="size-4" /></span>
                  <div>
                    <h2 className="font-display text-xl font-extrabold text-ink">Outcomes & skills</h2>
                    <p className="text-xs font-semibold text-muted">The promises on your course page. Be specific and practical.</p>
                  </div>
                </div>
                <div className="mt-5 space-y-2.5">
                  {d.outcomes.map((outcome, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-mint-soft text-[#087A5B]">
                        <Check className="size-3.5" strokeWidth={3} />
                      </span>
                      <input
                        value={outcome}
                        onChange={(e) =>
                          update({ outcomes: d.outcomes.map((o, idx) => (idx === i ? e.target.value : o)) })
                        }
                        placeholder={`e.g. ${i === 0 ? "Run a five-day design sprint from problem to prototype" : "Add another outcome"}`}
                        aria-label={`Learning outcome ${i + 1}`}
                        className="min-w-0 flex-1 rounded-2xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-ink placeholder:text-muted focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
                      />
                      <button
                        type="button"
                        onClick={() => update({ outcomes: d.outcomes.filter((_, idx) => idx !== i) })}
                        aria-label="Remove outcome"
                        className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-line text-muted transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => update({ outcomes: [...d.outcomes, ""] })}
                  className="mt-3 inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-xs font-bold text-ink-soft transition hover:border-ink hover:text-ink"
                >
                  <Plus className="size-3.5" /> Add outcome
                </button>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <FieldLabel htmlFor="ed-skills" hint="comma separated">Skills learners gain</FieldLabel>
                    <input
                      id="ed-skills"
                      value={skillsText}
                      onChange={(e) => {
                        setSkillsText(e.target.value);
                        update({ skills: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) });
                      }}
                      placeholder="Design thinking, User research, Prototyping"
                      className={inputClass}
                    />
                    {d.skills.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {d.skills.map((s) => (
                          <span key={s} className="rounded-full bg-canvas px-2.5 py-1 text-[11px] font-bold text-ink-soft">{s}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <FieldLabel htmlFor="ed-certificate">Certificate title</FieldLabel>
                    <div className="relative">
                      <Award className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
                      <input
                        id="ed-certificate"
                        value={d.certificateTitle}
                        onChange={(e) => update({ certificateTitle: e.target.value })}
                        placeholder="Certificate in …"
                        className={cn(inputClass, "pl-11")}
                      />
                    </div>
                    <p className="mt-1.5 text-[11px] font-semibold text-muted">Appears on the verified certificate issued by {state.institutions.find((i) => i.id === d.institutionId)?.name}.</p>
                  </div>
                </div>
              </section>

              {/* Cover */}
              <section className="rounded-[28px] border border-line bg-white p-6 shadow-card sm:p-7">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex size-9 items-center justify-center rounded-xl bg-[#FFF3D6] text-[#8A5A00]"><Eye className="size-4" /></span>
                  <div>
                    <h2 className="font-display text-xl font-extrabold text-ink">Cover & branding</h2>
                    <p className="text-xs font-semibold text-muted">Pick a cover from the demo library and set the accent colour.</p>
                  </div>
                </div>
                <div className="mt-5 grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                  {COVER_OPTIONS.map((cover) => (
                    <button
                      key={cover.src}
                      type="button"
                      onClick={() => update({ cover: cover.src })}
                      className={cn(
                        "group relative aspect-[4/3] overflow-hidden rounded-2xl border-2 transition",
                        d.cover === cover.src ? "border-primary ring-4 ring-primary/10" : "border-transparent hover:border-line-strong",
                      )}
                      aria-label={`Use ${cover.label} cover`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={cover.src} alt="" className="h-full w-full object-cover" />
                      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/70 to-transparent px-2 pb-1.5 pt-5 text-left text-[10px] font-extrabold text-white">{cover.label}</span>
                      {d.cover === cover.src && (
                        <span className="absolute right-1.5 top-1.5 inline-flex size-5 items-center justify-center rounded-full bg-primary text-white">
                          <Check className="size-3" strokeWidth={3} />
                        </span>
                      )}
                    </button>
                  ))}
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-5">
                  <label className="flex items-center gap-2.5 text-xs font-bold text-ink">
                    Accent colour
                    <input
                      type="color"
                      value={d.accent}
                      onChange={(e) => update({ accent: e.target.value })}
                      className="h-9 w-14 cursor-pointer rounded-xl border border-line bg-white p-1"
                      aria-label="Accent colour"
                    />
                    <span className="font-mono text-[11px] font-semibold uppercase text-muted">{d.accent}</span>
                  </label>
                  <span className="text-[11px] font-semibold text-muted">Used for category tags, certificate accents and detail highlights.</span>
                </div>
              </section>

              {workspace === "admin" && (
                <section className="rounded-[28px] border border-rose-200 bg-rose-50/60 p-6">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h2 className="font-display text-lg font-extrabold text-rose-700">Danger zone</h2>
                      <p className="mt-1 text-xs font-semibold leading-relaxed text-rose-700/70">
                        Deleting this course removes its lessons, live sessions and enrollments from the demo campus. This cannot be undone.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDanger({ type: "course" })}
                      className="inline-flex shrink-0 items-center gap-2 rounded-full border border-rose-200 bg-white px-4 py-2.5 text-xs font-bold text-rose-600 transition hover:bg-rose-600 hover:text-white"
                    >
                      <Trash2 className="size-3.5" /> Delete course
                    </button>
                  </div>
                </section>
              )}
            </div>
          )}

          {/* ============ CURRICULUM TAB ============ */}
          {tab === "curriculum" && (
            <div className="space-y-4">
              <div className="flex flex-col gap-4 rounded-[28px] border border-line bg-white p-6 shadow-card sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-primary">Course outline</p>
                  <h2 className="font-display mt-1 text-xl font-extrabold text-ink">{d.modules.length} modules · {lessons.length} lessons · {formatDuration(totalMinutes)}</h2>
                  <p className="mt-1 text-xs font-semibold text-muted">Order modules and lessons, add videos, readings, quizzes, assignments and live classes.</p>
                </div>
                <button
                  type="button"
                  onClick={addModule}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white transition hover:bg-primary"
                >
                  <Plus className="size-4" /> Add module
                </button>
              </div>

              {d.modules.length === 0 && (
                <EmptyState
                  icon={<Layers className="size-5" />}
                  title="No modules yet"
                  text="Start with a module like “Getting started” or “Foundations”, then add your first lesson."
                  action={
                    <button type="button" onClick={addModule} className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-white">
                      <Plus className="size-4" /> Add first module
                    </button>
                  }
                />
              )}

              {d.modules.map((mod, mi) => (
                <section key={mod.id} className="overflow-hidden rounded-[28px] border border-line bg-white shadow-card">
                  <div className="border-b border-line bg-canvas/50 p-4 sm:p-5">
                    <div className="flex items-start gap-3">
                      <span className="font-display inline-flex size-10 shrink-0 items-center justify-center rounded-2xl bg-white text-sm font-extrabold text-ink shadow-sm">
                        {String(mi + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0 flex-1 space-y-2.5">
                        <input
                          value={mod.title}
                          onChange={(e) => updateModuleField(mod.id, { title: e.target.value })}
                          placeholder="Module title"
                          aria-label={`Module ${mi + 1} title`}
                          className="w-full rounded-xl border border-transparent bg-transparent px-2 py-1.5 text-base font-extrabold text-ink transition hover:border-line focus:border-primary focus:bg-white focus:outline-none"
                        />
                        <input
                          value={mod.summary ?? ""}
                          onChange={(e) => updateModuleField(mod.id, { summary: e.target.value })}
                          placeholder="Short description of this module (optional)"
                          aria-label={`Module ${mi + 1} summary`}
                          className="w-full rounded-xl border border-transparent bg-transparent px-2 py-1 text-xs font-semibold text-muted transition hover:border-line focus:border-primary focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => reorderModule(mi, -1)}
                          disabled={mi === 0}
                          aria-label="Move module up"
                          className="inline-flex size-8 items-center justify-center rounded-full border border-line bg-white text-ink-soft transition hover:border-ink hover:text-ink disabled:opacity-35"
                        >
                          <ChevronUp className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => reorderModule(mi, 1)}
                          disabled={mi === d.modules.length - 1}
                          aria-label="Move module down"
                          className="inline-flex size-8 items-center justify-center rounded-full border border-line bg-white text-ink-soft transition hover:border-ink hover:text-ink disabled:opacity-35"
                        >
                          <ChevronDown className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDanger({ type: "module", moduleId: mod.id, title: mod.title || "this module" })}
                          aria-label="Delete module"
                          className="inline-flex size-8 items-center justify-center rounded-full border border-line bg-white text-muted transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 sm:p-4">
                    {mod.lessons.length === 0 ? (
                      <button
                        type="button"
                        onClick={() => setLessonModal({ moduleId: mod.id, lesson: null })}
                        className="flex w-full flex-col items-center justify-center gap-2 rounded-[20px] border border-dashed border-line-strong bg-canvas/40 px-4 py-8 text-center transition hover:border-primary hover:bg-primary-soft/40"
                      >
                        <span className="inline-flex size-9 items-center justify-center rounded-2xl bg-white text-primary shadow-sm"><Plus className="size-4" /></span>
                        <span className="text-sm font-extrabold text-ink">Add the first lesson</span>
                        <span className="text-xs font-semibold text-muted">Video, reading, quiz, assignment or live class</span>
                      </button>
                    ) : (
                      <div className="space-y-1.5">
                        {mod.lessons.map((lesson, li) => {
                          const lm = LESSON_META[lesson.type];
                          const Icon = lm.icon;
                          return (
                            <div key={lesson.id} className="group flex items-center gap-3 rounded-2xl px-2.5 py-2.5 transition hover:bg-canvas/70 sm:px-3">
                              <span className={cn("inline-flex size-9 shrink-0 items-center justify-center rounded-xl", lm.bg, lm.fg)}>
                                <Icon className="size-4" />
                              </span>
                              <button
                                type="button"
                                onClick={() => setLessonModal({ moduleId: mod.id, lesson })}
                                className="min-w-0 flex-1 text-left"
                              >
                                <span className="flex flex-wrap items-center gap-2">
                                  <span className="text-sm font-extrabold text-ink">{lesson.title}</span>
                                  {lesson.preview && (
                                    <span className="rounded-full bg-[#FFF4D6] px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-[#8A5A00]">Preview</span>
                                  )}
                                  {lesson.type === "video" && lesson.videoFile && (
                                    <span className="rounded-full bg-mint-soft px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-[#087A5B]">Video attached</span>
                                  )}
                                  {lesson.type === "assignment" && lesson.assignment?.dueDate && (
                                    <span className="rounded-full bg-canvas px-2 py-0.5 text-[9px] font-bold text-muted">
                                      Due {new Date(`${lesson.assignment.dueDate}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })}
                                    </span>
                                  )}
                                </span>
                                <span className="mt-0.5 block text-[11px] font-semibold text-muted">
                                  {lm.label} · {lesson.durationMin} min
                                  {lesson.assignment ? ` · ${lesson.assignment.points} pts` : ""}
                                  {lesson.quiz ? ` · ${lesson.quiz.length} question${lesson.quiz.length === 1 ? "" : "s"}` : ""}
                                </span>
                              </button>
                              <div className="flex shrink-0 items-center gap-0.5">
                                <button
                                  type="button"
                                  onClick={() => reorderLesson(mod.id, li, -1)}
                                  disabled={li === 0}
                                  aria-label="Move lesson up"
                                  className="inline-flex size-7 items-center justify-center rounded-full text-muted transition hover:bg-white hover:text-ink disabled:opacity-25"
                                >
                                  <ChevronUp className="size-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => reorderLesson(mod.id, li, 1)}
                                  disabled={li === mod.lessons.length - 1}
                                  aria-label="Move lesson down"
                                  className="inline-flex size-7 items-center justify-center rounded-full text-muted transition hover:bg-white hover:text-ink disabled:opacity-25"
                                >
                                  <ChevronDown className="size-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setLessonModal({ moduleId: mod.id, lesson })}
                                  aria-label="Edit lesson"
                                  className="inline-flex size-8 items-center justify-center rounded-full text-ink-soft transition hover:bg-white hover:text-primary"
                                >
                                  <Pencil className="size-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDanger({ type: "lesson", moduleId: mod.id, lessonId: lesson.id, title: lesson.title })}
                                  aria-label="Delete lesson"
                                  className="inline-flex size-8 items-center justify-center rounded-full text-muted transition hover:bg-rose-50 hover:text-rose-600"
                                >
                                  <Trash2 className="size-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                        <button
                          type="button"
                          onClick={() => setLessonModal({ moduleId: mod.id, lesson: null })}
                          className="mt-2 inline-flex items-center gap-2 rounded-full border border-dashed border-line-strong px-4 py-2.5 text-xs font-bold text-ink-soft transition hover:border-primary hover:bg-primary-soft/40 hover:text-primary-deep"
                        >
                          <Plus className="size-3.5" /> Add lesson to this module
                        </button>
                      </div>
                    )}
                  </div>
                </section>
              ))}
            </div>
          )}

          {/* ============ PRICING & SCHEDULE TAB ============ */}
          {tab === "pricing" && (
            <div className="space-y-6">
              <section className="rounded-[28px] border border-line bg-white p-6 shadow-card sm:p-7">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex size-9 items-center justify-center rounded-xl bg-mint-soft text-[#087A5B]"><span className="font-display text-sm font-extrabold">$</span></span>
                  <div>
                    <h2 className="font-display text-xl font-extrabold text-ink">Price & access</h2>
                    <p className="text-xs font-semibold text-muted">All prices are in USD. Set what a one-time seat costs and whether memberships include it.</p>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-[1fr_1.2fr]">
                  <div>
                    <FieldLabel htmlFor="ed-price">Standalone price</FieldLabel>
                    <div className="relative">
                      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-display text-lg font-extrabold text-ink">$</span>
                      <input
                        id="ed-price"
                        type="number"
                        min={0}
                        value={d.price}
                        onChange={(e) => update({ price: Math.max(0, Number(e.target.value) || 0) })}
                        className={cn(inputClass, "pl-9 font-display text-lg font-extrabold")}
                      />
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {[0, 49, 79, 129, 149].map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => update({ price: p })}
                          className={cn(
                            "rounded-full border px-2.5 py-1 text-[11px] font-bold transition",
                            d.price === p ? "border-ink bg-ink text-white" : "border-line bg-white text-ink-soft hover:border-line-strong",
                          )}
                        >
                          {p === 0 ? "Free" : money(p)}
                        </button>
                      ))}
                    </div>
                    <p className="mt-2 text-[11px] font-semibold leading-relaxed text-muted">
                      Learners can buy this course on its own for {money(d.price)}. Set to $0 to make it free.
                    </p>
                  </div>

                  <div className="rounded-[22px] bg-canvas/70 p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-extrabold text-ink">Included in subscriptions</p>
                        <p className="mt-1 text-xs leading-relaxed text-muted">
                          {d.mode === "self-paced"
                            ? "Self-paced courses are included in both Learner and All Access plans."
                            : "Hybrid and live-cohort courses are included with All Access, which covers live seats and mentorship."}
                        </p>
                      </div>
                      <Toggle checked={d.subscriptionIncluded} onChange={(v) => update({ subscriptionIncluded: v })} label="Included in subscriptions" />
                    </div>
                    <div className="mt-4 grid gap-2 text-[11px] font-semibold text-ink-soft">
                      <span className="inline-flex items-center gap-2"><CheckCircle2 className={cn("size-4", d.subscriptionIncluded ? "text-mint" : "text-line-strong")} /> Listed as “Included with All Access”</span>
                      <span className="inline-flex items-center gap-2"><CheckCircle2 className={cn("size-4", d.subscriptionIncluded ? "text-mint" : "text-line-strong")} /> Available to subscribers without paying the seat price</span>
                    </div>
                  </div>
                </div>
              </section>

              <section className="rounded-[28px] border border-line bg-white p-6 shadow-card sm:p-7">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary-deep"><CalendarDays className="size-4" /></span>
                  <div>
                    <h2 className="font-display text-xl font-extrabold text-ink">Timeframe & delivery</h2>
                    <p className="text-xs font-semibold text-muted">Set the format, duration and cohort dates. These drive scheduling, capacity and the catalog badges.</p>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <FieldLabel htmlFor="ed-mode">Delivery mode</FieldLabel>
                    <Select
                      id="ed-mode"
                      value={d.mode}
                      onChange={(next) => update({ mode: next as Course["mode"] })}
                      ariaLabel="Delivery mode"
                      options={[
                        { value: "self-paced", label: "Self-paced", description: "Recorded lessons, learn anytime" },
                        { value: "hybrid", label: "Hybrid", description: "Recorded lessons + live sessions" },
                        { value: "live-cohort", label: "Live cohort", description: "Fixed dates with live classes" },
                      ]}
                    />
                  </div>
                  <div>
                    <FieldLabel htmlFor="ed-weeks">Duration (weeks)</FieldLabel>
                    <input
                      id="ed-weeks"
                      type="number"
                      min={1}
                      value={d.durationWeeks}
                      onChange={(e) => update({ durationWeeks: Math.max(1, Number(e.target.value) || 1) })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <FieldLabel htmlFor="ed-hours">Hours per week</FieldLabel>
                    <input
                      id="ed-hours"
                      type="number"
                      min={1}
                      value={d.hoursPerWeek}
                      onChange={(e) => update({ hoursPerWeek: Math.max(1, Number(e.target.value) || 1) })}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <FieldLabel htmlFor="ed-start" hint={d.mode === "self-paced" ? "optional" : "cohort begins"}>Start date</FieldLabel>
                    <input
                      id="ed-start"
                      type="date"
                      value={d.startDate ?? ""}
                      onChange={(e) => update({ startDate: e.target.value || undefined })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <FieldLabel htmlFor="ed-end" hint={d.mode === "self-paced" ? "optional" : "cohort ends"}>End date</FieldLabel>
                    <input
                      id="ed-end"
                      type="date"
                      value={d.endDate ?? ""}
                      onChange={(e) => update({ endDate: e.target.value || undefined })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <FieldLabel htmlFor="ed-deadline" hint="optional">Enrollment deadline</FieldLabel>
                    <input
                      id="ed-deadline"
                      type="date"
                      value={d.enrollmentDeadline ?? ""}
                      onChange={(e) => update({ enrollmentDeadline: e.target.value || undefined })}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-[1fr_1.6fr]">
                  <div>
                    <FieldLabel htmlFor="ed-capacity" hint="optional">Cohort capacity</FieldLabel>
                    <div className="relative">
                      <Users className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
                      <input
                        id="ed-capacity"
                        type="number"
                        min={1}
                        value={d.capacity ?? ""}
                        onChange={(e) => update({ capacity: e.target.value ? Math.max(1, Number(e.target.value)) : undefined })}
                        placeholder="e.g. 40"
                        className={cn(inputClass, "pl-11")}
                      />
                    </div>
                  </div>
                  <div className={cn("rounded-[22px] p-4 text-xs font-semibold leading-relaxed", d.mode === "self-paced" ? "bg-canvas/70 text-ink-soft" : "bg-primary-soft/60 text-primary-deep")}>
                    <p className="flex items-start gap-2">
                      <Info className="mt-0.5 size-4 shrink-0" />
                      {d.mode === "self-paced"
                        ? "Self-paced courses can start any time. Leave the dates blank unless you want a suggested schedule shown on the course page."
                        : "Cohort dates appear on the course page and learner calendar. Schedule each live class from the Live classes page so learners can join with Google Meet or an external link."}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  {[
                    { label: "4 weeks", weeks: 4, hours: 3 },
                    { label: "6 weeks", weeks: 6, hours: 4 },
                    { label: "8 weeks", weeks: 8, hours: 5 },
                    { label: "12 weeks", weeks: 12, hours: 6 },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => update({ durationWeeks: preset.weeks, hoursPerWeek: preset.hours })}
                      className={cn(
                        "rounded-full border px-3.5 py-2 text-xs font-bold transition",
                        d.durationWeeks === preset.weeks && d.hoursPerWeek === preset.hours
                          ? "border-ink bg-ink text-white"
                          : "border-line bg-white text-ink-soft hover:border-line-strong",
                      )}
                    >
                      {preset.label} · {preset.hours} hrs/wk
                    </button>
                  ))}
                </div>
              </section>

              <section className="flex flex-col gap-4 rounded-[28px] border border-line bg-white p-6 shadow-card sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-[#FFF3D6] text-[#8A5A00]"><Award className="size-5" /></span>
                  <div>
                    <p className="text-sm font-extrabold text-ink">Certificate on completion</p>
                    <p className="mt-0.5 text-xs font-semibold text-muted">{d.certificateTitle}</p>
                  </div>
                </div>
                <Link href={`/${workspace}/${workspace === "admin" ? "live" : "classes"}`} className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-xs font-bold text-ink-soft transition hover:border-ink hover:text-ink">
                  <Video className="size-3.5" /> Manage live classes <ArrowUpRight className="size-3.5" />
                </Link>
              </section>
            </div>
          )}
        </div>

        {/* Side rail */}
        <aside className="space-y-5 xl:sticky xl:top-24">
          <div className="overflow-hidden rounded-[28px] border border-line bg-white p-4 shadow-card">
            <div className="relative aspect-[16/10] overflow-hidden rounded-[20px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={d.cover} alt="" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
              <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.1em]" style={{ color: CATEGORY_META[d.category]?.color ?? "#5B4BFF" }}>
                {d.category}
              </span>
              <span className="absolute bottom-3 left-3 right-3 font-display line-clamp-2 text-base font-extrabold leading-tight text-white">
                {d.title || "Untitled course"}
              </span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl bg-canvas px-2 py-2.5">
                <p className="font-display text-lg font-extrabold leading-none text-ink">{lessons.length}</p>
                <p className="mt-1 text-[10px] font-semibold text-muted">Lessons</p>
              </div>
              <div className="rounded-2xl bg-canvas px-2 py-2.5">
                <p className="font-display text-lg font-extrabold leading-none text-ink">{formatDuration(totalMinutes)}</p>
                <p className="mt-1 text-[10px] font-semibold text-muted">Content</p>
              </div>
              <div className="rounded-2xl bg-canvas px-2 py-2.5">
                <p className="font-display text-lg font-extrabold leading-none text-ink">{d.durationWeeks}w</p>
                <p className="mt-1 text-[10px] font-semibold text-muted">Duration</p>
              </div>
            </div>
            <div className="mt-4 space-y-2 border-t border-line pt-4 text-xs font-semibold text-muted">
              <div className="flex items-center justify-between gap-3">
                <span>Price</span>
                <span className="font-extrabold text-ink">{money(d.price)} · {d.subscriptionIncluded ? "in memberships" : "standalone only"}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span>Instructor</span>
                <span className="truncate font-extrabold text-ink">{state.users.find((u) => u.id === d.tutorId)?.name ?? "—"}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span>Demo enrollments</span>
                <span className="font-extrabold text-ink">{actualEnrollments}</span>
              </div>
            </div>
          </div>

          <div className="rounded-[28px] border border-line bg-white p-5 shadow-card">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display text-lg font-extrabold text-ink">Publish checklist</h3>
              <span className={cn("rounded-full px-2.5 py-1 text-[11px] font-extrabold", healthCount === checklist.length ? "bg-mint-soft text-[#087A5B]" : "bg-[#FFF3D6] text-[#8A5A00]")}>
                {healthCount}/{checklist.length}
              </span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-canvas">
              <div className="h-full rounded-full bg-gradient-to-r from-primary to-[#9B7BFF] transition-[width] duration-500" style={{ width: `${(healthCount / checklist.length) * 100}%` }} />
            </div>
            <ul className="mt-4 space-y-2.5">
              {checklist.map((c) => (
                <li key={c.label} className="flex items-start gap-2.5 text-xs font-semibold">
                  {c.ok ? (
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-mint" />
                  ) : (
                    <Circle className="mt-0.5 size-4 shrink-0 text-line-strong" />
                  )}
                  <span className={c.ok ? "text-ink-soft" : "text-muted"}>{c.label}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 rounded-2xl bg-canvas px-3.5 py-3 text-[11px] font-medium leading-relaxed text-muted">
              The checklist is a guide. You can publish once the course has a title and at least one lesson.
            </p>
          </div>

          <div className="rounded-[28px] bg-ink p-5 text-white">
            <div className="dot-grid-light relative rounded-[20px]">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-white/45">Workspace</p>
              <p className="mt-1.5 text-sm font-extrabold">{workspace === "admin" ? "Platform admin" : "Tutor studio"}</p>
              <p className="mt-1 text-xs leading-relaxed text-white/60">
                {d.status === "published"
                  ? "This course is live. Saved edits update the public catalog instantly."
                  : "This course is a private draft. Publish it when you're ready for learners to discover it."}
              </p>
              <div className="mt-4 grid gap-2">
                <Link href={workspace === "admin" ? "/admin/live" : "/studio/classes"} className="inline-flex items-center justify-between gap-2 rounded-full bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/20">
                  <span className="inline-flex items-center gap-2"><CalendarDays className="size-3.5" /> Live classes</span>
                  <ArrowRight className="size-3.5" />
                </Link>
                <Link href={workspace === "admin" ? "/admin/assignments" : "/studio/grading"} className="inline-flex items-center justify-between gap-2 rounded-full bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/20">
                  <span className="inline-flex items-center gap-2"><ClipboardCheck className="size-3.5" /> Grade submissions</span>
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Lesson modal */}
      {lessonModal && activeModule && (
        <LessonEditorModal
          key={lessonModal.lesson?.id ?? `new-${lessonModal.moduleId}`}
          moduleId={lessonModal.moduleId}
          moduleTitle={activeModule.title || "Untitled module"}
          lesson={lessonModal.lesson}
          onClose={() => setLessonModal(null)}
          onSave={saveLesson}
        />
      )}

      {/* Delete confirmation */}
      <Modal
        open={Boolean(danger)}
        onClose={() => setDanger(null)}
        title={
          danger?.type === "course"
            ? "Delete this course?"
            : danger?.type === "module"
              ? "Remove this module?"
              : "Remove this lesson?"
        }
        description={
          danger?.type === "course"
            ? "This removes the course, its lessons, live sessions and enrollments from the demo campus. It cannot be undone."
            : danger?.type === "module"
              ? `“${danger.title}” and its lessons will be removed from this draft. Save your changes to apply it to the live course.`
              : danger?.type === "lesson"
                ? `“${danger.title}” will be removed from this draft. Learner progress for this lesson will no longer count toward completion after you save.`
                : undefined
        }
        size="sm"
      >
        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button type="button" onClick={() => setDanger(null)} className="inline-flex items-center justify-center rounded-full border border-line px-5 py-3 text-sm font-bold text-ink transition hover:border-ink">
            Keep it
          </button>
          <button type="button" onClick={confirmDanger} className="inline-flex items-center justify-center rounded-full bg-rose-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-rose-700">
            {danger?.type === "course" ? "Delete course" : danger?.type === "module" ? "Remove module" : "Remove lesson"}
          </button>
        </div>
      </Modal>
    </div>
  );
}
