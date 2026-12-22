"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  Clock,
  Plus,
  Sparkles,
  Star,
  TrendingUp,
  Users,
  Video,
  Wallet,
} from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { NewCourseModal } from "@/components/admin/NewCourseModal";
import { Avatar, Pill } from "@/components/ui";
import { useDemo } from "@/lib/store";
import { CATEGORY_META } from "@/lib/seed";
import {
  compact,
  formatDate,
  formatTime,
  getCourse,
  getUser,
  money,
  timeAgo,
} from "@/lib/utils";

export default function StudioOverviewPage() {
  const { state, currentUser } = useDemo();
  const [newOpen, setNewOpen] = useState(false);
  if (!currentUser) return null;

  const myCourses = state.courses.filter((c) => c.tutorId === currentUser.id);
  const myIds = new Set(myCourses.map((c) => c.id));
  const learners = myCourses.reduce((sum, c) => sum + c.students, 0);
  const avgRating = myCourses.length > 0 ? myCourses.reduce((sum, c) => sum + c.rating, 0) / myCourses.length : 0;
  const sales = myCourses.reduce((sum, c) => sum + c.students * c.price, 0);
  const sessions = state.liveSessions
    .filter((s) => myIds.has(s.courseId))
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const nextSession = sessions[0] ?? null;
  const pendingSubs = state.submissions
    .filter((s) => myIds.has(s.courseId) && s.status === "submitted")
    .sort((a, b) => a.submittedAt.localeCompare(b.submittedAt));
  const gradedSubs = state.submissions.filter((s) => myIds.has(s.courseId) && s.status === "graded");

  return (
    <AppShell workspace="studio">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Tutor studio</p>
          <h1 className="font-display mt-1.5 text-3xl font-extrabold leading-tight text-ink sm:text-[36px]">
            Welcome back, {currentUser.name.split(" ")[0]}.
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
            {pendingSubs.length > 0
              ? `${pendingSubs.length} submission${pendingSubs.length === 1 ? "" : "s"} need${pendingSubs.length === 1 ? "s" : ""} your feedback and ${sessions.length} live class${sessions.length === 1 ? "" : "es"} are on your schedule.`
              : "All caught up on grading. Your learners are lucky to have you."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/studio/grading" className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-3 text-sm font-bold text-ink transition hover:border-ink">
            <ClipboardCheck className="size-4" /> Grading queue
          </Link>
          <button
            type="button"
            onClick={() => setNewOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-white shadow-[0_10px_22px_-16px_rgba(91,75,255,0.45)] transition hover:bg-primary-deep"
          >
            <Plus className="size-4" /> New course
          </button>
        </div>
      </div>

      {/* Colourful activity cards */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#5B4BFF] to-[#7B6BFF] p-5 text-white shadow-[0_10px_22px_-18px_rgba(91,75,255,0.4)]">
          <div className="dot-grid-light pointer-events-none absolute inset-0 opacity-25" />
          <div className="relative flex items-start justify-between">
            <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-white/15"><Users className="size-5" /></span>
            <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide">Lifetime</span>
          </div>
          <p className="font-display relative mt-5 text-3xl font-extrabold leading-none">{compact(learners)}</p>
          <p className="relative mt-1.5 text-xs font-semibold text-white/70">Learners reached across your courses</p>
        </div>
        <div className="relative overflow-hidden rounded-[28px] bg-[#FFE9DA] p-5 text-ink">
          <div className="pointer-events-none absolute -right-8 -top-10 size-32 rounded-full bg-white/55" />
          <div className="relative flex items-start justify-between">
            <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-white text-[#B23A17] shadow-sm"><BookOpen className="size-5" /></span>
            <span className="rounded-full bg-white/70 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-[#B23A17]">{myCourses.length} total</span>
          </div>
          <p className="font-display relative mt-5 text-3xl font-extrabold leading-none">{myCourses.filter((c) => c.status === "published").length}</p>
          <p className="relative mt-1.5 text-xs font-semibold text-ink-soft">Published courses on Planode</p>
        </div>
        <div className="relative overflow-hidden rounded-[28px] bg-[#DFF4FF] p-5 text-ink">
          <div className="pointer-events-none absolute -bottom-10 -right-8 size-32 rounded-full bg-white/55" />
          <div className="relative flex items-start justify-between">
            <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-white text-[#0B63A8] shadow-sm"><ClipboardCheck className="size-5" /></span>
            <span className="rounded-full bg-white/70 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-[#0B63A8]">To review</span>
          </div>
          <p className="font-display relative mt-5 text-3xl font-extrabold leading-none">{pendingSubs.length}</p>
          <p className="relative mt-1.5 text-xs font-semibold text-ink-soft">Submissions waiting for feedback</p>
        </div>
        <div className="relative overflow-hidden rounded-[28px] bg-mint-soft p-5 text-ink">
          <div className="pointer-events-none absolute -right-8 top-2 size-28 rounded-full bg-white/55" />
          <div className="relative flex items-start justify-between">
            <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-white text-[#087A5B] shadow-sm"><Star className="size-5" /></span>
            <span className="rounded-full bg-white/70 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-[#087A5B]">{gradedSubs.length} graded</span>
          </div>
          <p className="font-display relative mt-5 text-3xl font-extrabold leading-none">{avgRating ? avgRating.toFixed(1) : "—"}</p>
          <p className="relative mt-1.5 text-xs font-semibold text-ink-soft">Average course rating</p>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_350px]">
        <div className="min-w-0 space-y-6">
          {/* Courses */}
          <section>
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Your courses</p>
                <h2 className="font-display mt-1.5 text-2xl font-extrabold text-ink">What you&apos;re teaching.</h2>
              </div>
              <Link href="/studio/courses" className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-extrabold text-ink-soft transition hover:text-primary">
                All courses <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
              </Link>
            </div>
            <div className="space-y-3">
              {myCourses.map((c) => {
                const meta = CATEGORY_META[c.category] ?? { color: "#5B4BFF", soft: "#ECE9FF" };
                const courseSessions = sessions.filter((s) => s.courseId === c.id).length;
                return (
                  <article key={c.id} className="card-lift flex flex-col gap-4 rounded-[26px] border border-line bg-white p-4 shadow-card sm:flex-row sm:items-center">
                    <Link href={`/studio/courses/${c.id}`} className="relative block h-[112px] shrink-0 overflow-hidden rounded-[20px] sm:w-[170px]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={c.cover} alt="" className="h-full w-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-ink/50 via-transparent to-transparent" />
                      <span className="absolute left-2.5 top-2.5 rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide" style={{ background: meta.soft, color: meta.color }}>{c.category}</span>
                    </Link>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Pill tone={c.status === "published" ? "success" : "amber"}>{c.status === "published" ? "Published" : c.status === "review" ? "In review" : "Draft"}</Pill>
                        <span className="text-[11px] font-semibold text-muted">{c.level} · {c.mode === "self-paced" ? "Self-paced" : c.mode === "hybrid" ? "Hybrid" : "Live cohort"}</span>
                      </div>
                      <h3 className="font-display mt-2 line-clamp-2 text-lg font-extrabold leading-snug text-ink">
                        <Link href={`/studio/courses/${c.id}`} className="transition hover:text-primary-deep">{c.title}</Link>
                      </h3>
                      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-semibold text-muted">
                        <span className="inline-flex items-center gap-1.5"><Users className="size-3.5 text-primary" /> {compact(c.students)} learners</span>
                        <span className="inline-flex items-center gap-1.5"><Star className="size-3.5 fill-amber text-amber" strokeWidth={0} /> {c.rating.toFixed(1)} ({c.reviews.toLocaleString("en-US")})</span>
                        <span className="inline-flex items-center gap-1.5"><Video className="size-3.5 text-primary" /> {courseSessions} live session{courseSessions === 1 ? "" : "s"}</span>
                      </div>
                    </div>
                    <Link
                      href={`/studio/courses/${c.id}`}
                      className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-ink px-4 py-2.5 text-xs font-bold text-white transition hover:bg-primary"
                    >
                      Manage <ArrowUpRight className="size-3.5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </Link>
                  </article>
                );
              })}
              {myCourses.length === 0 && (
                <div className="rounded-[26px] border border-dashed border-line-strong bg-white/70 p-8 text-center">
                  <p className="font-display text-lg font-extrabold text-ink">You don&apos;t have any courses yet</p>
                  <p className="mt-1 text-sm text-muted">Create your first course and start shaping the curriculum.</p>
                  <button type="button" onClick={() => setNewOpen(true)} className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-white">
                    <Plus className="size-4" /> New course
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* Grading queue preview */}
          <section>
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Grading queue</p>
                <h2 className="font-display mt-1.5 text-2xl font-extrabold text-ink">Feedback that keeps learners moving.</h2>
              </div>
              <Link href="/studio/grading" className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-extrabold text-ink-soft transition hover:text-primary">
                Open grading <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
              </Link>
            </div>
            <div className="rounded-[28px] border border-line bg-white p-2 shadow-card">
              {pendingSubs.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-muted">Inbox zero — every submission has feedback.</p>
              ) : (
                pendingSubs.slice(0, 4).map((sub, idx) => {
                  const student = getUser(state, sub.userId);
                  const course = getCourse(state, sub.courseId);
                  const lesson = course?.modules.flatMap((m) => m.lessons).find((l) => l.id === sub.lessonId);
                  return (
                    <div key={sub.id} className={cnRow(idx)}>
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <Avatar user={student} size={38} />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-extrabold text-ink">{student?.name ?? "Learner"} <span className="font-semibold text-muted">· {timeAgo(sub.submittedAt)}</span></p>
                          <p className="mt-0.5 truncate text-xs font-semibold text-muted">{lesson?.title ?? "Assignment"} · {course?.title}</p>
                        </div>
                      </div>
                      <Link href="/studio/grading" className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#FFF3D6] px-4 py-2.5 text-xs font-bold text-[#8A5A00] transition hover:bg-amber">
                        Grade now <ArrowRight className="size-3.5" />
                      </Link>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        </div>

        {/* Right rail */}
        <aside className="space-y-5 xl:sticky xl:top-24">
          {nextSession ? (
            <div className="relative overflow-hidden rounded-[28px] bg-ink p-5 text-white">
              <div className="dot-grid-light pointer-events-none absolute inset-0 opacity-25" />
              <div className="pointer-events-none absolute -right-12 -top-12 size-44 rounded-full bg-primary/60 blur-3xl" />
              <div className="relative">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] backdrop-blur">
                    <span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" /><span className="relative inline-flex size-2 rounded-full bg-emerald-400" /></span>
                    Next live class
                  </span>
                  <span className="text-[10px] font-bold text-white/55">{nextSession.provider === "google-meet" ? "Google Meet" : nextSession.provider === "zoom" ? "Zoom" : "External"}</span>
                </div>
                <p className="mt-5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-white/45">{getCourse(state, nextSession.courseId)?.title}</p>
                <h3 className="font-display mt-1.5 text-balance text-xl font-extrabold leading-tight">{nextSession.title}</h3>
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold text-white/75">
                  <span className="inline-flex items-center gap-1.5"><CalendarDays className="size-3.5 text-amber" /> {formatDate(nextSession.startsAt, { weekday: true })}</span>
                  <span className="inline-flex items-center gap-1.5"><Clock className="size-3.5 text-amber" /> {formatTime(nextSession.startsAt)} · {nextSession.durationMin} min</span>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  <a href={nextSession.joinUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-bold text-ink transition hover:bg-primary hover:text-white">
                    Join class <ArrowUpRight className="size-3.5" />
                  </a>
                  <Link href="/studio/classes" className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/10">
                    Manage classes
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-[28px] border border-line bg-white p-5 shadow-card">
              <h3 className="font-display text-lg font-extrabold text-ink">No live classes scheduled</h3>
              <p className="mt-1.5 text-xs text-muted">Add a session so your cohort knows when to show up.</p>
              <Link href="/studio/classes" className="mt-4 inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-xs font-bold text-white">Schedule a class</Link>
            </div>
          )}

          <div className="rounded-[28px] border border-line bg-white p-5 shadow-card">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold text-ink">Course sales</h3>
              <Wallet className="size-5 text-primary" />
            </div>
            <p className="font-display mt-3 text-3xl font-extrabold leading-none text-ink">{money(sales)}</p>
            <p className="mt-1.5 text-xs font-semibold text-muted">Lifetime course sales at standalone prices (demo)</p>
            <div className="mt-4 space-y-2.5 border-t border-line pt-4">
              {myCourses.slice(0, 3).map((c) => (
                <div key={c.id} className="flex items-center justify-between gap-3 text-xs">
                  <span className="truncate font-semibold text-ink-soft">{c.title.split(":")[0]}</span>
                  <span className="shrink-0 font-extrabold text-ink">{money(c.students * c.price)}</span>
                </div>
              ))}
            </div>
            <Link href="/studio/earnings" className="group mt-4 inline-flex items-center gap-2 text-xs font-extrabold text-primary transition hover:text-primary-deep">
              View earnings breakdown <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="rounded-[28px] bg-[#FFE9DA] p-5">
            <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-white text-[#B23A17] shadow-sm"><Sparkles className="size-5" /></span>
            <h3 className="font-display mt-4 text-lg font-extrabold leading-tight text-ink">A small teaching nudge</h3>
            <p className="mt-2 text-xs leading-relaxed text-ink-soft">
              Learners who get feedback within 48 hours are far more likely to submit the next assignment. One specific strength and one next step is usually enough.
            </p>
            <Link href="/studio/grading" className="group mt-4 inline-flex items-center gap-2 text-xs font-extrabold text-ink transition hover:text-[#B23A17]">
              Clear your grading queue <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="rounded-[28px] border border-line bg-white p-5 shadow-card">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold text-ink">Teaching snapshot</h3>
              <TrendingUp className="size-4 text-muted" />
            </div>
            <div className="mt-4 space-y-2.5">
              <Link href="/studio/courses" className="flex items-center justify-between rounded-2xl bg-canvas px-3.5 py-3 text-xs font-bold text-ink-soft transition hover:bg-primary-soft hover:text-primary-deep">
                <span className="inline-flex items-center gap-2"><BookOpen className="size-4" /> Manage my courses</span>
                <ArrowRight className="size-3.5" />
              </Link>
              <Link href="/studio/classes" className="flex items-center justify-between rounded-2xl bg-canvas px-3.5 py-3 text-xs font-bold text-ink-soft transition hover:bg-primary-soft hover:text-primary-deep">
                <span className="inline-flex items-center gap-2"><Video className="size-4" /> Live classes</span>
                <ArrowRight className="size-3.5" />
              </Link>
              <Link href="/studio/grading" className="flex items-center justify-between rounded-2xl bg-canvas px-3.5 py-3 text-xs font-bold text-ink-soft transition hover:bg-primary-soft hover:text-primary-deep">
                <span className="inline-flex items-center gap-2"><ClipboardCheck className="size-4" /> Grading queue</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>
        </aside>
      </div>

      <NewCourseModal open={newOpen} onClose={() => setNewOpen(false)} workspace="studio" />
    </AppShell>
  );
}

function cnRow(index: number) {
  return `flex flex-col gap-3 rounded-[22px] px-4 py-4 sm:flex-row sm:items-center ${index !== 0 ? "border-t border-line" : ""}`;
}
