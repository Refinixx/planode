"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BadgeCheck, BookOpen, Search, SlidersHorizontal, Sparkles, Star, X } from "lucide-react";
import { PublicShell } from "@/components/site/PublicShell";
import { HeroAvatars, HeroBreadcrumb, HeroPill, HeroShell } from "@/components/site/LightHero";
import { Reveal } from "@/components/ui/Reveal";
import { CourseCard } from "@/components/course/CourseCard";
import { EmptyState } from "@/components/ui";
import { Select } from "@/components/ui/Select";
import { useDemo } from "@/lib/store";
import { CATEGORY_META } from "@/lib/seed";
import { cn } from "@/lib/utils";

type SortKey = "popular" | "rating" | "price-asc" | "price-desc" | "newest";

const LEVELS = ["Beginner", "Intermediate", "Advanced"] as const;
const MODES = [
  { value: "self-paced", label: "Self-paced" },
  { value: "live-cohort", label: "Live cohort" },
  { value: "hybrid", label: "Hybrid" },
] as const;

export default function CoursesPage() {
  const { state } = useDemo();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [level, setLevel] = useState("All");
  const [mode, setMode] = useState("All");
  const [institutionId, setInstitutionId] = useState("All");
  const [sort, setSort] = useState<SortKey>("popular");
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q");
    const cat = params.get("category");
    const inst = params.get("institution");
    const modeParam = params.get("mode");
    if (q) setQuery(q);
    if (cat && (cat === "All" || CATEGORY_META[cat])) setCategory(cat);
    if (inst) setInstitutionId(inst);
    if (modeParam && ["self-paced", "live-cohort", "hybrid"].includes(modeParam)) setMode(modeParam);
  }, []);

  const published = useMemo(
    () => state.courses.filter((c) => c.status === "published"),
    [state.courses],
  );

  const categories = useMemo(() => {
    const set = new Set(published.map((c) => c.category));
    return Array.from(set).sort();
  }, [published]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const instMap = new Map(state.institutions.map((i) => [i.id, i.name.toLowerCase()]));
    const list = published.filter((course) => {
      if (category !== "All" && course.category !== category) return false;
      if (level !== "All" && course.level !== level) return false;
      if (mode !== "All" && course.mode !== mode) return false;
      if (institutionId !== "All" && course.institutionId !== institutionId) return false;
      if (q) {
        const haystack = [
          course.title,
          course.subtitle,
          course.description,
          course.category,
          course.level,
          ...course.skills,
          instMap.get(course.institutionId) ?? "",
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sort === "rating") return b.rating - a.rating;
      if (sort === "price-asc") return a.price - b.price;
      if (sort === "price-desc") return b.price - a.price;
      if (sort === "newest") return b.createdAt.localeCompare(a.createdAt);
      return b.students - a.students;
    });
    return sorted;
  }, [published, state.institutions, query, category, level, mode, institutionId, sort]);

  const activeCount =
    (category !== "All" ? 1 : 0) +
    (level !== "All" ? 1 : 0) +
    (mode !== "All" ? 1 : 0) +
    (institutionId !== "All" ? 1 : 0) +
    (query.trim() ? 1 : 0);

  const clearAll = () => {
    setQuery("");
    setCategory("All");
    setLevel("All");
    setMode("All");
    setInstitutionId("All");
    setSort("popular");
  };

  const filterPanel = (
    <div className="space-y-7">
      <div>
        <p className="mb-3 text-[11px] font-extrabold uppercase tracking-[0.16em] text-muted">Subject</p>
        <div className="space-y-1">
          {["All", ...categories].map((cat) => {
            const count = cat === "All" ? published.length : published.filter((c) => c.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  "flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm font-bold transition",
                  category === cat ? "bg-primary-soft text-primary-deep" : "text-ink-soft hover:bg-canvas",
                )}
              >
                <span>{cat}</span>
                <span className="text-[11px] font-bold text-muted">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p className="mb-3 text-[11px] font-extrabold uppercase tracking-[0.16em] text-muted">Level</p>
        <div className="flex flex-wrap gap-2">
          {["All", ...LEVELS].map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevel(lvl)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-bold transition",
                level === lvl
                  ? "border-ink bg-ink text-white"
                  : "border-line bg-white text-ink-soft hover:border-line-strong",
              )}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-3 text-[11px] font-extrabold uppercase tracking-[0.16em] text-muted">How it&apos;s taught</p>
        <div className="space-y-1.5">
          {[{ value: "All", label: "Any format" }, ...MODES].map((m) => (
            <button
              key={m.value}
              type="button"
              onClick={() => setMode(m.value)}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-bold transition",
                mode === m.value ? "bg-primary-soft text-primary-deep" : "text-ink-soft hover:bg-canvas",
              )}
            >
              <span
                className={cn(
                  "inline-flex size-4 items-center justify-center rounded-full border-2",
                  mode === m.value ? "border-primary" : "border-line-strong",
                )}
              >
                {mode === m.value && <span className="size-1.5 rounded-full bg-primary" />}
              </span>
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-3 text-[11px] font-extrabold uppercase tracking-[0.16em] text-muted">Institution</p>
        <Select
          value={institutionId}
          onChange={setInstitutionId}
          ariaLabel="Institution"
          options={[
            { value: "All", label: "All institutions" },
            ...state.institutions.map((inst) => ({ value: inst.id, label: inst.name })),
          ]}
        />
      </div>

      {activeCount > 0 && (
        <button
          type="button"
          onClick={clearAll}
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-primary transition hover:text-primary-deep"
        >
          <X className="size-3.5" /> Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <PublicShell>
      {/* Hero band — white search-first design with fanned real people photos */}
      <HeroShell glow="sky">
        <div className="grid grid-cols-1 items-center gap-10 px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-[1.04fr_0.96fr] lg:gap-8 lg:px-14 lg:py-16">
          <div className="min-w-0">
            <Reveal>
              <HeroBreadcrumb crumb="Courses" />
              <HeroPill>Course catalog</HeroPill>
              <h1 className="font-display mt-5 text-balance text-4xl font-extrabold leading-[1.02] text-ink sm:text-5xl lg:text-[56px] xl:text-[60px]">
                Find the course that fits your{" "}
                <span className="display-italic text-[1.12em] font-normal text-primary">next move.</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
                {published.length} expert-led courses from {state.institutions.length} institutions.
                Learn at your own pace or join a live cohort — every course ends with a verified
                certificate.
              </p>

              <div className="relative mt-7 max-w-xl">
                <Search className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2 text-muted" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Try “design”, “SQL” or “marketing”…"
                  aria-label="Search courses"
                  className="h-14 w-full rounded-full border border-line bg-white pl-[52px] pr-14 text-sm font-bold text-ink shadow-card placeholder:font-medium placeholder:text-muted focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="absolute right-4 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-canvas text-ink-soft transition hover:bg-ink hover:text-white"
                  >
                    <X className="size-4" />
                  </button>
                )}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {[
                  { label: "Self-paced", icon: BookOpen },
                  { label: "Live cohorts", icon: Sparkles },
                  { label: "Verified certificates", icon: BadgeCheck },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <span
                      key={item.label}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white/80 px-3.5 py-2 text-xs font-bold text-ink-soft"
                    >
                      <Icon className="size-3.5 text-primary" /> {item.label}
                    </span>
                  );
                })}
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <HeroAvatars
                  srcs={["/images/people/portrait-1.jpg", "/images/people/portrait-2.jpg", "/images/people/portrait-5.jpg", "/images/people/portrait-6.jpg"]}
                />
                <p className="flex items-center gap-2 text-xs font-semibold text-muted">
                  <Star className="size-4 fill-amber text-amber" strokeWidth={0} />
                  <span>
                    <span className="font-extrabold text-ink">4.9 average</span> from 12,400+ reviews
                    <br />
                    48,000+ learners across 190+ countries.
                  </span>
                </p>
              </div>
            </Reveal>
          </div>

          <Reveal delay={120}>
            <div className="relative mx-auto h-[350px] w-full max-w-[500px] sm:h-[410px]">
              <div className="blob-drift absolute right-2 top-0 size-52 rounded-full bg-[#DDEBFF]" />
              <div className="spin-slow absolute -bottom-6 left-2 size-48 rounded-full border-dashed border-[26px] border-[#FFE4D4]/80" />

              <div className="media-anim absolute right-0 top-5 z-10 h-[78%] w-[74%] rotate-[2deg] overflow-hidden rounded-[36px] border-[6px] border-white bg-canvas shadow-soft">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/people/group-2.jpg"
                  alt="Planode learners collaborating around a table"
                  className="h-full w-full object-cover object-[50%_40%]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-transparent" />
              </div>

              <div className="media-anim absolute left-0 top-0 z-20 aspect-[4/3] w-[45%] -rotate-[5deg] overflow-hidden rounded-[26px] border-[5px] border-white bg-canvas shadow-soft">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/people/team-collab.jpg"
                  alt="A group of learners sharing ideas around laptops"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="media-anim absolute bottom-0 right-0 z-20 aspect-[4/3] w-[42%] rotate-[4deg] overflow-hidden rounded-[24px] border-[5px] border-white bg-canvas shadow-soft">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/people/group-5.jpg"
                  alt="Learners studying together in a course cohort"
                  className="h-full w-full object-cover object-[52%_42%]"
                />
              </div>

              <div className="glass animate-float absolute bottom-9 left-1 z-30 flex items-center gap-2.5 rounded-2xl border border-white/80 px-3 py-2.5 shadow-float">
                <span className="inline-flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary-deep">
                  <BookOpen className="size-4" />
                </span>
                <span>
                  <span className="block text-[9px] font-extrabold uppercase tracking-[0.12em] text-muted">
                    Course catalog
                  </span>
                  <span className="block text-xs font-extrabold text-ink">
                    {published.length}+ expert-led courses
                  </span>
                </span>
              </div>

              <div className="glass animate-float-slow absolute right-1 top-0 z-30 hidden items-center gap-2 rounded-2xl border border-white/80 px-3 py-2.5 shadow-float sm:flex">
                <span className="inline-flex size-9 items-center justify-center rounded-xl bg-[#FFF3D6] text-[#A46A00]">
                  <Star className="size-4 fill-current" strokeWidth={0} />
                </span>
                <span>
                  <span className="block text-[9px] font-extrabold uppercase tracking-[0.12em] text-muted">
                    Learner rating
                  </span>
                  <span className="block text-xs font-extrabold text-ink">4.9 / 5 · 12.4k reviews</span>
                </span>
              </div>

              <Sparkles className="absolute left-[42%] top-[30%] z-20 size-7 text-primary" />
            </div>
          </Reveal>
        </div>
      </HeroShell>

      {/* Results */}
      <section className="mx-auto max-w-[1320px] px-5 py-9 sm:px-8 lg:py-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[250px_1fr]">
          <aside className="hidden lg:block">
            <div className="sticky top-28 rounded-[28px] border border-line bg-white p-5 shadow-card">
              <div className="mb-5 flex items-center justify-between">
                <p className="font-display text-lg font-extrabold text-ink">Refine</p>
                <SlidersHorizontal className="size-4 text-muted" />
              </div>
              {filterPanel}
            </div>
          </aside>

          <div>
            <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setFiltersOpen((v) => !v)}
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-sm font-bold text-ink lg:hidden"
                >
                  <SlidersHorizontal className="size-4" /> Filters
                  {activeCount > 0 && (
                    <span className="inline-flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-extrabold text-white">
                      {activeCount}
                    </span>
                  )}
                </button>
                <p className="text-sm font-bold text-ink-soft">
                  <span className="text-ink">{filtered.length}</span> {filtered.length === 1 ? "course" : "courses"}
                  {category !== "All" && (
                    <span className="font-semibold text-muted"> in {category}</span>
                  )}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor="sort" className="text-xs font-bold uppercase tracking-wider text-muted">
                  Sort
                </label>
                <Select
                  id="sort"
                  value={sort}
                  onChange={(next) => setSort(next as SortKey)}
                  ariaLabel="Sort courses"
                  variant="pill"
                  align="right"
                  options={[
                    { value: "popular", label: "Most popular" },
                    { value: "rating", label: "Highest rated" },
                    { value: "price-asc", label: "Price: low to high" },
                    { value: "price-desc", label: "Price: high to low" },
                    { value: "newest", label: "Newest" },
                  ]}
                />
              </div>
            </div>

            {filtersOpen && (
              <div className="mb-7 rounded-[28px] border border-line bg-white p-5 shadow-card lg:hidden">
                {filterPanel}
                <button
                  type="button"
                  onClick={() => setFiltersOpen(false)}
                  className="mt-5 w-full rounded-full bg-ink px-4 py-3 text-sm font-bold text-white"
                >
                  Show {filtered.length} {filtered.length === 1 ? "course" : "courses"}
                </button>
              </div>
            )}

            {activeCount > 0 && (
              <div className="mb-6 flex flex-wrap items-center gap-2">
                {query.trim() && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-ink-soft ring-1 ring-line"
                  >
                    “{query.trim()}” <X className="size-3.5" />
                  </button>
                )}
                {category !== "All" && (
                  <button
                    type="button"
                    onClick={() => setCategory("All")}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-ink-soft ring-1 ring-line"
                  >
                    {category} <X className="size-3.5" />
                  </button>
                )}
                {level !== "All" && (
                  <button
                    type="button"
                    onClick={() => setLevel("All")}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-ink-soft ring-1 ring-line"
                  >
                    {level} <X className="size-3.5" />
                  </button>
                )}
                {mode !== "All" && (
                  <button
                    type="button"
                    onClick={() => setMode("All")}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-ink-soft ring-1 ring-line"
                  >
                    {MODES.find((m) => m.value === mode)?.label ?? mode} <X className="size-3.5" />
                  </button>
                )}
                {institutionId !== "All" && (
                  <button
                    type="button"
                    onClick={() => setInstitutionId("All")}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-ink-soft ring-1 ring-line"
                  >
                    {state.institutions.find((i) => i.id === institutionId)?.name} <X className="size-3.5" />
                  </button>
                )}
              </div>
            )}

            {filtered.length === 0 ? (
              <EmptyState
                icon={<Search className="size-5" />}
                title="No courses match those filters yet"
                text="Try a different keyword, clear a filter or explore the full catalog. New courses are added by partner institutions every month."
                action={
                  <button
                    type="button"
                    onClick={clearAll}
                    className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white transition hover:bg-primary"
                  >
                    Clear all filters <ArrowRight className="size-4" />
                  </button>
                }
                className="min-h-[340px]"
              />
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {filtered.map((course, index) => (
                  <Reveal key={course.id} delay={(index % 3) * 70} className="h-full">
                    <CourseCard course={course} />
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
