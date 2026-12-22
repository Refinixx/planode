"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, BookOpen, ExternalLink, Pencil, Plus, Search } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { NewCourseModal } from "@/components/admin/NewCourseModal";
import { EmptyState, Pill } from "@/components/ui";
import { Select } from "@/components/ui/Select";
import { useDemo } from "@/lib/store";
import { CATEGORY_META } from "@/lib/seed";
import {
  cn,
  compact,
  courseLessons,
  formatDate,
  getInstitution,
  getUser,
  money,
} from "@/lib/utils";

type StatusFilter = "all" | "published" | "draft" | "review";

export default function AdminCoursesPage() {
  const { state } = useDemo();
  const [newOpen, setNewOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [institutionId, setInstitutionId] = useState("all");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q");
    const inst = params.get("institution");
    if (q) setQuery(q);
    if (inst) setInstitutionId(inst);
  }, []);

  const all = state.courses;
  const filtered = all
    .filter((c) => (status === "all" ? true : c.status === status))
    .filter((c) => institutionId === "all" || c.institutionId === institutionId)
    .filter((c) => {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      const inst = getInstitution(state, c.institutionId)?.name ?? "";
      return `${c.title} ${c.subtitle} ${c.category} ${inst} ${c.level}`.toLowerCase().includes(q);
    })
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const TABS: { key: StatusFilter; label: string; count: number }[] = [
    { key: "all", label: "All courses", count: all.length },
    { key: "published", label: "Published", count: all.filter((c) => c.status === "published").length },
    { key: "draft", label: "Drafts", count: all.filter((c) => c.status === "draft").length },
    { key: "review", label: "In review", count: all.filter((c) => c.status === "review").length },
  ];

  return (
    <AppShell workspace="admin">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Catalog management</p>
          <h1 className="font-display mt-1.5 text-3xl font-extrabold leading-tight text-ink sm:text-[36px]">Courses</h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
            Review every course on the platform, set modules, prices and timeframes, and publish or unpublish with one click.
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

      {/* Tabs and filters */}
      <div className="mb-5 flex flex-col gap-3 rounded-[26px] border border-line bg-white p-3 shadow-card lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setStatus(t.key)}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition",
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
        <div className="flex flex-col gap-2 sm:flex-row">
          <Select
            value={institutionId}
            onChange={setInstitutionId}
            ariaLabel="Filter by institution"
            variant="pill"
            options={[
              { value: "all", label: "All institutions" },
              ...state.institutions.map((inst) => ({ value: inst.id, label: inst.name })),
            ]}
          />
          <div className="relative sm:w-[240px]">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search courses…"
              aria-label="Search courses"
              className="w-full rounded-full border border-line bg-canvas/60 py-2.5 pl-10 pr-4 text-sm font-semibold text-ink placeholder:text-muted focus:border-primary focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="size-5" />}
          title="No courses match those filters"
          text="Try a different search or clear the filters. You can also start a brand-new course from scratch."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <button type="button" onClick={() => { setStatus("all"); setInstitutionId("all"); setQuery(""); }} className="rounded-full border border-line px-5 py-3 text-sm font-bold text-ink">
                Clear filters
              </button>
              <button type="button" onClick={() => setNewOpen(true)} className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-white">
                <Plus className="size-4" /> New course
              </button>
            </div>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-[28px] border border-line bg-white shadow-card">
          <div className="scroll-slim overflow-x-auto">
            <table className="w-full min-w-[1040px] border-collapse text-left">
              <thead>
                <tr className="border-b border-line bg-canvas/40 text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">
                  <th className="px-5 py-4 font-extrabold sm:px-6">Course</th>
                  <th className="px-4 py-4 font-extrabold">Institution & tutor</th>
                  <th className="px-4 py-4 font-extrabold">Format</th>
                  <th className="px-4 py-4 font-extrabold">Price</th>
                  <th className="px-4 py-4 font-extrabold">Content</th>
                  <th className="px-4 py-4 font-extrabold">Status</th>
                  <th className="px-5 py-4 text-right font-extrabold sm:px-6">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => {
                  const inst = getInstitution(state, c.institutionId);
                  const tutor = getUser(state, c.tutorId);
                  const meta = CATEGORY_META[c.category] ?? { color: "#5B4BFF", soft: "#ECE9FF" };
                  const lessons = courseLessons(c).length;
                  const metaMinutes = c.modules.reduce((s, m) => s + m.lessons.reduce((x, l) => x + l.durationMin, 0), 0);
                  return (
                    <tr key={c.id} className="border-b border-line/70 align-middle last:border-0">
                      <td className="px-5 py-4 sm:px-6">
                        <div className="flex items-center gap-3.5">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={c.cover} alt="" className="size-[64px] shrink-0 rounded-2xl object-cover" />
                          <div className="min-w-0 max-w-[300px]">
                            <span className="mb-1 inline-block rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide" style={{ background: meta.soft, color: meta.color }}>{c.category}</span>
                            <Link href={`/admin/courses/${c.id}`} className="line-clamp-2 font-display text-sm font-extrabold leading-snug text-ink transition hover:text-primary">
                              {c.title}
                            </Link>
                            <p className="mt-0.5 text-[11px] font-semibold text-muted">Updated {formatDate(c.updatedAt, { year: false })}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg text-[9px] font-extrabold" style={{ background: inst?.soft, color: inst?.accent }}>{inst?.initials}</span>
                          <span className="whitespace-nowrap text-xs font-extrabold text-ink">{inst?.name}</span>
                        </div>
                        <p className="mt-1 pl-9 text-[11px] font-semibold text-muted">{tutor?.name}</p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="whitespace-nowrap text-xs font-bold text-ink-soft">{c.mode === "self-paced" ? "Self-paced" : c.mode === "hybrid" ? "Hybrid" : "Live cohort"}</p>
                        <p className="mt-0.5 whitespace-nowrap text-[11px] font-semibold text-muted">
                          {c.durationWeeks} weeks
                          {c.startDate ? ` · starts ${formatDate(c.startDate, { year: false })}` : " · start anytime"}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-display whitespace-nowrap text-lg font-extrabold text-ink">{money(c.price)}</p>
                        <p className="mt-0.5 whitespace-nowrap text-[10px] font-semibold text-muted">{c.subscriptionIncluded ? "In memberships" : "Standalone only"}</p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="whitespace-nowrap text-xs font-bold text-ink-soft">{lessons} lessons · {c.modules.length} modules</p>
                        <p className="mt-0.5 whitespace-nowrap text-[11px] font-semibold text-muted">{metaMinutes} min · {compact(c.students)} learners</p>
                      </td>
                      <td className="px-4 py-4">
                        <Pill tone={c.status === "published" ? "success" : c.status === "review" ? "amber" : "neutral"}>
                          {c.status === "published" ? "Published" : c.status === "review" ? "In review" : "Draft"}
                        </Pill>
                      </td>
                      <td className="px-5 py-4 sm:px-6">
                        <div className="flex items-center justify-end gap-2">
                          <Link href={`/courses/${c.slug}`} className="inline-flex size-9 items-center justify-center rounded-full border border-line text-ink-soft transition hover:border-ink hover:text-ink" aria-label={`View public page for ${c.title}`}>
                            <ExternalLink className="size-4" />
                          </Link>
                          <Link href={`/admin/courses/${c.id}`} className="group inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-xs font-bold text-white transition hover:bg-primary">
                            <Pencil className="size-3.5" /> Edit
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-3.5 text-xs font-semibold text-muted sm:px-6">
            <span>Showing {filtered.length} of {all.length} courses</span>
            <Link href="/courses" className="inline-flex items-center gap-1.5 font-extrabold text-primary transition hover:text-primary-deep">
              View public catalog <ArrowUpRight className="size-3.5" />
            </Link>
          </div>
        </div>
      )}

      <NewCourseModal open={newOpen} onClose={() => setNewOpen(false)} workspace="admin" />
    </AppShell>
  );
}
