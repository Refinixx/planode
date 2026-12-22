"use client";

import Link from "next/link";
import { Award, BadgeCheck, CheckCircle2, Clock, ExternalLink, Share2, Sparkles } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { EmptyState, Pill } from "@/components/ui";
import { useDemo } from "@/lib/store";
import { formatDate, getCourse, getInstitution, getProgram, getUser } from "@/lib/utils";

export default function LearnCertificatesPage() {
  const { state, currentUser, toast } = useDemo();
  if (!currentUser) return null;

  const certificates = state.certificates
    .filter((c) => c.userId === currentUser.id)
    .sort((a, b) => b.issuedAt.localeCompare(a.issuedAt));

  const copyLink = async (code: string) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/certificates/${code}`);
      toast("Verification link copied. Share it with employers or on LinkedIn.", "success");
    } catch {
      toast("Copy the certificate page URL to share it.", "info");
    }
  };

  const inProgressCerts = state.enrollments.filter(
    (e) => e.userId === currentUser.id && !e.certificateId,
  );

  return (
    <AppShell workspace="learn">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Proof of what you can do</p>
          <h1 className="font-display mt-1.5 text-3xl font-extrabold leading-tight text-ink sm:text-[36px]">Certificates</h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
            Every certificate has a unique credential ID and a public verification page. Share it on LinkedIn, in your CV or with a hiring manager.
          </p>
        </div>
        <Link href="/learn/courses" className="inline-flex w-fit items-center gap-2 rounded-full border border-line bg-white px-5 py-3 text-sm font-bold text-ink transition hover:border-ink">
          My courses
        </Link>
      </div>

      {certificates.length === 0 ? (
        <EmptyState
          icon={<Award className="size-5" />}
          title="Your first certificate is closer than you think"
          text="Complete every required lesson and assignment in a course to unlock a verified certificate. It will appear here, ready to share."
          action={
            <Link href="/learn/courses" className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white transition hover:bg-primary">
              Continue learning
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {certificates.map((cert) => {
            const institution = getInstitution(state, cert.institutionId);
            const course = cert.courseId ? getCourse(state, cert.courseId) : null;
            const program = cert.programId ? getProgram(state, cert.programId) : null;
            const tutor = course ? getUser(state, course.tutorId) : null;
            const recipient = getUser(state, cert.userId);
            const accent = institution?.accent ?? "#5B4BFF";
            const isProgram = Boolean(program);
            return (
              <article key={cert.id} className="card-lift overflow-hidden rounded-[30px] border border-line bg-white shadow-card">
                {/* Mini certificate preview */}
                <div className="certificate-paper relative m-3 overflow-hidden rounded-[24px] border border-line p-5 sm:p-6">
                  <div className="pointer-events-none absolute -right-10 -top-12 size-40 rounded-full opacity-15 blur-2xl" style={{ background: accent }} />
                  <div className="preview absolute inset-0 opacity-0" />
                  <div className="relative rounded-[18px] border border-ink/10 px-4 py-6 text-center sm:px-6">
                    <p className="text-[9px] font-extrabold uppercase tracking-[0.22em] text-muted">{institution?.name}</p>
                    <div className="mx-auto mt-2 h-0.5 w-8 rounded-full" style={{ background: accent }} />
                    <p className="font-display mt-4 text-[11px] font-extrabold uppercase tracking-[0.18em] text-muted">
                      {isProgram ? "Professional Certificate" : "Certificate of Completion"}
                    </p>
                    <p className="font-display mt-2 text-2xl font-extrabold leading-tight text-ink sm:text-[28px]">
                      {cert.title}
                    </p>
                    <p className="mt-3 text-[11px] font-semibold text-ink-soft">
                      awarded to <span className="font-extrabold text-ink">{recipient?.name}</span>
                    </p>
                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-ink/10 pt-4 text-left">
                      <div>
                        <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-muted">Issued</p>
                        <p className="mt-0.5 text-xs font-extrabold text-ink">{formatDate(cert.issuedAt)}</p>
                      </div>
                      <span className="inline-flex size-10 items-center justify-center rounded-full text-white shadow-md" style={{ background: `linear-gradient(135deg, ${accent}, #14142B)` }}>
                        <BadgeCheck className="size-5" />
                      </span>
                      <div className="text-right">
                        <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-muted">Credential ID</p>
                        <p className="font-display mt-0.5 text-xs font-extrabold text-ink">{cert.code}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-6 pt-2 sm:px-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <Pill tone="success"><CheckCircle2 className="size-3" /> Verified</Pill>
                    <Pill tone="neutral">{isProgram ? "Professional certificate" : "Course certificate"}</Pill>
                    {tutor && <span className="text-[11px] font-semibold text-muted">Mentor: {tutor.name}</span>}
                  </div>
                  <h2 className="font-display mt-3 text-xl font-extrabold leading-snug text-ink">{cert.title}</h2>
                  <p className="mt-1 text-sm font-semibold text-ink-soft">
                    {institution?.name} · Issued {formatDate(cert.issuedAt)}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2.5">
                    <Link
                      href={`/certificates/${cert.code}`}
                      className="group inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-xs font-bold text-white transition hover:bg-primary"
                    >
                      View certificate <ExternalLink className="size-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => copyLink(cert.code)}
                      className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-3 text-xs font-bold text-ink-soft transition hover:border-ink hover:text-ink"
                    >
                      <Share2 className="size-3.5" /> Copy verification link
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {inProgressCerts.length > 0 && (
        <section className="mt-8 rounded-[28px] border border-line bg-white p-5 shadow-card sm:p-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-primary">On the way</p>
              <h2 className="font-display mt-1 text-xl font-extrabold text-ink">Certificates in progress</h2>
            </div>
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-muted"><Clock className="size-4" /> Complete all lessons to unlock</span>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {inProgressCerts.map((e) => {
              const course = getCourse(state, e.courseId);
              if (!course) return null;
              const total = course.modules.reduce((s, m) => s + m.lessons.length, 0);
              const pct = total > 0 ? Math.round((e.completedLessonIds.filter((id) => course.modules.some((m) => m.lessons.some((l) => l.id === id))).length / total) * 100) : 0;
              return (
                <Link key={e.id} href={`/learn/courses/${course.slug}`} className="group flex items-center gap-4 rounded-2xl bg-canvas/70 p-4 transition hover:bg-primary-soft">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={course.cover} alt="" className="size-14 shrink-0 rounded-2xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-extrabold text-ink">{course.certificateTitle}</p>
                    <p className="mt-0.5 truncate text-xs font-semibold text-muted">{course.title}</p>
                    <div className="mt-2.5 flex items-center gap-3">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-[11px] font-extrabold text-primary">{pct}%</span>
                    </div>
                  </div>
                  <Sparkles className="size-4 shrink-0 text-muted transition group-hover:text-primary" />
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </AppShell>
  );
}
