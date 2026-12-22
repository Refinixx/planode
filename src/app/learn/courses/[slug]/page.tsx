"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  ExternalLink,
  FileText,
  ListChecks,
  Maximize,
  MessageSquare,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sparkles,
  Trophy,
  Video,
  Volume2,
} from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { CommunityFeed } from "@/components/community/CommunityFeed";
import { Avatar, EmptyState, Pill, Progress } from "@/components/ui";
import { useDemo } from "@/lib/store";
import { CATEGORY_META } from "@/lib/seed";
import type { Course, Lesson } from "@/lib/types";
import {
  cn,
  courseLessons,
  downloadIcs,
  enrollmentProgress,
  findLesson,
  formatDate,
  formatDateTime,
  formatDuration,
  formatTime,
  getCourse,
  getEnrollment,
  getInstitution,
  getUser,
  hasCourseAccess,
  providerLabel,
} from "@/lib/utils";

const LESSON_ICON = {
  video: Play,
  reading: FileText,
  quiz: ListChecks,
  assignment: ClipboardCheck,
  live: Video,
} as const;

const LESSON_LABEL = {
  video: "Video lesson",
  reading: "Reading",
  quiz: "Knowledge check",
  assignment: "Assignment",
  live: "Live class",
} as const;

function fmtClock(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = Math.floor(totalSeconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

function MockVideoPlayer({
  lesson,
  cover,
  completed,
  onComplete,
}: {
  lesson: Lesson;
  cover: string;
  completed: boolean;
  onComplete: () => void;
}) {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const completeRef = useRef(onComplete);
  completeRef.current = onComplete;

  useEffect(() => {
    setPlaying(false);
    setProgress(0);
  }, [lesson.id]);

  useEffect(() => {
    if (!playing) return;
    const t = window.setInterval(() => {
      setProgress((p) => Math.min(100, p + 2));
    }, 260);
    return () => window.clearInterval(t);
  }, [playing]);

  useEffect(() => {
    if (playing && progress >= 100) {
      setPlaying(false);
      completeRef.current();
    }
  }, [playing, progress]);

  const toggle = () => {
    if (progress >= 100) {
      setProgress(0);
      setPlaying(true);
    } else {
      setPlaying((p) => !p);
    }
  };

  const elapsed = Math.round((progress / 100) * lesson.durationMin * 60);
  const total = lesson.durationMin * 60;

  return (
    <div className="relative overflow-hidden bg-[#0E0E1C] text-white">
      <div className="relative aspect-video w-full overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={cover} alt="" className="absolute inset-0 h-full w-full scale-105 object-cover opacity-45 blur-[2px]" />
        <div className="absolute inset-0 bg-gradient-to-br from-[#14142B]/90 via-[#14142B]/70 to-[#3B2DB8]/70" />
        <div className="dot-grid-light absolute inset-0 opacity-25" />
        <div className="pointer-events-none absolute -left-10 top-0 size-60 rounded-full bg-primary/45 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 right-0 size-64 rounded-full bg-coral/30 blur-3xl" />

        <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2 sm:left-6 sm:top-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] backdrop-blur">
            <Play className="size-3 fill-current" /> Video lesson
          </span>
          <span className="rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-bold text-white/70 backdrop-blur">
            Demo player · {lesson.durationMin} min
          </span>
        </div>
        {completed && (
          <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-[#DFF7EE] px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.1em] text-[#087A5B] sm:right-6 sm:top-6">
            <CheckCircle2 className="size-3.5" /> Completed
          </span>
        )}

        <button
          type="button"
          onClick={toggle}
          className="absolute inset-0 flex items-center justify-center"
          aria-label={playing ? "Pause video" : "Play video"}
        >
          <span className="relative flex size-20 items-center justify-center rounded-full bg-white text-ink shadow-[0_12px_30px_-22px_rgba(0,0,0,0.3)] transition hover:scale-105 sm:size-24">
            {!playing && progress > 0 && progress < 100 && (
              <span className="absolute inset-0 animate-pulse-ring rounded-full border-2 border-white/70" />
            )}
            {playing ? <Pause className="size-8 fill-current sm:size-9" /> : <Play className="ml-1 size-8 fill-current sm:size-9" />}
          </span>
        </button>

        <div className="pointer-events-none absolute inset-x-0 bottom-20 px-5 text-center sm:bottom-24 sm:px-14">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-white/50">
            {playing ? "Now playing" : progress >= 100 ? "Lesson complete" : "Ready when you are"}
          </p>
          <p className="font-display mx-auto mt-2 line-clamp-2 max-w-xl text-balance text-xl font-extrabold leading-tight sm:text-2xl">
            {lesson.title}
          </p>
        </div>

        {/* Controls */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent px-4 pb-4 pt-10 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="w-10 text-[11px] font-bold tabular-nums text-white/80">{fmtClock(elapsed)}</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setProgress((p) => Math.max(0, Math.min(100, p - 10)));
              }}
              className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-white/20"
              aria-label="Seek back 10 percent"
            >
              <span
                className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#9B8CFF] to-white"
                style={{ width: `${progress}%` }}
              />
            </button>
            <span className="w-10 text-right text-[11px] font-bold tabular-nums text-white/60">{fmtClock(total)}</span>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-center gap-1">
              <button type="button" onClick={toggle} aria-label={playing ? "Pause" : "Play"} className="inline-flex size-9 items-center justify-center rounded-full text-white transition hover:bg-white/10">
                {playing ? <Pause className="size-4 fill-current" /> : <Play className="size-4 fill-current" />}
              </button>
              <button type="button" onClick={() => setProgress((p) => Math.max(0, p - 10))} aria-label="Back 10 percent" className="hidden size-9 items-center justify-center rounded-full text-white/70 transition hover:bg-white/10 sm:inline-flex">
                <SkipBack className="size-4" />
              </button>
              <button type="button" onClick={() => setProgress((p) => Math.min(100, p + 10))} aria-label="Forward 10 percent" className="hidden size-9 items-center justify-center rounded-full text-white/70 transition hover:bg-white/10 sm:inline-flex">
                <SkipForward className="size-4" />
              </button>
              <Volume2 className="ml-1 hidden size-4 text-white/60 sm:block" />
            </div>
            <div className="flex items-center gap-2 text-[11px] font-semibold text-white/55">
              <span className="hidden sm:inline">Simulated playback for the demo</span>
              <Maximize className="size-4 text-white/70" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function OutlineList({
  course,
  activeId,
  completedIds,
  onSelect,
}: {
  course: Course;
  activeId: string | null;
  completedIds: string[];
  onSelect: (lessonId: string) => void;
}) {
  return (
    <div className="space-y-3">
      {course.modules.map((mod, idx) => (
        <div key={mod.id} className="overflow-hidden rounded-[22px] border border-line bg-white">
          <div className="flex items-center justify-between gap-2 bg-canvas/70 px-4 py-2.5">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">
              Module {String(idx + 1).padStart(2, "0")}
            </p>
            <p className="text-[10px] font-bold text-muted">
              {mod.lessons.length} lessons · {formatDuration(mod.lessons.reduce((s, l) => s + l.durationMin, 0))}
            </p>
          </div>
          <div className="p-1.5">
            {mod.lessons.map((lesson) => {
              const Icon = LESSON_ICON[lesson.type];
              const isActive = lesson.id === activeId;
              const isComplete = completedIds.includes(lesson.id);
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => onSelect(lesson.id)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-2xl px-2.5 py-2.5 text-left transition",
                    isActive ? "bg-primary text-white shadow-[0_8px_18px_-14px_rgba(91,75,255,0.4)]" : "hover:bg-canvas",
                  )}
                >
                  <span
                    className={cn(
                      "inline-flex size-8 shrink-0 items-center justify-center rounded-xl",
                      isActive
                        ? "bg-white/18 text-white"
                        : isComplete
                          ? "bg-mint-soft text-[#087A5B]"
                          : "bg-canvas text-primary-deep",
                    )}
                  >
                    {isComplete && !isActive ? <Check className="size-4 stroke-[3]" /> : <Icon className="size-4" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={cn("block text-xs font-extrabold leading-snug", isActive ? "text-white" : "text-ink")}>
                      {lesson.title}
                    </span>
                    <span className={cn("mt-0.5 block text-[10px] font-semibold", isActive ? "text-white/65" : "text-muted")}>
                      {LESSON_LABEL[lesson.type]} · {lesson.durationMin} min
                    </span>
                  </span>
                  {isComplete && !isActive && <CheckCircle2 className="size-4 shrink-0 text-mint" />}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function CoursePlayerPage() {
  const params = useParams();
  const slug = String(params?.slug ?? "");
  const router = useRouter();
  const {
    state,
    currentUser,
    startCourse,
    setLessonComplete,
    setLastLesson,
    submitAssignment,
    toast,
  } = useDemo();

  const course = getCourse(state, slug);
  const enrollment = getEnrollment(state, currentUser?.id, course?.id ?? "");
  const institution = getInstitution(state, course?.institutionId);
  const tutor = getUser(state, course?.tutorId);

  const [queryLessonId, setQueryLessonId] = useState<string | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [outlineOpen, setOutlineOpen] = useState(false);
  const [showDiscussion, setShowDiscussion] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizResult, setQuizResult] = useState<{ score: number; passed: boolean } | null>(null);
  const [assignmentText, setAssignmentText] = useState("");
  const [assignmentLink, setAssignmentLink] = useState("");
  const [assignmentFile, setAssignmentFile] = useState("");

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    setQueryLessonId(p.get("lesson"));
  }, [slug]);

  const allLessons = course ? courseLessons(course) : [];
  const lessonIds = allLessons.map(({ lesson }) => lesson.id);
  const fallbackId =
    enrollment?.lastLessonId && lessonIds.includes(enrollment.lastLessonId)
      ? enrollment.lastLessonId
      : (lessonIds[0] ?? null);
  const activeId =
    selectedLessonId && lessonIds.includes(selectedLessonId)
      ? selectedLessonId
      : queryLessonId && lessonIds.includes(queryLessonId)
        ? queryLessonId
        : fallbackId;
  const activeInfo = course && activeId ? findLesson(course, activeId) : null;
  const activeLesson = activeInfo?.lesson ?? null;
  const activeModule = activeInfo?.module ?? null;
  const activeModuleIndex = course && activeInfo ? course.modules.findIndex((m) => m.id === activeInfo.module.id) : 0;
  const activeIndex = activeId ? lessonIds.indexOf(activeId) : -1;
  const prevLessonId = activeIndex > 0 ? lessonIds[activeIndex - 1] : null;
  const nextLessonId = activeIndex >= 0 && activeIndex < lessonIds.length - 1 ? lessonIds[activeIndex + 1] : null;
  const completedIds = enrollment?.completedLessonIds ?? [];
  const isCompleted = activeId ? completedIds.includes(activeId) : false;
  const progress = course ? enrollmentProgress(enrollment, course) : { total: 0, completed: 0, percent: 0 };
  const accent = course?.accent ?? "#5B4BFF";
  const meta = course ? (CATEGORY_META[course.category] ?? { color: "#5B4BFF", soft: "#ECE9FF", blurb: "" }) : null;

  // Reset lesson-specific local state when the lesson changes and remember position.
  useEffect(() => {
    if (!course || !enrollment || !activeId) return;
    setLastLesson(course.id, activeId);
    setQuizAnswers({});
    setQuizResult(null);
    const sub = state.submissions.find(
      (s) => s.userId === currentUser?.id && s.lessonId === activeId && s.courseId === course.id,
    );
    setAssignmentText(sub?.text ?? "");
    setAssignmentLink(sub?.link ?? "");
    setAssignmentFile(sub?.fileName ?? "");
    // Lesson change is the trigger; submission edits while on the page should not overwrite the form.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId, course?.id, enrollment?.id]);

  const selectLesson = (lessonId: string) => {
    if (!course) return;
    setSelectedLessonId(lessonId);
    setOutlineOpen(false);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `/learn/courses/${course.slug}?lesson=${lessonId}`);
    }
  };

  // ------------------------- gate states (after all hooks) -------------------------
  if (!currentUser) return null;

  if (!course) {
    return (
      <AppShell workspace="learn">
        <EmptyState
          icon={<BookOpen className="size-5" />}
          title="We couldn't find that course"
          text="It may have been removed or the link is incomplete. Head back to your library to pick up another course."
          action={
            <Link href="/learn/courses" className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white">
              My courses <ArrowRight className="size-4" />
            </Link>
          }
        />
      </AppShell>
    );
  }

  if (!enrollment) {
    const canAccess = hasCourseAccess(state, course, currentUser.id);
    return (
      <AppShell workspace="learn">
        <div className="mx-auto max-w-2xl">
          <EmptyState
            icon={<BookOpen className="size-5" />}
            title="You're not enrolled in this course yet"
            text={
              canAccess
                ? "Your plan includes this course. Enroll to unlock every lesson, assignment and live class."
                : "Enroll to unlock every lesson, assignment and live class — or explore other courses in the catalog."
            }
            action={
              <div className="flex flex-wrap items-center justify-center gap-3">
                {canAccess && (
                  <button
                    type="button"
                    onClick={() => {
                      const e = startCourse(course.id);
                      if (e) {
                        selectLesson(fallbackId ?? "");
                        toast("You're enrolled. Welcome to the course!", "success");
                      }
                    }}
                    className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-white transition hover:bg-primary-deep"
                  >
                    Start learning <ArrowRight className="size-4" />
                  </button>
                )}
                <Link href={`/courses/${course.slug}`} className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-3 text-sm font-bold text-ink transition hover:border-ink">
                  View course page
                </Link>
              </div>
            }
          />
        </div>
      </AppShell>
    );
  }

  if (!activeLesson || !activeInfo || !meta) {
    return (
      <AppShell workspace="learn">
        <div className="rounded-[28px] border border-line bg-white p-8 text-center shadow-card">
          <p className="text-sm font-semibold text-muted">Loading lesson…</p>
        </div>
      </AppShell>
    );
  }

  const existingSubmission = state.submissions.find(
    (s) => s.userId === currentUser.id && s.lessonId === activeLesson.id && s.courseId === course.id,
  );
  const sessions = state.liveSessions
    .filter((s) => s.courseId === course.id)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const nextSession = sessions[0];
  const coursePostsCount = state.posts.filter((p) => p.courseId === course.id).length;
  const ActiveIcon = LESSON_ICON[activeLesson.type];
  const title = course.title;

  const submitQuiz = () => {
    const questions = activeLesson.quiz ?? [];
    if (questions.length === 0) return;
    const answeredAll = questions.every((q) => typeof quizAnswers[q.id] === "number");
    if (!answeredAll) {
      toast("Answer every question before checking your result.", "info");
      return;
    }
    const correct = questions.filter((q) => quizAnswers[q.id] === q.correctIndex).length;
    const score = Math.round((correct / questions.length) * 100);
    const passed = score >= 70;
    setQuizResult({ score, passed });
    if (passed) {
      setLessonComplete(course.id, activeLesson.id, true);
      toast(`Nice work — ${score}% and lesson complete.`, "success");
    } else {
      toast(`You scored ${score}%. Review the explanations and try again.`, "info");
    }
  };

  const handleAssignmentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (assignmentText.trim().length < 20) {
      toast("Add a little more detail (at least 20 characters) so your tutor can give useful feedback.", "error");
      return;
    }
    submitAssignment({
      courseId: course.id,
      lessonId: activeLesson.id,
      text: assignmentText.trim(),
      link: assignmentLink.trim() || undefined,
      fileName: assignmentFile.trim() || undefined,
    });
    setLessonComplete(course.id, activeLesson.id, true);
    toast(existingSubmission ? "Submission updated. Your tutor will see the latest version." : "Assignment submitted. Nice work!", "success");
  };

  const content = (
    <>
      {/* Course header */}
      <div className="mb-5 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <Link href="/learn/courses" className="inline-flex items-center gap-1.5 text-xs font-extrabold text-ink-soft transition hover:text-primary">
            <ArrowLeft className="size-3.5" /> My courses
          </Link>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.1em]" style={{ background: meta.soft, color: meta.color }}>
              {course.category}
            </span>
            <Pill tone="neutral">{course.level}</Pill>
            <Pill tone={isCompleted ? "success" : "primary"}>{isCompleted ? "Lesson complete" : "In progress"}</Pill>
          </div>
          <h1 className="font-display mt-3 text-balance text-2xl font-extrabold leading-tight text-ink sm:text-3xl">
            {title}
          </h1>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-muted">
            <span>{institution?.name}</span>
            <span>·</span>
            <span>{tutor?.name}</span>
            <span>·</span>
            <span>{allLessons.length} lessons · {formatDuration(course.modules.reduce((s, m) => s + m.lessons.reduce((x, l) => x + l.durationMin, 0), 0))}</span>
          </p>
        </div>

        <div className="w-full shrink-0 rounded-[22px] border border-line bg-white p-4 shadow-card lg:w-[280px]">
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span className="text-ink-soft">Your progress</span>
            <span className="text-primary">{progress.percent}%</span>
          </div>
          <Progress value={progress.percent} className="mt-2.5" />
          <p className="mt-2 text-[11px] font-semibold text-muted">
            {progress.completed} of {progress.total} lessons complete
          </p>
        </div>
      </div>

      {progress.percent === 100 && (
        <div className="mb-6 flex flex-col gap-4 rounded-[26px] bg-gradient-to-r from-[#14142B] to-[#332A8C] p-5 text-white sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/12 text-amber">
              <Trophy className="size-6" />
            </span>
            <div>
              <p className="font-display text-lg font-extrabold">Course complete — your certificate is ready.</p>
              <p className="mt-0.5 text-xs font-semibold text-white/65">
                {course.certificateTitle} · issued by {institution?.name}
              </p>
            </div>
          </div>
          <Link href="/learn/certificates" className="group inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-ink transition hover:bg-primary hover:text-white">
            <Award className="size-4" /> View certificate <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_350px]">
        {/* Main lesson column */}
        <div className="min-w-0 space-y-5">
          {/* Mobile outline */}
          <div className="xl:hidden">
            <button
              type="button"
              onClick={() => setOutlineOpen((v) => !v)}
              className="flex w-full items-center justify-between rounded-[22px] border border-line bg-white px-4 py-3.5 text-sm font-extrabold text-ink shadow-card"
            >
              <span className="inline-flex items-center gap-2">
                <ListChecks className="size-4 text-primary" /> Course outline · {progress.completed}/{progress.total} done
              </span>
              <ChevronDown className={cn("size-4 transition", outlineOpen && "rotate-180")} />
            </button>
            {outlineOpen && (
              <div className="mt-3">
                <OutlineList course={course} activeId={activeId} completedIds={completedIds} onSelect={selectLesson} />
              </div>
            )}
          </div>

          {/* Lesson card */}
          <div className="overflow-hidden rounded-[30px] border border-line bg-white shadow-card">
            {/* Lesson heading */}
            <div className="flex flex-col gap-4 border-b border-line p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">
                  <span className="inline-flex items-center gap-1.5" style={{ color: meta.color }}>
                    <ActiveIcon className="size-3.5" /> {LESSON_LABEL[activeLesson.type]}
                  </span>
                  <span>·</span>
                  <span>Module {activeModuleIndex + 1}: {activeModule?.title}</span>
                </p>
                <h2 className="font-display mt-2 text-balance text-2xl font-extrabold leading-tight text-ink">
                  {activeLesson.title}
                </h2>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                {(activeLesson.type === "video" || activeLesson.type === "reading" || activeLesson.type === "live") && (
                  <button
                    type="button"
                    onClick={() => setLessonComplete(course.id, activeLesson.id, !isCompleted)}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold transition",
                      isCompleted
                        ? "border border-line bg-white text-ink-soft hover:border-ink hover:text-ink"
                        : "bg-ink text-white hover:bg-primary",
                    )}
                  >
                    {isCompleted ? <CheckCircle2 className="size-4 text-mint" /> : <Check className="size-4" />}
                    {isCompleted ? "Completed" : "Mark complete"}
                  </button>
                )}
                {nextLessonId && (
                  <button
                    type="button"
                    onClick={() => selectLesson(nextLessonId)}
                    className="group inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-xs font-bold text-white transition hover:bg-primary-deep"
                  >
                    Next lesson <ChevronRight className="size-4 transition group-hover:translate-x-0.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Lesson body by type */}
            {activeLesson.type === "video" && (
              <MockVideoPlayer
                lesson={activeLesson}
                cover={course.cover}
                completed={isCompleted}
                onComplete={() => setLessonComplete(course.id, activeLesson.id, true)}
              />
            )}

            {activeLesson.type === "reading" && (
              <div className="bg-[#FBF9F4] p-6 sm:p-9">
                <div className="mx-auto max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <Pill tone="primary"><FileText className="size-3" /> Reading</Pill>
                    <Pill tone="neutral"><Clock className="size-3" /> {activeLesson.durationMin} min read</Pill>
                  </div>
                  <p className="mt-5 text-base font-semibold leading-relaxed text-ink sm:text-lg">
                    {activeLesson.summary}
                  </p>
                  <div className="mt-5 space-y-4 text-[15px] leading-[1.85] text-ink-soft">
                    {(activeLesson.body ?? []).map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>
                  {activeLesson.keyPoints && activeLesson.keyPoints.length > 0 && (
                    <div className="mt-7 rounded-[24px] border border-line bg-white p-5">
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-primary">Remember this</p>
                      <ul className="mt-3 space-y-2.5">
                        {activeLesson.keyPoints.map((point) => (
                          <li key={point} className="flex items-start gap-2.5 text-sm font-semibold leading-relaxed text-ink-soft">
                            <Check className="mt-0.5 size-4 shrink-0 text-mint" strokeWidth={3} /> {point}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setLessonComplete(course.id, activeLesson.id, !isCompleted)}
                        className={cn(
                          "inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-bold transition",
                          isCompleted ? "border border-line bg-white text-ink-soft" : "bg-ink text-white hover:bg-primary",
                        )}
                      >
                        {isCompleted ? <CheckCircle2 className="size-4 text-mint" /> : <Check className="size-4" />}
                        {isCompleted ? "Completed" : "Mark as read & complete"}
                      </button>
                      {nextLessonId && (
                        <button
                          type="button"
                          onClick={() => selectLesson(nextLessonId)}
                          className="group inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-3 text-sm font-bold text-ink transition hover:border-ink"
                        >
                          Next lesson <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

            {activeLesson.type === "quiz" && (
              <div className="bg-canvas/60 p-5 sm:p-7">
                <div className="mx-auto max-w-3xl">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-primary">Knowledge check</p>
                      <p className="mt-1 text-sm font-semibold text-ink-soft">{activeLesson.summary}</p>
                    </div>
                    <Pill tone={isCompleted ? "success" : "neutral"}>
                      {isCompleted ? "Passed" : `${activeLesson.quiz?.length ?? 0} questions`} · pass mark 70%
                    </Pill>
                  </div>

                  <div className="mt-5 space-y-4">
                    {(activeLesson.quiz ?? []).map((q, qi) => (
                      <div key={q.id} className="rounded-[24px] border border-line bg-white p-5">
                        <p className="text-sm font-extrabold leading-relaxed text-ink">
                          <span className="mr-2 inline-flex size-6 items-center justify-center rounded-full bg-primary-soft text-[11px] font-extrabold text-primary-deep">
                            {qi + 1}
                          </span>
                          {q.prompt}
                        </p>
                        <div className="mt-4 grid gap-2">
                          {q.options.map((option, oi) => {
                            const selected = quizAnswers[q.id] === oi;
                            const showResult = Boolean(quizResult);
                            const isCorrect = oi === q.correctIndex;
                            const showCorrect = showResult && isCorrect;
                            const showWrong = showResult && selected && !isCorrect;
                            return (
                              <button
                                key={option}
                                type="button"
                                disabled={Boolean(quizResult?.passed)}
                                onClick={() => {
                                  if (quizResult) return;
                                  setQuizAnswers((prev) => ({ ...prev, [q.id]: oi }));
                                }}
                                className={cn(
                                  "flex items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition",
                                  selected && !showResult
                                    ? "border-primary bg-primary-soft text-primary-deep"
                                    : "border-line bg-white text-ink-soft hover:border-line-strong",
                                  showCorrect && "border-mint bg-mint-soft text-[#075E48]",
                                  showWrong && "border-rose-300 bg-rose-50 text-rose-700",
                                  quizResult && "cursor-default",
                                )}
                              >
                                <span
                                  className={cn(
                                    "inline-flex size-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-extrabold",
                                    selected && !showResult
                                      ? "border-primary bg-primary text-white"
                                      : "border-line-strong text-muted",
                                    showCorrect && "border-mint bg-mint text-white",
                                    showWrong && "border-rose-400 bg-rose-400 text-white",
                                  )}
                                >
                                  {showCorrect ? <Check className="size-3.5" strokeWidth={3} /> : showWrong ? "×" : String.fromCharCode(65 + oi)}
                                </span>
                                {option}
                              </button>
                            );
                          })}
                        </div>
                        {quizResult && (
                          <p className="mt-3 rounded-2xl bg-canvas px-4 py-3 text-xs leading-relaxed text-ink-soft">
                            <span className="font-extrabold text-ink">Why: </span>
                            {q.explanation}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>

                  {quizResult ? (
                    <div className={cn("mt-5 flex flex-col gap-4 rounded-[24px] p-5 sm:flex-row sm:items-center sm:justify-between", quizResult.passed ? "bg-[#DFF7EE]" : "bg-[#FFE9F2]")}>
                      <div className="flex items-center gap-3">
                        <span className={cn("inline-flex size-11 shrink-0 items-center justify-center rounded-2xl", quizResult.passed ? "bg-white text-[#087A5B]" : "bg-white text-[#B02A65]")}>
                          {quizResult.passed ? <Trophy className="size-5" /> : <RotateCcw className="size-5" />}
                        </span>
                        <div>
                          <p className="font-display text-lg font-extrabold text-ink">
                            {quizResult.passed ? `Passed with ${quizResult.score}%` : `Almost — ${quizResult.score}%`}
                          </p>
                          <p className="mt-0.5 text-xs font-semibold text-ink-soft">
                            {quizResult.passed
                              ? "This knowledge check is marked complete. You can review the explanations above."
                              : "Read the explanations, then retake the quiz. You need 70% to pass."}
                          </p>
                        </div>
                      </div>
                      {!quizResult.passed && (
                        <button
                          type="button"
                          onClick={() => {
                            setQuizAnswers({});
                            setQuizResult(null);
                          }}
                          className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white transition hover:bg-primary"
                        >
                          <RotateCcw className="size-4" /> Try again
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      <button type="button" onClick={submitQuiz} className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3.5 text-sm font-bold text-white transition hover:bg-primary-deep">
                        Check my answers <ArrowRight className="size-4" />
                      </button>
                      {isCompleted && <span className="text-xs font-bold text-[#087A5B]">You&apos;ve passed this quiz before.</span>}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeLesson.type === "assignment" && activeLesson.assignment && (
              <div className="bg-canvas/60 p-5 sm:p-7">
                <div className="mx-auto max-w-3xl">
                  <div className="rounded-[24px] border border-line bg-white p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-primary">Assignment brief</p>
                      <div className="flex flex-wrap gap-2">
                        <Pill tone="amber">{activeLesson.assignment.points} points</Pill>
                        {activeLesson.assignment.dueDate && <Pill tone="neutral">Due {formatDate(activeLesson.assignment.dueDate)}</Pill>}
                      </div>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-ink-soft">{activeLesson.assignment.brief}</p>
                  </div>

                  {existingSubmission && (
                    <div className={cn("mt-4 rounded-[24px] border p-5", existingSubmission.status === "graded" ? "border-mint bg-[#F1FBF6]" : "border-line bg-white")}>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className={cn("inline-flex size-10 items-center justify-center rounded-2xl", existingSubmission.status === "graded" ? "bg-mint-soft text-[#087A5B]" : "bg-[#E6F4FF] text-[#0B63A8]")}>
                            {existingSubmission.status === "graded" ? <CheckCircle2 className="size-5" /> : <Clock className="size-5" />}
                          </span>
                          <div>
                            <p className="text-sm font-extrabold text-ink">
                              {existingSubmission.status === "graded" ? "Graded by your tutor" : "Submitted — waiting for review"}
                            </p>
                            <p className="mt-0.5 text-[11px] font-semibold text-muted">
                              Last submitted {formatDateTime(existingSubmission.submittedAt, { year: false })}
                            </p>
                          </div>
                        </div>
                        {existingSubmission.status === "graded" && (
                          <p className="font-display text-3xl font-extrabold text-ink">
                            {existingSubmission.grade}<span className="text-sm font-bold text-muted">/100</span>
                          </p>
                        )}
                      </div>
                      {existingSubmission.status === "graded" && existingSubmission.feedback && (
                        <div className="mt-4 rounded-2xl bg-white p-4">
                          <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">Tutor feedback</p>
                          <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{existingSubmission.feedback}</p>
                        </div>
                      )}
                    </div>
                  )}

                  <form onSubmit={handleAssignmentSubmit} className="mt-4 rounded-[24px] border border-line bg-white p-5">
                    <p className="text-sm font-extrabold text-ink">
                      {existingSubmission ? "Update your submission" : "Your submission"}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted">
                      {existingSubmission?.status === "graded"
                        ? "Submitting a new version will send it back to your tutor for regrading."
                        : "You can edit and resubmit before the deadline. Your latest version is what counts."}
                    </p>
                    <textarea
                      value={assignmentText}
                      onChange={(e) => setAssignmentText(e.target.value)}
                      rows={6}
                      placeholder="Share your thinking, process and what you learned…"
                      aria-label="Assignment response"
                      className="mt-4 w-full resize-y rounded-2xl border border-line bg-canvas/50 px-4 py-3 text-sm leading-relaxed text-ink placeholder:text-muted focus:border-primary focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary/10"
                    />
                    {activeLesson.assignment.submissionType === "text-link" && (
                      <div className="mt-3">
                        <label htmlFor="assignment-link" className="mb-1.5 block text-xs font-extrabold text-ink">
                          Link to your work <span className="font-semibold text-muted">(Figma, Google Doc, GitHub, video…)</span>
                        </label>
                        <input
                          id="assignment-link"
                          type="url"
                          value={assignmentLink}
                          onChange={(e) => setAssignmentLink(e.target.value)}
                          placeholder="https://…"
                          className="w-full rounded-2xl border border-line bg-white px-4 py-3 text-sm font-semibold text-ink placeholder:text-muted focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
                        />
                      </div>
                    )}
                    {activeLesson.assignment.submissionType === "file" && (
                      <div className="mt-3">
                        <label htmlFor="assignment-file" className="mb-1.5 block text-xs font-extrabold text-ink">
                          Upload a file <span className="font-semibold text-muted">(PDF, PNG, JPG — demo records the filename only)</span>
                        </label>
                        <input
                          id="assignment-file"
                          type="file"
                          onChange={(e) => setAssignmentFile(e.target.files?.[0]?.name ?? "")}
                          className="block w-full cursor-pointer rounded-2xl border border-dashed border-line-strong bg-canvas/50 px-4 py-3 text-sm font-semibold text-ink file:mr-3 file:rounded-full file:border-0 file:bg-ink file:px-4 file:py-2 file:text-xs file:font-bold file:text-white"
                        />
                        {assignmentFile && <p className="mt-1.5 text-xs font-semibold text-muted">Selected: {assignmentFile}</p>}
                      </div>
                    )}
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <button type="submit" className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3.5 text-sm font-bold text-white shadow-[0_10px_22px_-16px_rgba(91,75,255,0.45)] transition hover:bg-primary-deep">
                        {existingSubmission ? "Submit updated version" : "Submit assignment"} <ArrowRight className="size-4" />
                      </button>
                      <span className="text-[11px] font-semibold text-muted">Submitting marks this lesson complete.</span>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {activeLesson.type === "live" && (
              <div className="bg-canvas/60 p-5 sm:p-7">
                <div className="mx-auto max-w-3xl">
                  <div className="relative overflow-hidden rounded-[28px] bg-ink p-6 text-white sm:p-8">
                    <div className="dot-grid-light pointer-events-none absolute inset-0 opacity-30" />
                    <div className="pointer-events-none absolute -right-14 -top-16 size-60 rounded-full bg-primary/55 blur-3xl" />
                    <div className="relative">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] backdrop-blur">
                          <span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" /><span className="relative inline-flex size-2 rounded-full bg-emerald-400" /></span>
                          Live class
                        </span>
                        <span className="rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-bold text-white/70">
                          {nextSession ? providerLabel(nextSession.provider) : "Google Meet-ready"}
                        </span>
                      </div>
                      <h3 className="font-display mt-5 max-w-xl text-balance text-2xl font-extrabold leading-tight sm:text-3xl">
                        {nextSession?.title ?? "Live session scheduled by your institution"}
                      </h3>
                      <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/70">
                        {activeLesson.summary ?? "Bring your work-in-progress and questions. Your mentor will guide the session live."}
                      </p>

                      {nextSession && (
                        <>
                          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-bold text-white/85">
                            <span className="inline-flex items-center gap-2"><CalendarDays className="size-4 text-amber" /> {formatDate(nextSession.startsAt, { weekday: true })}</span>
                            <span className="inline-flex items-center gap-2"><Clock className="size-4 text-amber" /> {formatTime(nextSession.startsAt)} · {nextSession.durationMin} min</span>
                            <span className="inline-flex items-center gap-2"><Avatar name={nextSession.host} size={24} /> {nextSession.host}</span>
                          </div>
                          <div className="mt-7 flex flex-wrap gap-3">
                            <a
                              href={nextSession.joinUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="group inline-flex items-center gap-2 rounded-full bg-white px-5 py-3.5 text-sm font-bold text-ink transition hover:bg-primary hover:text-white"
                            >
                              Join in {providerLabel(nextSession.provider)} <ExternalLink className="size-4" />
                            </a>
                            <button
                              type="button"
                              onClick={() =>
                                downloadIcs({
                                  title: nextSession.title,
                                  description: `${course.title} · ${providerLabel(nextSession.provider)} live class with ${nextSession.host}`,
                                  startIso: nextSession.startsAt,
                                  durationMin: nextSession.durationMin,
                                  url: nextSession.joinUrl,
                                })
                              }
                              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-white/20"
                            >
                              <CalendarDays className="size-4" /> Add to calendar
                            </button>
                          </div>
                          <p className="mt-4 text-[11px] font-medium leading-relaxed text-white/45">
                            The join link opens {providerLabel(nextSession.provider)} in a new tab. In this demo it leads to the provider home page.
                          </p>
                        </>
                      )}
                    </div>
                  </div>

                  {sessions.length > 0 && (
                    <div className="mt-5 rounded-[24px] border border-line bg-white p-5">
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">All sessions in this course</p>
                      <div className="mt-3 space-y-2.5">
                        {sessions.map((s) => (
                          <div key={s.id} className="flex flex-col gap-2 rounded-2xl bg-canvas/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-start gap-3">
                              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-primary shadow-sm"><Video className="size-4" /></span>
                              <div>
                                <p className="text-sm font-extrabold text-ink">{s.title}</p>
                                <p className="mt-0.5 text-[11px] font-semibold text-muted">{formatDateTime(s.startsAt)} · {s.durationMin} min · {s.host}</p>
                              </div>
                            </div>
                            <span className="w-fit rounded-full bg-white px-2.5 py-1 text-[10px] font-extrabold text-ink-soft ring-1 ring-line">{providerLabel(s.provider)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setLessonComplete(course.id, activeLesson.id, !isCompleted)}
                      className={cn(
                        "inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-bold transition",
                        isCompleted ? "border border-line bg-white text-ink-soft" : "bg-ink text-white hover:bg-primary",
                      )}
                    >
                      {isCompleted ? <CheckCircle2 className="size-4 text-mint" /> : <Check className="size-4" />}
                      {isCompleted ? "Session marked complete" : "Mark session complete"}
                    </button>
                    {nextLessonId && (
                      <button type="button" onClick={() => selectLesson(nextLessonId)} className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-3 text-sm font-bold text-ink transition hover:border-ink">
                        Next lesson <ArrowRight className="size-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Lesson overview */}
            <div className="border-t border-line p-5 sm:p-6">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                <div className="max-w-2xl">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-primary">About this lesson</p>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                    {activeLesson.summary ?? "Work through the lesson, then mark it complete to keep your progress moving."}
                  </p>
                  {activeLesson.keyPoints && activeLesson.keyPoints.length > 0 && activeLesson.type !== "reading" && (
                    <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {activeLesson.keyPoints.map((point) => (
                        <li key={point} className="flex items-start gap-2.5 text-xs font-semibold leading-relaxed text-ink-soft">
                          <Check className="mt-0.5 size-3.5 shrink-0 text-mint" strokeWidth={3} /> {point}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    disabled={!prevLessonId}
                    onClick={() => prevLessonId && selectLesson(prevLessonId)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-4 py-2.5 text-xs font-bold text-ink-soft transition hover:border-ink hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft className="size-3.5" /> Previous
                  </button>
                  <button
                    type="button"
                    disabled={!nextLessonId}
                    onClick={() => nextLessonId && selectLesson(nextLessonId)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-xs font-bold text-white transition hover:bg-primary disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next lesson <ChevronRight className="size-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Discussion */}
          <div className="rounded-[28px] border border-line bg-white p-5 shadow-card sm:p-6">
            <button type="button" onClick={() => setShowDiscussion((v) => !v)} className="flex w-full items-center justify-between gap-4 text-left">
              <div className="flex items-center gap-3">
                <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-primary-soft text-primary-deep"><MessageSquare className="size-5" /></span>
                <div>
                  <p className="font-display text-lg font-extrabold text-ink">Lesson discussion & questions</p>
                  <p className="mt-0.5 text-xs font-semibold text-muted">{coursePostsCount} course discussion{coursePostsCount === 1 ? "" : "s"} · Ask, share and help a peer</p>
                </div>
              </div>
              <ChevronDown className={cn("size-5 shrink-0 text-muted transition", showDiscussion && "rotate-180")} />
            </button>
            {showDiscussion && (
              <div className="mt-5 border-t border-line pt-5">
                <CommunityFeed courseId={course.id} showSidebar={false} />
              </div>
            )}
          </div>
        </div>

        {/* Desktop outline */}
        <aside className="hidden xl:block">
          <div className="sticky top-24">
            <div className="rounded-[28px] border border-line bg-white p-4 shadow-card">
              <div className="flex items-center justify-between px-1 pb-3">
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">Course content</p>
                  <h3 className="font-display mt-1 text-lg font-extrabold text-ink">Your outline</h3>
                </div>
                <span className="rounded-full bg-primary-soft px-2.5 py-1 text-[11px] font-extrabold text-primary-deep">
                  {progress.completed}/{progress.total}
                </span>
              </div>
              <div className="scroll-slim max-h-[calc(100vh-190px)] overflow-y-auto pr-1">
                <OutlineList course={course} activeId={activeId} completedIds={completedIds} onSelect={selectLesson} />
              </div>
            </div>
          </div>
        </aside>
      </div>
    </>
  );

  return (
    <AppShell workspace="learn">
      {content}

      {/* Floating lesson navigation on mobile */}
      <div className="fixed inset-x-4 bottom-4 z-30 flex items-center justify-between gap-3 rounded-full border border-line bg-white/95 px-3 py-2 shadow-soft backdrop-blur xl:hidden">
        <button
          type="button"
          disabled={!prevLessonId}
          onClick={() => prevLessonId && selectLesson(prevLessonId)}
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold text-ink-soft disabled:opacity-35"
        >
          <ChevronLeft className="size-4" /> Prev
        </button>
        <span className="text-[11px] font-extrabold text-ink">{progress.percent}% complete</span>
        <button
          type="button"
          disabled={!nextLessonId}
          onClick={() => nextLessonId && selectLesson(nextLessonId)}
          className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-xs font-bold text-white disabled:opacity-35"
        >
          Next <ChevronRight className="size-4" />
        </button>
      </div>
    </AppShell>
  );
}
