"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, Clock, Plus, Search, Star, Users } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { NewCourseModal } from "@/components/admin/NewCourseModal";
import { EmptyState, Pill } from "@/components/ui";
import { useDemo } from "@/lib/store";
import { CATEGORY_META } from "@/lib/seed";
import { cn, compact, courseLessons, formatDuration } from "@/lib/utils";

export default function StudioCoursesPage() {
  const { state, currentUser } = useDemo();
  const [newOpen, setNewOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | "published" | "draft">("all");

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) setQuery(q);
  }, []);

  if (!currentUser) return null;

  const mine = state.courses.filter((c) => c.tutorId === currentUser.id);
  const filtered = mine
    .filter((c) => (status === "all" ? true : status === "published" ? c.status === "published" : c.status !== "published"))
    .filter((c) => {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return `${c.title} ${c.subtitle} ${c.category}`.toLowerCase().includes(q);
    });

  return (
    <AppShell workspace="studio">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Your teaching</p>
          <h1 className="font-display mt-1.5 text-3xl font-extrabold leading-tight text-ink sm:text-[36px]">My courses</h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
            Build modules, upload prerecorded lessons, set prices and manage the timeframes for every course you teach.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setNewOpen(true)}
          className="inline-flex w-fit items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-white shadow-[0_10px_22px_-16px_rgba(91,75,255,0.45)] transition hover:bg-primary-deep"
        >
          <Plus className="size-4" /> New course
        </button>
      </div>

      {/* Filter bar */}
      <div className="mb-6 flex flex-col gap-3 rounded-[26px] border border-line bg-white p-3 shadow-card sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1.5">
          {([
            { key: "all", label: "All", count: mine.length },
            { key: "published", label: "Published", count: mine.filter((c) => c.status === "published").length },
            { key: "draft", label: "Drafts", count: mine.filter((c) => c.status !== "published").length },
          ] as const).map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setStatus(t.key)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition",
                status === t.key ? "bg-ink text-white" : "text-ink-soft hover:bg-canvas hover:text-ink",
              )}
            >
              {t.label}
              <span className={cn("rounded-full px-1.5 py-0.5 text-[10px] font-extrabold", status === t.key ? "bg-white/15 text-white" : "bg-canvas text-muted")}>
                {t.count}
              </span>
            </button>
          ))}
        </div>
        <div className="relative sm:w-[260px]">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search your courses…"
            aria-label="Search your courses"
            className="w-full rounded-full border border-line bg-canvas/60 py-2.5 pl-10 pr-4 text-sm font-semibold text-ink placeholder:text-muted focus:border-primary focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="size-5" />}
          title={mine.length === 0 ? "You haven't created a course yet" : "No courses match that view"}
          text={
            mine.length === 0
              ? "Start with a title and a simple outline. You can add modules, upload recordings and publish when it feels ready."
              : "Try another tab or clear your search to see all of your courses."
          }
          action={
            mine.length === 0 ? (
              <button type="button" onClick={() => setNewOpen(true)} className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-white">
                <Plus className="size-4" /> Create your first course
              </button>
            ) : (
              <button type="button" onClick={() => { setStatus("all"); setQuery(""); }} className="rounded-full bg-ink px-5 py-3 text-sm font-bold text-white">
                Clear filters
              </button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filtered.map((course) => {
            const meta = CATEGORY_META[course.category] ?? { color: "#5B4BFF", soft: "#ECE9FF" };
            const lessons = courseLessons(course);
            const minutes = lessons.reduce((s, { lesson }) => s + lesson.durationMin, 0);
            const enrollments = state.enrollments.filter((e) => e.courseId === course.id).length;
            return (
              <article key={course.id} className="card-lift flex flex-col overflow-hidden rounded-[28px] border border-line bg-white p-3 shadow-card">
                <Link href={`/studio/courses/${course.id}`} className="relative block aspect-[16/9] overflow-hidden rounded-[22px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={course.cover} alt="" className="h-full w-full object-cover transition duration-700 hover:scale-[1.03]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/65 via-ink/5 to-transparent" />
                  <span className="absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.1em]" style={{ background: meta.soft, color: meta.color }}>{course.category}</span>
                  <span className="absolute right-3 top-3">
                    <Pill tone={course.status === "published" ? "success" : course.status === "review" ? "amber" : "neutral"} className="bg-white/90 backdrop-blur">
                      {course.status === "published" ? "Published" : course.status === "review" ? "In review" : "Draft"}
                    </Pill>
                  </span>
                  <div className="absolute inset-x-4 bottom-4">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-white/65">{course.level} · {course.mode === "self-paced" ? "Self-paced" : course.mode === "hybrid" ? "Hybrid" : "Live cohort"}</p>
                    <h2 className="font-display mt-1 line-clamp-2 text-xl font-extrabold leading-tight text-white">{course.title}</h2>
                  </div>
                </Link>
                <div className="flex flex-1 flex-col px-2 pb-1 pt-4">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] font-semibold text-muted">
                    <span className="inline-flex items-center gap-1.5"><BookOpen className="size-3.5 text-primary" /> {lessons.length} lessons</span>
                    <span className="inline-flex items-center gap-1.5"><Clock className="size-3.5 text-primary" /> {formatDuration(minutes)} · {course.durationWeeks}w</span>
                    <span className="inline-flex items-center gap-1.5"><Users className="size-3.5 text-primary" /> {compact(course.students)} learners</span>
                    <span className="inline-flex items-center gap-1.5"><Star className="size-3.5 fill-amber text-amber" strokeWidth={0} /> {course.rating ? course.rating.toFixed(1) : "New"}</span>
                  </div>
                  <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-ink-soft">{course.subtitle}</p>
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                    <span className="text-[11px] font-semibold text-muted">{enrollments} demo enrollment{enrollments === 1 ? "" : "s"}</span>
                    <div className="flex items-center gap-2">
                      <Link href={`/courses/${course.slug}`} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-4 py-2.5 text-xs font-bold text-ink-soft transition hover:border-ink hover:text-ink">
                        View page <ArrowUpRight className="size-3.5" />
                      </Link>
                      <Link href={`/studio/courses/${course.id}`} className="group inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-xs font-bold text-white transition hover:bg-primary">
                        {course.status === "published" ? "Edit course" : "Continue building"} <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <NewCourseModal open={newOpen} onClose={() => setNewOpen(false)} workspace="studio" />
    </AppShell>
  );
}
