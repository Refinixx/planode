"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Award,
  Building2,
  CheckCircle2,
  GraduationCap,
  Plus,
  Power,
  Sparkles,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { FieldLabel, Modal, Pill, inputClass } from "@/components/ui";
import { useDemo } from "@/lib/store";
import { compact, money } from "@/lib/utils";

const ACCENT_PRESETS = ["#5B4BFF", "#0E9F6E", "#E0532F", "#2563EB", "#9333EA", "#F97316", "#0D9488", "#DB2777"];

export default function AdminInstitutionsPage() {
  const { state, addInstitution, updateInstitution, toast } = useDemo();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [accent, setAccent] = useState(ACCENT_PRESETS[0]);
  const [share, setShare] = useState("70");

  const openModal = () => {
    setName("");
    setTagline("");
    setDescription("");
    setAccent(ACCENT_PRESETS[state.institutions.length % ACCENT_PRESETS.length]);
    setShare("70");
    setOpen(true);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 3) {
      toast("Enter the institution's name (at least 3 characters).", "error");
      return;
    }
    if (tagline.trim().length < 5) {
      toast("Add a short tagline that captures what the institution stands for.", "error");
      return;
    }
    const rate = Math.max(0, Math.min(95, Number(share) || 70));
    addInstitution({
      name: name.trim(),
      tagline: tagline.trim(),
      description: description.trim(),
      accent,
      revenueShare: rate / 100,
    });
    toast(`${name.trim()} added as a partner institution.`, "success");
    setOpen(false);
  };

  const totalPaid = state.payouts.filter((p) => p.status === "paid").reduce((s, p) => s + p.amount, 0);
  const totalScheduled = state.payouts.filter((p) => p.status === "scheduled").reduce((s, p) => s + p.amount, 0);

  return (
    <AppShell workspace="admin">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Partner campus</p>
          <h1 className="font-display mt-1.5 text-3xl font-extrabold leading-tight text-ink sm:text-[36px]">Institutions</h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
            Universities, business schools and academies that publish courses on Planode. Each partner gets a dedicated workspace, branded certificates and automated monthly payouts.
          </p>
        </div>
        <button
          type="button"
          onClick={openModal}
          className="inline-flex w-fit items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-white shadow-[0_10px_22px_-16px_rgba(91,75,255,0.45)] transition hover:bg-primary-deep"
        >
          <Plus className="size-4" /> Add institution
        </button>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Partner institutions", value: state.institutions.length, hint: "All verified and active", icon: Building2, bg: "bg-primary-soft", fg: "text-primary-deep" },
          { label: "Total courses", value: state.courses.length, hint: `${state.courses.filter((c) => c.status === "published").length} published`, icon: GraduationCap, bg: "bg-[#FFE9DA]", fg: "text-[#B23A17]" },
          { label: "Institution payouts", value: money(totalPaid), hint: `${money(totalScheduled)} scheduled next`, icon: Wallet, bg: "bg-mint-soft", fg: "text-[#087A5B]" },
          { label: "Professional certificates", value: state.programs.length, hint: "Bundles across partners", icon: Award, bg: "bg-[#FFF3D6]", fg: "text-[#8A5A00]" },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="rounded-[26px] border border-line bg-white p-5 shadow-card">
              <div className="flex items-center justify-between">
                <span className={`inline-flex size-11 items-center justify-center rounded-2xl ${s.bg} ${s.fg}`}><Icon className="size-5" /></span>
                <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">{s.label}</span>
              </div>
              <p className="font-display mt-4 text-3xl font-extrabold leading-none text-ink">{s.value}</p>
              <p className="mt-1.5 text-xs font-semibold text-muted">{s.hint}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {state.institutions.map((inst) => {
          const courses = state.courses.filter((c) => c.institutionId === inst.id);
          const published = courses.filter((c) => c.status === "published");
          const programs = state.programs.filter((p) => p.institutionId === inst.id);
          const learners = published.reduce((sum, c) => sum + c.students, 0);
          const paid = state.payouts.filter((p) => p.institutionId === inst.id && p.status === "paid").reduce((sum, p) => sum + p.amount, 0);
          const tutors = state.users.filter((u) => u.role === "tutor" && u.institutionId === inst.id);
          return (
            <article key={inst.id} className="relative flex flex-col overflow-hidden rounded-[30px] border border-line bg-white p-6 shadow-card">
              <span className="absolute inset-x-0 top-0 h-2" style={{ background: inst.accent }} />
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <span className="font-display inline-flex size-14 shrink-0 items-center justify-center rounded-[20px] text-base font-extrabold" style={{ background: inst.soft, color: inst.accent }}>{inst.initials}</span>
                  <div>
                    <h2 className="font-display text-xl font-extrabold leading-tight text-ink">{inst.name}</h2>
                    <p className="mt-0.5 text-xs font-bold" style={{ color: inst.accent }}>{inst.tagline}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next = inst.status === "active" ? "pending" : "active";
                    updateInstitution(inst.id, { status: next });
                    toast(`${inst.name} is now ${next === "active" ? "active on the campus" : "paused (hidden from payouts)"}.`, "info");
                  }}
                  aria-label={`Toggle status for ${inst.name}`}
                  className="shrink-0"
                >
                  <Pill tone={inst.status === "active" ? "success" : "neutral"}>
                    {inst.status === "active" ? <CheckCircle2 className="size-3" /> : <Power className="size-3" />}
                    {inst.status === "active" ? "Active" : "Paused"}
                  </Pill>
                </button>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-ink-soft">{inst.description}</p>

              <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-canvas/40 p-3">
                <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">Tutors</span>
                {tutors.map((tutor) => (
                  <span key={tutor.id} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1 text-[11px] font-bold text-ink-soft">
                    <span className="inline-flex size-5 items-center justify-center rounded-full bg-mint-soft text-[9px] font-extrabold text-[#087A5B]">
                      {tutor.name.split(" ").map((p) => p[0]).join("").slice(0, 2)}
                    </span>
                    {tutor.name}
                  </span>
                ))}
                {tutors.length === 0 && (
                  <span className="text-[11px] font-semibold text-muted">No tutors yet</span>
                )}
                <Link
                  href="/admin/learners?role=tutor"
                  className="ml-auto inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#087A5B] transition hover:text-[#065F46]"
                >
                  <UserPlus className="size-3.5" /> Manage tutor access
                </Link>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl bg-canvas px-3 py-3">
                  <p className="font-display text-xl font-extrabold leading-none text-ink">{published.length}</p>
                  <p className="mt-1 text-[10px] font-semibold text-muted">Courses live</p>
                </div>
                <div className="rounded-2xl bg-canvas px-3 py-3">
                  <p className="font-display text-xl font-extrabold leading-none text-ink">{programs.length}</p>
                  <p className="mt-1 text-[10px] font-semibold text-muted">Certificates</p>
                </div>
                <div className="rounded-2xl bg-canvas px-3 py-3">
                  <p className="font-display text-xl font-extrabold leading-none text-ink">{compact(learners)}</p>
                  <p className="mt-1 text-[10px] font-semibold text-muted">Learners</p>
                </div>
                <div className="rounded-2xl bg-canvas px-3 py-3">
                  <p className="font-display text-xl font-extrabold leading-none text-ink">{Math.round(inst.revenueShare * 100)}%</p>
                  <p className="mt-1 text-[10px] font-semibold text-muted">Revenue share</p>
                </div>
              </div>

              <div className="mt-5 rounded-2xl bg-canvas/70 p-3.5">
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="font-semibold text-muted">Paid out to date</span>
                  <span className="font-extrabold text-ink">{money(paid)}</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-white">
                  <div className="h-full rounded-full" style={{ width: `${inst.revenueShare * 100}%`, background: inst.accent }} />
                </div>
                <p className="mt-2 text-[10px] font-semibold text-muted">Institution keeps {Math.round(inst.revenueShare * 100)}% of attributed course and program sales; Planode keeps {100 - Math.round(inst.revenueShare * 100)}%.</p>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                <Link href={`/institutions/${inst.slug}`} className="group inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-xs font-bold text-white transition hover:bg-primary">
                  View public page <ArrowUpRight className="size-3.5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
                <Link href={`/admin/courses?institution=${inst.id}`} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-4 py-2.5 text-xs font-bold text-ink-soft transition hover:border-ink hover:text-ink">
                  <GraduationCap className="size-3.5" /> Courses ({courses.length})
                </Link>
                <Link href="/admin/payouts" className="ml-auto inline-flex items-center gap-1.5 text-xs font-extrabold text-primary transition hover:text-primary-deep">
                  Payouts <Wallet className="size-3.5" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-[28px] bg-[#F8F4EC] p-6 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white text-primary shadow-sm"><Sparkles className="size-5" /></span>
          <div>
            <p className="font-display text-lg font-extrabold text-ink">Onboarding a new partner?</p>
            <p className="mt-0.5 max-w-xl text-xs leading-relaxed text-ink-soft">Add the institution here, then create its first course and assign a tutor. The partner will appear on the public institutions page immediately.</p>
          </div>
        </div>
        <button type="button" onClick={openModal} className="inline-flex shrink-0 items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-white transition hover:bg-primary-deep">
          <Plus className="size-4" /> Add institution
        </button>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add a partner institution"
        description="Create the partner's public profile, brand accent and revenue-share agreement. Automations will include them in the next payout run."
        size="lg"
      >
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1.2fr_0.8fr]">
            <div>
              <FieldLabel htmlFor="inst-name">Institution name</FieldLabel>
              <input id="inst-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Lagos School of Design" className={inputClass} autoFocus />
            </div>
            <div>
              <FieldLabel htmlFor="inst-tagline">Tagline</FieldLabel>
              <input id="inst-tagline" value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="e.g. Design for real life." className={inputClass} />
            </div>
          </div>
          <div>
            <FieldLabel htmlFor="inst-desc" hint="optional">Description</FieldLabel>
            <textarea
              id="inst-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="What is this institution known for, and what can learners expect?"
              className="w-full resize-y rounded-2xl border border-line bg-white px-4 py-3 text-sm font-medium leading-relaxed text-ink placeholder:text-muted focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <FieldLabel>Brand accent</FieldLabel>
              <div className="flex flex-wrap items-center gap-2">
                {ACCENT_PRESETS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setAccent(color)}
                    aria-label={`Use accent ${color}`}
                    className={cnSwatch(accent === color)}
                    style={{ background: color }}
                  >
                    {accent === color && <CheckCircle2 className="size-4 text-white" />}
                  </button>
                ))}
                <label className="relative inline-flex size-9 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-line bg-white text-[10px] font-extrabold text-muted">
                  +
                  <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0" aria-label="Custom accent colour" />
                </label>
              </div>
              <div className="mt-3 flex items-center gap-2.5 rounded-2xl bg-canvas/70 px-3.5 py-2.5">
                <span className="font-display inline-flex size-9 items-center justify-center rounded-xl text-xs font-extrabold" style={{ background: `${accent}1A`, color: accent }}>
                  {name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "IN"}
                </span>
                <span className="text-xs font-bold text-ink">{name || "Institution preview"}</span>
              </div>
            </div>
            <div>
              <FieldLabel htmlFor="inst-share" hint="institution keeps">Revenue share</FieldLabel>
              <div className="relative">
                <input id="inst-share" type="number" min={0} max={95} value={share} onChange={(e) => setShare(e.target.value)} className={cnClass()} />
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-extrabold text-muted">%</span>
              </div>
              <p className="mt-2 text-[11px] font-semibold leading-relaxed text-muted">For example, 70% means the institution receives $70 of every $100 in attributed sales. Payouts are sent automatically on the monthly payout day.</p>
            </div>
          </div>
          <div className="flex flex-col-reverse gap-2.5 border-t border-line pt-4 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setOpen(false)} className="inline-flex items-center justify-center rounded-full border border-line px-5 py-3 text-sm font-bold text-ink transition hover:border-ink">
              Cancel
            </button>
            <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-white transition hover:bg-primary-deep">
              <Plus className="size-4" /> Add institution
            </button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}

function cnSwatch(active: boolean) {
  return `inline-flex size-9 items-center justify-center rounded-full border-2 transition ${active ? "border-ink ring-2 ring-ink/15" : "border-transparent hover:scale-105"}`;
}

function cnClass() {
  return "w-full rounded-2xl border border-line bg-white px-4 py-3 pr-9 text-sm font-semibold text-ink focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10";
}
