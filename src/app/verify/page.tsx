"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  Building2,
  GraduationCap,
  Search,
  ShieldCheck,
  ShieldX,
  Sparkles,
  UserRound,
} from "lucide-react";
import { PublicShell } from "@/components/site/PublicShell";
import { VerifyHero } from "@/components/site/LightHero";
import { Reveal } from "@/components/ui/Reveal";
import { useDemo } from "@/lib/store";
import { formatDate, getInstitution, getUser } from "@/lib/utils";

export default function VerifyPage() {
  const { state } = useDemo();
  const [code, setCode] = useState("");
  const [submitted, setSubmitted] = useState<string | null>(null);

  const result = useMemo(() => {
    if (!submitted) return null;
    const wanted = submitted.trim().toLowerCase();
    return state.certificates.find((c) => c.code.toLowerCase() === wanted) ?? null;
  }, [state.certificates, submitted]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setSubmitted(code.trim());
  };

  const recipient = result ? getUser(state, result.userId) : null;
  const institution = result ? getInstitution(state, result.institutionId) : null;

  return (
    <PublicShell>
      <VerifyHero />

      <section className="mx-auto max-w-[1320px] px-5 pt-10 sm:px-8">
        <Reveal>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.05fr_0.95fr]">
            {/* Verify form */}
            <div className="relative overflow-hidden rounded-[36px] border border-line bg-white p-6 shadow-card sm:p-9">
              <div className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-primary-soft" />
              <div className="relative">
                <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-primary-soft text-primary-deep">
                  <ShieldCheck className="size-6" />
                </span>
                <h2 className="font-display mt-5 text-2xl font-extrabold leading-tight text-ink sm:text-3xl">
                  Enter a credential ID
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                  Codes look like <span className="font-extrabold text-ink">PLAN-2026-8F3K2A</span>. You
                  will find the ID at the bottom of any certificate.
                </p>

                <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <label htmlFor="credential-code" className="sr-only">
                    Credential ID
                  </label>
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
                    <input
                      id="credential-code"
                      value={code}
                      onChange={(e) => {
                        setCode(e.target.value);
                        setSubmitted(null);
                      }}
                      placeholder="e.g. PLAN-2026-8F3K2A"
                      autoComplete="off"
                      spellCheck={false}
                      className="h-13 w-full rounded-full border border-line bg-white py-3.5 pl-11 pr-4 text-sm font-bold uppercase tracking-wide text-ink placeholder:font-semibold placeholder:normal-case placeholder:tracking-normal placeholder:text-muted focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
                    />
                  </div>
                  <button
                    type="submit"
                    className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-bold text-white transition hover:bg-primary"
                  >
                    Verify credential
                    <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                  </button>
                </form>

                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                    Try a sample:
                  </span>
                  {state.certificates.slice(0, 3).map((cert) => (
                    <button
                      key={cert.id}
                      type="button"
                      onClick={() => {
                        setCode(cert.code);
                        setSubmitted(cert.code);
                      }}
                      className="rounded-full border border-line bg-canvas/60 px-3 py-1.5 text-[11px] font-extrabold text-ink-soft transition hover:border-ink hover:text-ink"
                    >
                      {cert.code}
                    </button>
                  ))}
                </div>

                {/* Result */}
                {submitted && !result && (
                  <div className="animate-panel-in mt-7 flex items-start gap-4 rounded-[26px] border border-[#F2C9C0] bg-[#FFF5F2] p-5" role="status">
                    <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white text-[#B23A17]">
                      <ShieldX className="size-5" />
                    </span>
                    <div>
                      <p className="font-display text-base font-extrabold text-ink">
                        We couldn&apos;t verify “{submitted}”
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                        Check the code for typos. Credential IDs are not case-sensitive, but they do
                        include every dash and letter. If it still fails, ask the learner to reshare
                        their verification link.
                      </p>
                    </div>
                  </div>
                )}

                {result && (
                  <div className="animate-panel-in mt-7 overflow-hidden rounded-[28px] border border-[#BFE7D6] bg-[#F3FBF7]" role="status">
                    <div className="flex items-center gap-2.5 border-b border-[#D6EFE4] bg-white/70 px-5 py-3.5">
                      <BadgeCheck className="size-5 text-[#087A5B]" />
                      <p className="text-sm font-extrabold text-[#075E46]">Valid credential — verified</p>
                      <span className="ml-auto rounded-full bg-[#DFF7EE] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-[#087A5B]">
                        Active
                      </span>
                    </div>
                    <div className="p-5 sm:p-6">
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-muted">
                        Issued to
                      </p>
                      <p className="font-display mt-1 text-2xl font-extrabold text-ink">
                        {recipient?.name ?? "Planode learner"}
                      </p>
                      <p className="mt-4 text-[10px] font-extrabold uppercase tracking-[0.18em] text-muted">
                        Completed
                      </p>
                      <p className="mt-1 text-base font-extrabold leading-snug text-ink">{result.title}</p>
                      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div className="rounded-2xl bg-white px-3.5 py-3">
                          <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">
                            <Building2 className="size-3.5" /> Institution
                          </p>
                          <p className="mt-1 text-xs font-extrabold leading-snug text-ink">
                            {institution?.name ?? "Planode partner"}
                          </p>
                        </div>
                        <div className="rounded-2xl bg-white px-3.5 py-3">
                          <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">
                            <Award className="size-3.5" /> Issued
                          </p>
                          <p className="mt-1 text-xs font-extrabold text-ink">{formatDate(result.issuedAt)}</p>
                        </div>
                        <div className="rounded-2xl bg-white px-3.5 py-3">
                          <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">
                            <GraduationCap className="size-3.5" /> Credential ID
                          </p>
                          <p className="mt-1 text-xs font-extrabold text-ink">{result.code}</p>
                        </div>
                      </div>
                      <Link
                        href={`/certificates/${result.code}`}
                        className="group mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white transition hover:bg-primary"
                      >
                        Open the certificate
                        <ArrowUpRight className="size-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Registry list */}
            <div className="flex flex-col rounded-[36px] border border-line bg-white p-6 shadow-card sm:p-9">
              <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-[#FFF3D6] text-[#A46A00]">
                <Sparkles className="size-6" />
              </span>
              <h2 className="font-display mt-5 text-2xl font-extrabold leading-tight text-ink">
                Recently issued credentials
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                These credentials were issued by partner institutions through Planode.
              </p>
              <div className="mt-6 space-y-3">
                {state.certificates.map((cert) => {
                  const holder = getUser(state, cert.userId);
                  const inst = getInstitution(state, cert.institutionId);
                  return (
                    <button
                      key={cert.id}
                      type="button"
                      onClick={() => {
                        setCode(cert.code);
                        setSubmitted(cert.code);
                      }}
                      className="group flex w-full items-center gap-3.5 rounded-[22px] border border-line bg-canvas/45 p-3.5 text-left transition hover:border-ink/20 hover:bg-white"
                    >
                      <span
                        className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl text-sm font-extrabold"
                        style={{ background: inst?.soft ?? "#ECE9FF", color: inst?.accent ?? "#5B4BFF" }}
                      >
                        {inst?.initials ?? "PL"}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.1em] text-muted">
                          <UserRound className="size-3" /> {holder?.name ?? "Planode learner"}
                        </span>
                        <span className="mt-0.5 block truncate text-[13px] font-extrabold text-ink">
                          {cert.title}
                        </span>
                        <span className="mt-0.5 block text-[11px] font-semibold text-muted">
                          {cert.code} · {formatDate(cert.issuedAt)}
                        </span>
                      </span>
                      <ArrowUpRight className="size-4 shrink-0 text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
                    </button>
                  );
                })}
              </div>
              <p className="mt-6 flex items-start gap-2 text-[11px] leading-relaxed text-muted">
                <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-mint" />
                Demo environment — credentials are illustrative and stored in this browser.
              </p>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 lg:py-24">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-6 rounded-[32px] border border-line bg-white p-7 shadow-card sm:flex-row sm:items-center sm:p-9">
            <div className="flex items-start gap-4">
              <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary-deep">
                <GraduationCap className="size-6" />
              </span>
              <div>
                <h2 className="font-display text-xl font-extrabold text-ink">Want a credential like these?</h2>
                <p className="mt-1 max-w-xl text-sm leading-relaxed text-ink-soft">
                  Complete any course or professional certificate program to unlock a verified
                  certificate you can share with employers.
                </p>
              </div>
            </div>
            <Link
              href="/courses"
              className="group inline-flex shrink-0 items-center gap-2 rounded-full bg-ink px-5 py-3.5 text-sm font-bold text-white transition hover:bg-primary"
            >
              Browse courses <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
            </Link>
          </div>
        </Reveal>
      </section>
    </PublicShell>
  );
}
