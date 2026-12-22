"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Award, Clock, Globe2, GraduationCap, Users, Video } from "lucide-react";
import { PublicShell } from "@/components/site/PublicShell";
import { CourseCard, ProgramCard } from "@/components/course/CourseCard";
import { EmptyState, Pill } from "@/components/ui";
import { useDemo } from "@/lib/store";
import { compact } from "@/lib/utils";

export default function InstitutionDetailPage() {
  const params = useParams();
  const slug = String(params?.slug ?? "");
  const { state } = useDemo();
  const institution = state.institutions.find((i) => i.slug === slug || i.id === slug);

  if (!institution) {
    return (
      <PublicShell>
        <div className="mx-auto max-w-3xl px-5 py-24">
          <EmptyState
            icon={<GraduationCap className="size-5" />}
            title="Institution not found"
            text="This partner page may have moved. Explore the full partner campus instead."
            action={
              <Link href="/institutions" className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white">
                View institutions <ArrowRight className="size-4" />
              </Link>
            }
          />
        </div>
      </PublicShell>
    );
  }

  const courses = state.courses.filter((c) => c.status === "published" && c.institutionId === institution.id);
  const programs = state.programs.filter((p) => p.status === "published" && p.institutionId === institution.id);
  const tutors = state.users.filter((u) => u.role === "tutor" && u.institutionId === institution.id);
  const learners = courses.reduce((sum, c) => sum + c.students, 0);
  const liveCount = state.liveSessions.filter((s) => courses.some((c) => c.id === s.courseId)).length;

  return (
    <PublicShell>
      <section className="px-3 pt-4 sm:px-5">
        <div className="relative mx-auto max-w-[1320px] overflow-hidden rounded-[40px] border border-line bg-white p-6 shadow-card sm:p-10 lg:p-14">
          <div className="pointer-events-none absolute -right-24 -top-24 size-[400px] rounded-full opacity-60 blur-3xl" style={{ background: institution.soft }} />
          <div className="dot-grid pointer-events-none absolute inset-0 opacity-20" />
          <div className="relative">
            <nav className="mb-8 flex flex-wrap items-center gap-2 text-xs font-semibold text-muted" aria-label="Breadcrumb">
              <Link href="/" className="transition hover:text-ink">Home</Link>
              <span>/</span>
              <Link href="/institutions" className="transition hover:text-ink">Institutions</Link>
              <span>/</span>
              <span className="text-ink">{institution.name}</span>
            </nav>
            <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
                <span
                  className="font-display inline-flex size-20 shrink-0 items-center justify-center rounded-[26px] text-2xl font-extrabold shadow-sm"
                  style={{ background: institution.soft, color: institution.accent }}
                >
                  {institution.initials}
                </span>
                <div className="max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <Pill tone="success">Verified partner</Pill>
                    <Pill tone="neutral">Joined {new Date(institution.joined).getFullYear()}</Pill>
                  </div>
                  <h1 className="font-display mt-4 text-balance text-4xl font-extrabold leading-[1.03] text-ink sm:text-5xl lg:text-[56px]">
                    {institution.name}
                  </h1>
                  <p className="mt-2 text-lg font-bold" style={{ color: institution.accent }}>{institution.tagline}</p>
                  <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-soft">{institution.description}</p>
                </div>
              </div>
            </div>

            <div className="relative mt-10 grid grid-cols-2 gap-3 border-t border-line pt-7 sm:grid-cols-4">
              {[
                { icon: GraduationCap, value: courses.length, label: "Published courses" },
                { icon: Award, value: programs.length, label: "Professional certificates" },
                { icon: Users, value: compact(learners), label: "Learners reached" },
                { icon: Video, value: liveCount, label: "Upcoming live classes" },
              ].map((s) => {
                const Icon = s.icon;
                return (
                  <div key={s.label} className="flex items-center gap-3 rounded-2xl bg-canvas px-4 py-3.5">
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-primary shadow-sm">
                      <Icon className="size-4" />
                    </span>
                    <div>
                      <p className="font-display text-xl font-extrabold leading-none text-ink">{s.value}</p>
                      <p className="mt-1 text-[11px] font-semibold text-muted">{s.label}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-5 pt-12 sm:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">Courses on Planode</p>
            <h2 className="font-display mt-2 text-3xl font-extrabold text-ink sm:text-4xl">
              Learn with {institution.name}.
            </h2>
          </div>
          <Link href="/courses" className="group inline-flex w-fit items-center gap-2 text-sm font-extrabold text-ink transition hover:text-primary">
            <ArrowLeft className="size-4" /> All courses
          </Link>
        </div>
        {courses.length === 0 ? (
          <EmptyState className="mt-8" title="New courses are on the way" text="This institution is preparing its first courses for Planode. Check back soon." />
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {courses.map((c) => (
              <CourseCard key={c.id} course={c} />
            ))}
          </div>
        )}
      </section>

      {programs.length > 0 && (
        <section className="mx-auto max-w-[1320px] px-5 pt-16 sm:px-8">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">Professional certificates</p>
          <h2 className="font-display mt-2 text-3xl font-extrabold text-ink sm:text-4xl">Go further with a guided path.</h2>
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {programs.map((p) => (
              <ProgramCard key={p.id} program={p} meta={{ institutionName: institution.name, courseCount: p.courseIds.length }} />
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8">
        <div className="rounded-[32px] border border-line bg-white p-6 shadow-card sm:p-9">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">Faculty</p>
              <h2 className="font-display mt-2 text-2xl font-extrabold text-ink sm:text-3xl">Meet the people behind the courses.</h2>
            </div>
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-canvas px-3.5 py-2 text-xs font-bold text-ink-soft">
              <Globe2 className="size-3.5 text-primary" /> Teaching learners worldwide
            </span>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {tutors.map((t) => (
              <div key={t.id} className="flex items-start gap-4 rounded-[24px] bg-canvas p-4 sm:p-5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={t.avatar} alt={t.name} className="size-16 shrink-0 rounded-2xl object-cover" />
                <div className="min-w-0">
                  <h3 className="font-display text-lg font-extrabold text-ink">{t.name}</h3>
                  <p className="mt-0.5 text-xs font-bold text-ink-soft">{t.headline}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted">{t.bio}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
