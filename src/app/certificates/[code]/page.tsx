"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Award, BadgeCheck, CheckCircle2, Printer, Share2, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/brand";
import { EmptyState } from "@/components/ui";
import { useDemo } from "@/lib/store";
import { formatDate, getCourse, getInstitution, getProgram, getUser } from "@/lib/utils";

export default function CertificatePage() {
  const params = useParams();
  const code = decodeURIComponent(String(params?.code ?? ""));
  const { state, toast } = useDemo();
  const certificate = state.certificates.find((c) => c.code.toLowerCase() === code.toLowerCase());

  if (!certificate) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-white px-5">
        <EmptyState
          icon={<ShieldCheck className="size-5" />}
          title="We couldn't verify that credential"
          text={`No certificate with the code “${code}” exists in this demo registry. Double-check the code or ask the learner to share their verification link again.`}
          action={
            <Link href="/" className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white">
              Back to Planode
            </Link>
          }
          className="w-full max-w-xl"
        />
      </div>
    );
  }

  const recipient = getUser(state, certificate.userId);
  const institution = getInstitution(state, certificate.institutionId);
  const course = certificate.courseId ? getCourse(state, certificate.courseId) : null;
  const program = certificate.programId ? getProgram(state, certificate.programId) : null;
  const tutor = course ? getUser(state, course.tutorId) : null;
  const isProgram = Boolean(program);
  const accent = institution?.accent ?? "#5B4BFF";

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast("Verification link copied.", "info");
    } catch {
      toast("Copy this page URL to share the credential.", "info");
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-white px-4 py-5 sm:px-8 sm:py-8">
      <div className="pointer-events-none absolute -left-24 top-10 size-[420px] rounded-full bg-[#FFE2C6] opacity-70 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-0 size-[460px] rounded-full bg-primary-soft blur-3xl" />

      <header className="relative mx-auto flex max-w-[1120px] items-center justify-between gap-4">
        <Logo />
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={share}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-xs font-bold text-ink-soft transition hover:border-ink hover:text-ink"
          >
            <Share2 className="size-3.5" /> Share
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-xs font-bold text-white transition hover:bg-primary"
          >
            <Printer className="size-3.5" /> Print / PDF
          </button>
        </div>
      </header>

      <main className="relative mx-auto max-w-[1120px] py-8 sm:py-10">
        <div className="certificate-paper relative overflow-hidden rounded-[28px] border border-line p-3 shadow-soft sm:rounded-[36px] sm:p-5">
          {/* outer decorative frame */}
          <div className="relative overflow-hidden rounded-[22px] border-2 border-ink/10 px-5 py-10 sm:rounded-[28px] sm:px-12 sm:py-14 lg:px-16">
            <div className="pointer-events-none absolute -left-20 -top-24 size-72 rounded-full opacity-25 blur-3xl" style={{ background: accent }} />
            <div className="pointer-events-none absolute -bottom-24 -right-16 size-80 rounded-full bg-amber/30 blur-3xl" />
            <div className="dot-grid pointer-events-none absolute inset-0 opacity-[0.14]" />

            {/* corner ornaments */}
            <span className="absolute left-5 top-5 size-9 rounded-tl-2xl border-l-2 border-t-2 sm:size-12" style={{ borderColor: `${accent}66` }} />
            <span className="absolute right-5 top-5 size-9 rounded-tr-2xl border-r-2 border-t-2 sm:size-12" style={{ borderColor: `${accent}66` }} />
            <span className="absolute bottom-5 left-5 size-9 rounded-bl-2xl border-b-2 border-l-2 sm:size-12" style={{ borderColor: `${accent}66` }} />
            <span className="absolute bottom-5 right-5 size-9 rounded-br-2xl border-b-2 border-r-2 sm:size-12" style={{ borderColor: `${accent}66` }} />

            <div className="relative text-center">
              <div className="flex flex-col items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.2em] text-ink-soft ring-1 ring-ink/10">
                  <ShieldCheck className="size-3.5 text-mint" /> Verified credential
                </span>
                <p className="mt-5 text-[11px] font-extrabold uppercase tracking-[0.28em] text-ink-soft">
                  {institution?.name ?? "Planode partner"}
                </p>
                <div className="mx-auto mt-2 h-1 w-12 rounded-full" style={{ background: accent }} />
              </div>

              <h1 className="font-display mt-8 text-balance text-4xl font-extrabold leading-[1.02] text-ink sm:text-5xl lg:text-[64px]">
                {isProgram ? "Professional Certificate" : "Certificate of Completion"}
              </h1>
              <p className="mt-5 text-xs font-extrabold uppercase tracking-[0.22em] text-muted">This certifies that</p>
              <p className="font-display mt-3 text-balance text-4xl font-extrabold leading-tight text-ink sm:text-5xl lg:text-[58px]">
                {recipient?.name ?? "Planode learner"}
              </p>
              <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
                has successfully completed all required coursework, projects and assessments for
              </p>
              <p className="font-display mx-auto mt-4 max-w-3xl text-balance text-2xl font-extrabold leading-snug sm:text-3xl lg:text-[36px]" style={{ color: accent }}>
                {certificate.title}
              </p>

              <div className="mx-auto mt-6 flex max-w-xl flex-wrap items-center justify-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-[11px] font-bold text-ink-soft ring-1 ring-ink/10">
                  <BadgeCheck className="size-3.5 text-mint" /> {isProgram ? "Professional certificate" : "Course certificate"}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-[11px] font-bold text-ink-soft ring-1 ring-ink/10">
                  <CheckCircle2 className="size-3.5 text-mint" /> Verified by Planode
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-[11px] font-bold text-ink-soft ring-1 ring-ink/10">
                  <Award className="size-3.5 text-amber" /> {formatDate(certificate.issuedAt)}
                </span>
              </div>

              {/* Seal + signatures */}
              <div className="relative mt-12 grid grid-cols-1 items-end gap-8 sm:grid-cols-[1fr_auto_1fr]">
                <div className="text-center sm:text-right">
                  <p className="font-display text-xl font-extrabold italic text-ink" style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>
                    {tutor?.name ?? "Program Director"}
                  </p>
                  <div className="mx-auto mt-1.5 h-px w-44 bg-ink/20 sm:ml-auto sm:mr-0" />
                  <p className="mt-2 text-xs font-extrabold text-ink">{tutor?.name ?? "Academic Director"}</p>
                  <p className="text-[11px] font-semibold text-muted">{tutor?.headline ?? "Program Director"}</p>
                </div>

                <div className="relative mx-auto flex size-24 items-center justify-center sm:size-28">
                  <span className="absolute inset-0 rounded-full opacity-15" style={{ background: accent }} />
                  <span className="absolute inset-2 rounded-full border-2 border-dashed" style={{ borderColor: `${accent}80` }} />
                  <span className="relative inline-flex size-16 flex-col items-center justify-center rounded-full text-white shadow-lg sm:size-[72px]" style={{ background: `linear-gradient(135deg, ${accent}, #14142B)` }}>
                    <BadgeCheck className="size-7" />
                    <span className="mt-0.5 text-[8px] font-extrabold uppercase tracking-[0.14em]">Verified</span>
                  </span>
                </div>

                <div className="text-center sm:text-left">
                  <p className="font-display text-xl font-extrabold italic text-ink" style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>
                    {institution?.name?.split(" ")[0] === "Yoka-Learn" ? "Yoka-Learn Faculty" : `${institution?.initials ?? "PL"} Faculty`}
                  </p>
                  <div className="mx-auto mt-1.5 h-px w-44 bg-ink/20 sm:ml-0 sm:mr-auto" />
                  <p className="mt-2 text-xs font-extrabold text-ink">Office of the Registrar</p>
                  <p className="text-[11px] font-semibold text-muted">{institution?.name ?? "Planode partner institution"}</p>
                </div>
              </div>

              <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-ink/10 pt-5 text-left sm:flex-row">
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted">Credential ID</p>
                  <p className="font-display mt-0.5 text-base font-extrabold tracking-wide text-ink">{certificate.code}</p>
                </div>
                <div className="text-center">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted">Issued</p>
                  <p className="mt-0.5 text-sm font-extrabold text-ink">{formatDate(certificate.issuedAt)}</p>
                </div>
                <div className="sm:text-right">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted">Verify at</p>
                  <p className="mt-0.5 text-sm font-extrabold text-ink">Planode / certificates / {certificate.code}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-6 flex max-w-2xl flex-col items-center gap-2 text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-xs font-bold text-ink-soft">
            <ShieldCheck className="size-4 text-mint" /> This credential is valid and was issued to {recipient?.name ?? "a Planode learner"}.
          </p>
          <p className="text-[11px] font-medium leading-relaxed text-muted">
            Verified against the Planode credential registry. Demo environment — credentials are illustrative and stored in this browser.
          </p>
          <Link href="/" className="mt-2 text-sm font-extrabold text-primary transition hover:text-primary-deep">
            Learn more at Planode →
          </Link>
        </div>
      </main>
    </div>
  );
}
