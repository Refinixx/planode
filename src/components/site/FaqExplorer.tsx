"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, HelpCircle, Search, Sparkles, X } from "lucide-react";
import { FaqAccordion } from "@/components/site/FaqAccordion";
import { FAQS, FAQ_CATEGORIES, type FaqCategoryId } from "@/lib/faqs";
import { cn } from "@/lib/utils";

const TAB_LABELS: Record<FaqCategoryId, string> = {
  "getting-started": "Getting started",
  courses: "Courses",
  "live-classes": "Live classes",
  "certificates-payments": "Payments",
  programs: "Programs",
  institutions: "Institutions",
};

export function FaqExplorer({
  compact = false,
  defaultCategory = "getting-started",
  className,
}: {
  compact?: boolean;
  defaultCategory?: FaqCategoryId;
  className?: string;
}) {
  const [category, setCategory] = useState<FaqCategoryId>(defaultCategory);
  const [query, setQuery] = useState("");

  const searching = query.trim().length > 0;
  const activeCategory = FAQ_CATEGORIES.find((c) => c.id === category) ?? FAQ_CATEGORIES[0];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return FAQS.filter((item) => item.category === category);
    return FAQS.filter((item) => `${item.q} ${item.a}`.toLowerCase().includes(q));
  }, [category, query]);

  const countFor = (id: FaqCategoryId) => FAQS.filter((item) => item.category === id).length;

  return (
    <div className={cn("min-w-0 w-full", className)}>
      {!compact && (
        <div className="relative mb-4">
          <Search className="pointer-events-none absolute left-5 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${FAQS.length} questions — certificates, live classes, payments…`}
            aria-label="Search frequently asked questions"
            className="h-14 w-full rounded-full border border-line bg-white pl-12 pr-12 text-sm font-medium text-ink shadow-card placeholder:text-muted focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
          />
          {searching && (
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
      )}

      {/* Category bar scrolls with the FAQ content and spans the full section width */}
      <div className="mb-6 grid w-full grid-cols-2 gap-2 rounded-[28px] border border-line bg-white p-2.5 shadow-card sm:grid-cols-3">
        {FAQ_CATEGORIES.map((cat) => {
          const active = !searching && category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setCategory(cat.id);
                setQuery("");
              }}
              aria-pressed={active}
              className={cn(
                "group inline-flex min-h-[46px] w-full items-center justify-between gap-2 rounded-[20px] px-3.5 py-2.5 text-left text-xs font-bold transition sm:px-4",
                active
                  ? "bg-ink text-white shadow-sm"
                  : "text-ink-soft hover:bg-canvas hover:text-ink",
              )}
            >
              <span className="truncate">{TAB_LABELS[cat.id]}</span>
              <span
                className={cn(
                  "inline-flex min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-extrabold",
                  active ? "bg-white/15 text-white" : "bg-canvas text-muted group-hover:bg-white",
                )}
              >
                {countFor(cat.id)}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-primary">
            {searching ? <Search className="size-3.5" /> : <Sparkles className="size-3.5" />}
            {searching ? "Search results" : activeCategory.name}
          </p>
          <p className="mt-1 text-xs font-medium leading-relaxed text-muted">
            {searching
              ? `${filtered.length} ${filtered.length === 1 ? "question matches" : "questions match"} “${query.trim()}” across all categories.`
              : activeCategory.blurb}
          </p>
        </div>
        {compact && (
          <Link
            href="/help"
            className="group inline-flex items-center gap-1.5 text-xs font-extrabold text-primary transition hover:text-primary-deep"
          >
            All FAQs <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center rounded-[24px] border border-dashed border-line-strong bg-white px-6 py-12 text-center">
          <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-primary-soft text-primary-deep">
            <HelpCircle className="size-5" />
          </span>
          <p className="font-display mt-3 text-lg font-extrabold text-ink">No questions match that search</p>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted">
            Try a shorter phrase like “certificate”, “live class” or “payout”, or pick a category above.
          </p>
          <button
            type="button"
            onClick={() => setQuery("")}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-xs font-bold text-white transition hover:bg-primary"
          >
            Clear search
          </button>
        </div>
      ) : (
        <FaqAccordion key={searching ? "search" : category} items={filtered.map(({ q, a }) => ({ q, a }))} />
      )}
    </div>
  );
}
