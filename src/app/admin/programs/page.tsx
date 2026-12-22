"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  ExternalLink,
  Layers,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { EmptyState, FieldLabel, Modal, Pill, inputClass } from "@/components/ui";
import { Select } from "@/components/ui/Select";
import { CATEGORY_META } from "@/lib/seed";
import { useDemo } from "@/lib/store";
import type { Program } from "@/lib/types";
import {
  cn,
  coursesForProgram,
  formatDuration,
  getInstitution,
  money,
  slugify,
  uid,
} from "@/lib/utils";

function blankProgram(institutionId: string): Program {
  return {
    id: "",
    slug: "",
    title: "",
    subtitle: "",
    description: "",
    institutionId,
    courseIds: [],
    price: 149,
    durationWeeks: 10,
    level: "Beginner",
    certificateTitle: "",
    cover: "/images/design.jpg",
    accent: "#5B4BFF",
    featured: false,
    status: "draft",
    students: 0,
    rating: 0,
    outcomes: [],
  };
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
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

function ProgramEditorModal({
  initial,
  onClose,
}: {
  initial: Program;
  onClose: () => void;
}) {
  const { state, saveProgram, toast } = useDemo();
  const isNew = !initial.id;
  const [title, setTitle] = useState(initial.title);
  const [subtitle, setSubtitle] = useState(initial.subtitle);
  const [description, setDescription] = useState(initial.description);
  const [institutionId, setInstitutionId] = useState(initial.institutionId || state.institutions[0]?.id || "");
  const [courseIds, setCourseIds] = useState<string[]>(initial.courseIds);
  const [price, setPrice] = useState(String(initial.price));
  const [durationWeeks, setDurationWeeks] = useState(String(initial.durationWeeks));
  const [level, setLevel] = useState<Program["level"]>(initial.level);
  const [certificateTitle, setCertificateTitle] = useState(initial.certificateTitle);
  const [cover, setCover] = useState(initial.cover || "/images/design.jpg");
  const [featured, setFeatured] = useState(initial.featured);
  const [status, setStatus] = useState<Program["status"]>(initial.status);
  const [outcomesText, setOutcomesText] = useState(initial.outcomes.join("\n"));

  const publishedCourses = state.courses.filter((c) => c.status === "published" || courseIds.includes(c.id));
  const covers = Array.from(new Set([...publishedCourses.map((c) => c.cover), "/images/design.jpg", "/images/data.jpg", "/images/marketing.jpg"]));
  const selectedCourses = courseIds
    .map((id) => state.courses.find((c) => c.id === id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));
  const suggestedTotal = selectedCourses.reduce((sum, c) => sum + c.price, 0);
  const selectedWeeks = selectedCourses.reduce((sum, c) => sum + c.durationWeeks, 0);

  const toggleCourse = (id: string) => {
    setCourseIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    const course = state.courses.find((c) => c.id === id);
    if (course && isNew && !courseIds.includes(id)) setCover(course.cover);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3) {
      toast("Give the program a title with at least 3 characters.", "error");
      return;
    }
    if (selectedCourses.length < 1) {
      toast("Choose at least one course to include in the bundle.", "error");
      return;
    }
    if (!subtitle.trim() || subtitle.trim().length < 10) {
      toast("Add a short subtitle explaining the outcome.", "error");
      return;
    }
    const inst = getInstitution(state, institutionId);
    let slug = slugify(title) || `program-${uid("p")}`;
    if (state.programs.some((p) => p.id !== initial.id && p.slug === slug)) slug = `${slug}-${uid("x").slice(-4)}`;
    const outcomes = outcomesText.split("\n").map((s) => s.trim()).filter(Boolean);
    const next: Program = {
      ...initial,
      id: initial.id || slug,
      slug,
      title: title.trim(),
      subtitle: subtitle.trim(),
      description:
        description.trim() ||
        `${title.trim()} is a professional certificate program from ${inst?.name ?? "a Planode partner"}, combining connected courses into one guided path.`,
      institutionId,
      courseIds,
      price: Math.max(0, Math.round(Number(price) || 0)),
      durationWeeks: Math.max(1, Math.round(Number(durationWeeks) || selectedWeeks || 8)),
      level,
      certificateTitle: certificateTitle.trim() || `Professional Certificate in ${title.trim()}`,
      cover,
      accent: inst?.accent ?? initial.accent,
      featured,
      status,
      outcomes:
        outcomes.length > 0
          ? outcomes
          : ["Complete a guided sequence of connected courses", "Build portfolio-ready projects", "Earn a professional certificate"],
    };
    saveProgram(next);
    toast(isNew ? "Program created." : "Program updated.", "success");
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={isNew ? "Create a professional certificate" : "Edit program"}
      description="Bundle connected courses into one guided path with a single professional certificate."
      size="xl"
    >
      <form onSubmit={submit} className="space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <FieldLabel htmlFor="prog-title">Program title</FieldLabel>
            <input id="prog-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Professional Certificate in Brand Strategy" className={inputClass} autoFocus />
          </div>
          <div>
            <FieldLabel htmlFor="prog-subtitle">Subtitle</FieldLabel>
            <input id="prog-subtitle" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="One line on what learners will achieve" className={inputClass} />
          </div>
        </div>

        <div>
          <FieldLabel htmlFor="prog-description" hint="optional">Description</FieldLabel>
          <textarea
            id="prog-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            placeholder="Who is this program for, and what makes the combination powerful?"
            className="w-full resize-y rounded-2xl border border-line bg-white px-4 py-3 text-sm font-medium leading-relaxed text-ink placeholder:text-muted focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <FieldLabel htmlFor="prog-institution">Issuing institution</FieldLabel>
            <Select
              id="prog-institution"
              value={institutionId}
              onChange={setInstitutionId}
              ariaLabel="Institution"
              options={state.institutions.map((i) => ({ value: i.id, label: i.name }))}
            />
          </div>
          <div>
            <FieldLabel htmlFor="prog-level">Level</FieldLabel>
            <Select
              id="prog-level"
              value={level}
              onChange={(next) => setLevel(next as Program["level"])}
              ariaLabel="Level"
              options={["Beginner", "Intermediate", "Advanced"]}
            />
          </div>
          <div>
            <FieldLabel htmlFor="prog-status">Visibility</FieldLabel>
            <Select
              id="prog-status"
              value={status}
              onChange={(next) => setStatus(next as Program["status"])}
              ariaLabel="Visibility"
              options={[
                { value: "draft", label: "Draft (hidden)" },
                { value: "published", label: "Published" },
              ]}
            />
          </div>
        </div>

        {/* Courses */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <FieldLabel>Courses in this bundle</FieldLabel>
            <span className="text-[11px] font-semibold text-muted">{selectedCourses.length} selected · {selectedWeeks} weeks total</span>
          </div>
          <div className="grid grid-cols-1 max-h-[280px] gap-2 overflow-y-auto rounded-[22px] border border-line bg-canvas/40 p-2.5 sm:grid-cols-2">
            {publishedCourses.map((c) => {
              const checked = courseIds.includes(c.id);
              const meta = CATEGORY_META[c.category] ?? { color: "#5B4BFF", soft: "#ECE9FF" };
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => toggleCourse(c.id)}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl border p-2.5 text-left transition",
                    checked ? "border-primary bg-white shadow-[0_0_0_3px_rgba(91,75,255,0.08)]" : "border-transparent bg-white/70 hover:border-line-strong",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.cover} alt="" className="size-12 shrink-0 rounded-xl object-cover" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[10px] font-extrabold uppercase tracking-wide" style={{ color: meta.color }}>{c.category} · {c.durationWeeks}w</span>
                    <span className="mt-0.5 line-clamp-2 block text-xs font-extrabold leading-snug text-ink">{c.title}</span>
                    <span className="mt-0.5 block text-[10px] font-semibold text-muted">{money(c.price)} standalone</span>
                  </span>
                  <span className={cn("inline-flex size-5 shrink-0 items-center justify-center rounded-full border-2", checked ? "border-primary bg-primary text-white" : "border-line-strong")}>
                    {checked && <Check className="size-3 stroke-[3]" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <FieldLabel htmlFor="prog-price" hint={suggestedTotal > 0 ? `separately ${money(suggestedTotal)}` : undefined}>Bundle price (USD)</FieldLabel>
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-display text-base font-extrabold text-ink">$</span>
              <input id="prog-price" type="number" min={0} value={price} onChange={(e) => setPrice(e.target.value)} className={cn(inputClass, "pl-8")} />
            </div>
          </div>
          <div>
            <FieldLabel htmlFor="prog-weeks" hint={selectedWeeks > 0 ? `courses total ${selectedWeeks}w` : undefined}>Duration (weeks)</FieldLabel>
            <input id="prog-weeks" type="number" min={1} value={durationWeeks} onChange={(e) => setDurationWeeks(e.target.value)} className={inputClass} />
          </div>
          <div>
            <FieldLabel htmlFor="prog-cert">Certificate title</FieldLabel>
            <input id="prog-cert" value={certificateTitle} onChange={(e) => setCertificateTitle(e.target.value)} placeholder="Professional Certificate in …" className={inputClass} />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <FieldLabel>Cover image</FieldLabel>
            <div className="grid grid-cols-4 gap-2">
              {covers.slice(0, 8).map((src) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setCover(src)}
                  className={cn("relative aspect-[4/3] overflow-hidden rounded-xl border-2 transition", cover === src ? "border-primary ring-4 ring-primary/10" : "border-transparent hover:border-line-strong")}
                  aria-label="Choose cover"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="h-full w-full object-cover" />
                  {cover === src && <span className="absolute right-1 top-1 inline-flex size-4 items-center justify-center rounded-full bg-primary text-white"><Check className="size-2.5" strokeWidth={3} /></span>}
                </button>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl bg-canvas/70 px-4 py-3">
              <div>
                <p className="text-sm font-extrabold text-ink">Feature on homepage & programs page</p>
                <p className="text-[11px] font-semibold text-muted">Featured programs are highlighted first.</p>
              </div>
              <Toggle checked={featured} onChange={setFeatured} label="Feature program" />
            </div>
          </div>
          <div>
            <FieldLabel htmlFor="prog-outcomes" hint="one per line">Learning outcomes</FieldLabel>
            <textarea
              id="prog-outcomes"
              value={outcomesText}
              onChange={(e) => setOutcomesText(e.target.value)}
              rows={5}
              placeholder={"Complete two portfolio-ready projects\nRun a full design sprint from idea to test\nEarn a professional certificate"}
              className="w-full resize-y rounded-2xl border border-line bg-white px-4 py-3 text-sm font-medium leading-relaxed text-ink placeholder:text-muted focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
            />
            <p className="mt-1.5 text-[11px] font-semibold text-muted">Leave blank to use three sensible defaults.</p>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2.5 border-t border-line pt-4 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="inline-flex items-center justify-center rounded-full border border-line px-5 py-3 text-sm font-bold text-ink transition hover:border-ink">
            Cancel
          </button>
          <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-white transition hover:bg-primary-deep">
            <Check className="size-4" /> {isNew ? "Create program" : "Save program"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function AdminProgramsPage() {
  const { state, currentUser, deleteProgram, toast } = useDemo();
  const [editing, setEditing] = useState<Program | null>(null);
  const [editorKey, setEditorKey] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<Program | null>(null);
  if (!currentUser) return null;

  const openNew = () => {
    setEditing(blankProgram(state.institutions[0]?.id ?? ""));
    setEditorKey((k) => k + 1);
  };
  const openEdit = (p: Program) => {
    setEditing(p);
    setEditorKey((k) => k + 1);
  };

  return (
    <AppShell workspace="admin">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Bundles & credentials</p>
          <h1 className="font-display mt-1.5 text-3xl font-extrabold leading-tight text-ink sm:text-[36px]">Programs</h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
            Combine connected courses into professional certificate programs. Bundles are included with All Access, and learners can also buy them directly.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex w-fit items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-white shadow-[0_10px_22px_-16px_rgba(91,75,255,0.45)] transition hover:bg-primary-deep"
        >
          <Plus className="size-4" /> New program
        </button>
      </div>

      {state.programs.length === 0 ? (
        <EmptyState
          icon={<Layers className="size-5" />}
          title="No professional certificates yet"
          text="Bundle two or more connected courses into a guided program and give learners a bigger outcome to aim for."
          action={
            <button type="button" onClick={openNew} className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-white">
              <Plus className="size-4" /> Create your first program
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 xl:grid-cols-3">
          {state.programs.map((program) => {
            const inst = getInstitution(state, program.institutionId);
            const courses = coursesForProgram(state, program);
            return (
              <article key={program.id} className="card-lift flex flex-col overflow-hidden rounded-[28px] border border-line bg-white p-3 shadow-card">
                <div className="relative aspect-[16/10] overflow-hidden rounded-[22px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={program.cover} alt="" className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/5 to-transparent" />
                  <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                    <Pill tone={program.status === "published" ? "success" : "neutral"} className="bg-white/90 backdrop-blur">
                      {program.status === "published" ? "Published" : "Draft"}
                    </Pill>
                    {program.featured && <Pill tone="amber" className="bg-white/90 backdrop-blur">Featured</Pill>}
                  </div>
                  <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-ink backdrop-blur">
                    {courses.length} course{courses.length === 1 ? "" : "s"}
                  </span>
                  <div className="absolute inset-x-4 bottom-4">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-white/70">{inst?.name}</p>
                    <h2 className="font-display mt-1 line-clamp-2 text-xl font-extrabold leading-tight text-white">{program.title}</h2>
                  </div>
                </div>

                <div className="flex flex-1 flex-col px-2 pb-1 pt-4">
                  <p className="line-clamp-2 text-xs leading-relaxed text-ink-soft">{program.subtitle}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {courses.map((c) => (
                      <span key={c.id} className="max-w-full truncate rounded-full bg-canvas px-2.5 py-1 text-[10px] font-bold text-ink-soft">
                        {c.title.split(":")[0]}
                      </span>
                    ))}
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-canvas/70 p-3 text-center">
                    <div>
                      <p className="font-display text-base font-extrabold leading-none text-ink">{money(program.price)}</p>
                      <p className="mt-1 text-[10px] font-semibold text-muted">Bundle price</p>
                    </div>
                    <div>
                      <p className="font-display text-base font-extrabold leading-none text-ink">{program.durationWeeks}w</p>
                      <p className="mt-1 text-[10px] font-semibold text-muted">Duration</p>
                    </div>
                    <div>
                      <p className="font-display text-base font-extrabold leading-none text-ink">{program.rating > 0 ? program.rating.toFixed(1) : "New"}</p>
                      <p className="mt-1 text-[10px] font-semibold text-muted">Rating</p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-4">
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(program)}
                      aria-label={`Delete ${program.title}`}
                      className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-line text-muted transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="size-4" />
                    </button>
                    <div className="flex items-center gap-2">
                      <Link href={`/programs/${program.slug}`} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-4 py-2.5 text-xs font-bold text-ink-soft transition hover:border-ink hover:text-ink">
                        View <ExternalLink className="size-3.5" />
                      </Link>
                      <button type="button" onClick={() => openEdit(program)} className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-xs font-bold text-white transition hover:bg-primary">
                        <Pencil className="size-3.5" /> Edit
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {editing && (
        <ProgramEditorModal key={editorKey} initial={editing} onClose={() => setEditing(null)} />
      )}

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete this program?"
        description={
          deleteTarget
            ? `“${deleteTarget.title}” will be removed from the catalog. The courses inside it stay published and unchanged.`
            : undefined
        }
        size="sm"
      >
        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button type="button" onClick={() => setDeleteTarget(null)} className="inline-flex items-center justify-center rounded-full border border-line px-5 py-3 text-sm font-bold text-ink transition hover:border-ink">
            Keep program
          </button>
          <button
            type="button"
            onClick={() => {
              if (deleteTarget) {
                deleteProgram(deleteTarget.id);
                toast("Program deleted. Its courses remain available.", "info");
              }
              setDeleteTarget(null);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-rose-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-rose-700"
          >
            <Trash2 className="size-4" /> Delete program
          </button>
        </div>
      </Modal>
    </AppShell>
  );
}
