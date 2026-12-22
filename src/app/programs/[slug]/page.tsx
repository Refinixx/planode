"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  GraduationCap,
  Layers,
  Sparkles,
  Users,
} from "lucide-react";
import { PublicShell } from "@/components/site/PublicShell";
import { FaqSection } from "@/components/site/FaqSection";
import { CourseCard } from "@/components/course/CourseCard";
import { EmptyState, Pill } from "@/components/ui";
import { useDemo } from "@/lib/store";
import {
  coursesForProgram,
  formatDate,
  getEnrollment,
  getInstitution,
  getProgram,
  money,
} from "@/lib/utils";
import { roleHome } from "@/lib/roles";

export default function ProgramDetailPage() {
  const params = useParams();
  const slug = String(params?.slug ?? "");
  const router = useRouter();
  const { state, currentUser } = useDemo();
  const program = getProgram(state, slug);

  if (!program || program.status !== "published") {
    return (
      <PublicShell>
        <div className="mx-auto max-w-3xl px-5 py-24">
          <EmptyState
            icon={<Layers className="size-5" />}
            title="We couldn't find that program"
            text="It may have been unpublished or the link is incomplete. Explore the other professional certificates on Planode."
            action={
              <Link href="/programs" className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white">
                View all programs <ArrowRight className="size-4" />
              </Link>
            }
          />
        </div>
      </PublicShell>
    );
  }

  const institution = getInstitution(state, program.institutionId);
  const courses = coursesForProgram(state, program);
  const isStudent = currentUser?.role === "student";
  const allEnrolled =
    isStudent && courses.length > 0 && courses.every((c) => Boolean(getEnrollment(state, currentUser?.id, c.id)));
  const savings = courses.reduce((sum, c) => sum + c.price, 0) - program.price;
  const totalMinutes = courses.reduce(
    (sum, c) => sum + c.modules.reduce((s, m) => s + m.lessons.reduce((x, l) => x + l.durationMin, 0), 0),
    0,
  );

  const goCheckout = () => {
    const target = `/checkout?type=program&id=${program.id}`;
    if (!currentUser) router.push(`/login?next=${encodeURIComponent(target)}`);
    else router.push(target);
  };

  return (
    <PublicShell>
      {/* HERO */}
      <section className="px-3 pt-4 sm:px-5">
        <div className="relative mx-auto max-w-[1320px] overflow-hidden rounded-[38px] border border-line bg-white p-6 sm:p-10 lg:p-14">
          <div className="dot-grid pointer-events-none absolute inset-0 opacity-25" />
          <div className="pointer-events-none absolute -right-24 -top-24 size-[400px] rounded-full bg-[#FFD9C4] blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 left-1/3 size-80 rounded-full bg-primary-soft blur-3xl" />

          <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <nav className="mb-7 flex flex-wrap items-center gap-2 text-xs font-semibold text-muted" aria-label="Breadcrumb">
                <Link href="/" className="transition hover:text-ink">Home</Link>
                <span>/</span>
                <Link href="/programs" className="transition hover:text-ink">Programs</Link>
                <span>/</span>
                <span className="text-ink">{program.title}</span>
              </nav>

              <div className="flex flex-wrap items-center gap-2">
                <Pill tone="dark"><Layers className="size-3.5" /> Professional Certificate</Pill>
                <Pill tone="amber">{program.rating > 0 ? `★ ${program.rating.toFixed(1)}` : "New program"}</Pill>
                <Pill tone="neutral">{program.level}</Pill>
              </div>

              <h1 className="font-display mt-5 max-w-3xl text-balance text-4xl font-extrabold leading-[1.03] text-ink sm:text-5xl lg:text-[58px]">
                {program.title}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-soft sm:text-lg">{program.description}</p>

              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-bold text-ink-soft">
                {institution && (
                  <span className="inline-flex items-center gap-2.5">
                    <span
                      className="inline-flex size-9 items-center justify-center rounded-xl text-[11px] font-extrabold"
                      style={{ background: institution.soft, color: institution.accent }}
                    >
                      {institution.initials}
                    </span>
                    {institution.name}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5"><Clock className="size-4 text-primary" /> {program.durationWeeks} weeks</span>
                <span className="inline-flex items-center gap-1.5"><Layers className="size-4 text-primary" /> {courses.length} courses</span>
                <span className="inline-flex items-center gap-1.5"><Users className="size-4 text-primary" /> {program.students.toLocaleString("en-US")} learners</span>
              </div>
            </div>

            <div className="relative h-[280px] sm:h-[320px]">
              <div className="absolute right-2 top-4 h-[88%] w-[86%] rotate-[5deg] rounded-[42px] bg-[#FFE4D6]" />
              <div className="absolute left-0 top-0 h-[88%] w-[86%] -rotate-2 overflow-hidden rounded-[38px] border-[6px] border-white shadow-soft">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={program.cover} alt="" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
                <div className="absolute inset-x-5 bottom-5 text-white">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-white/70">Graduate with</p>
                  <p className="font-display mt-1 text-xl font-extrabold leading-tight">{program.certificateTitle}</p>
                </div>
              </div>
              <div className="glass animate-float absolute -bottom-2 right-0 rounded-2xl border border-white/80 px-4 py-3 shadow-float">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">Bundle saving</p>
                <p className="font-display text-xl font-extrabold text-ink">{money(Math.max(0, savings))}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BODY */}
      <section className="mx-auto max-w-[1320px] px-5 py-10 sm:px-8 lg:py-14">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_360px] xl:gap-10">
          <div className="min-w-0 space-y-7">
            {/* Outcomes */}
            <div className="rounded-[30px] border border-line bg-white p-6 shadow-card sm:p-8">
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">What you&apos;ll walk away with</p>
              <h2 className="font-display mt-2 text-2xl font-extrabold text-ink sm:text-[28px]">
                A complete skill set — and proof of it.
              </h2>
              <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-3.5 sm:grid-cols-2">
                {program.outcomes.map((outcome) => (
                  <div key={outcome} className="flex items-start gap-3">
                    <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-mint-soft text-[#087A5B]">
                      <Check className="size-3 stroke-[3]" />
                    </span>
                    <p className="text-sm font-semibold leading-relaxed text-ink-soft">{outcome}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Included courses */}
            <div>
              <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">The path</p>
                  <h2 className="font-display mt-2 text-2xl font-extrabold text-ink sm:text-[28px]">
                    {courses.length} connected courses, taken in order.
                  </h2>
                </div>
                <p className="text-sm font-semibold text-muted">{program.durationWeeks} weeks · {Math.round(totalMinutes / 60)}h of learning</p>
              </div>
              <div className="space-y-4">
                {courses.map((course, idx) => (
                  <div key={course.id} className="relative">
                    <div className="mb-2 flex items-center gap-3 pl-1">
                      <span className="inline-flex size-7 items-center justify-center rounded-full bg-ink text-[11px] font-extrabold text-white">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="text-xs font-extrabold uppercase tracking-[0.14em] text-muted">
                        {idx === 0 ? "Course 1 · Build the foundation" : "Course 2 · Go deeper"}
                      </span>
                    </div>
                    <CourseCard course={course} />
                  </div>
                ))}
              </div>
            </div>

            {/* Certificate */}
            <div className="relative overflow-hidden rounded-[30px] bg-primary-soft p-6 sm:p-8">
              <div className="pointer-events-none absolute -right-10 -top-14 size-56 rounded-full bg-white/50" />
              <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
                <span className="inline-flex size-16 shrink-0 items-center justify-center rounded-[22px] bg-white text-primary shadow-sm">
                  <Award className="size-8" />
                </span>
                <div className="flex-1">
                  <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary-deep">Your professional certificate</p>
                  <h2 className="font-display mt-1.5 text-2xl font-extrabold leading-tight text-ink">{program.certificateTitle}</h2>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-soft">
                    Issued by {institution?.name} through Planode once every course in the bundle is complete. Includes a unique verification code and a shareable public page.
                  </p>
                </div>
                <Link
                  href="/certificates/PLAN-2026-7H2N5X"
                  className="group inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-extrabold text-ink shadow-sm transition hover:bg-ink hover:text-white"
                >
                  View sample <ArrowUpRight className="size-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Sticky purchase card */}
          <aside>
            <div className="lg:sticky lg:top-28">
              <div className="rounded-[30px] border border-line bg-white p-6 shadow-soft">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-primary">Bundle price</p>
                <div className="mt-2 flex items-end gap-2">
                  <span className="font-display text-4xl font-extrabold leading-none text-ink">{money(program.price)}</span>
                  <span className="pb-1 text-xs font-bold text-muted">USD · one-time</span>
                </div>
                {savings > 0 && (
                  <p className="mt-2 text-xs font-semibold text-muted">
                    <span className="line-through">{money(program.price + savings)}</span> if bought separately ·{" "}
                    <span className="font-extrabold text-[#087A5B]">save {money(savings)}</span>
                  </p>
                )}

                <div className="mt-5 space-y-3">
                  {currentUser && !isStudent ? (
                    <Link
                      href={currentUser.role === "admin" ? "/admin/programs" : roleHome(currentUser.role)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-5 py-3.5 text-sm font-bold text-white transition hover:bg-primary"
                    >
                      {currentUser.role === "admin" ? "Manage in admin" : "Go to my workspace"}
                      <ArrowRight className="size-4" />
                    </Link>
                  ) : allEnrolled ? (
                    <Link
                      href="/learn/courses"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3.5 text-sm font-bold text-white transition hover:bg-primary-deep"
                    >
                      Go to My courses <ArrowRight className="size-4" />
                    </Link>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={goCheckout}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-4 text-sm font-bold text-white shadow-[0_10px_22px_-16px_rgba(91,75,255,0.45)] transition hover:bg-primary-deep"
                      >
                        Enroll in program · {money(program.price)} <ArrowRight className="size-4" />
                      </button>
                      <Link
                        href={
                          currentUser
                            ? "/checkout?type=subscription&plan=all-access&billing=annual"
                            : `/login?next=${encodeURIComponent("/checkout?type=subscription&plan=all-access&billing=annual")}`
                        }
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-line bg-white px-5 py-3.5 text-sm font-bold text-ink transition hover:border-ink"
                      >
                        <Sparkles className="size-4 text-primary" /> Or get All Access · from $25/mo
                      </Link>
                    </>
                  )}
                </div>

                <div className="mt-5 space-y-3 border-t border-line pt-5">
                  {[
                    `${courses.length} courses · ${program.durationWeeks} weeks`,
                    `${Math.round(totalMinutes / 60)} hours of guided learning`,
                    "Live labs and mentor feedback where included",
                    "Professional certificate + course certificates",
                    "Lifetime access to your certificates",
                  ].map((item) => (
                    <div key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                      <span className="text-xs font-semibold leading-relaxed text-ink-soft">{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {institution && (
                <Link
                  href={`/institutions/${institution.slug}`}
                  className="mt-4 flex items-center gap-3 rounded-[24px] border border-line bg-white p-4 transition hover:border-line-strong"
                >
                  <span
                    className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl text-xs font-extrabold"
                    style={{ background: institution.soft, color: institution.accent }}
                  >
                    {institution.initials}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">Certificate issued by</p>
                    <p className="truncate text-sm font-extrabold text-ink">{institution.name}</p>
                  </div>
                  <ArrowUpRight className="size-4 text-muted" />
                </Link>
              )}
            </div>
          </aside>
        </div>
      </section>

      <FaqSection defaultCategory="programs" />
    </PublicShell>
  );
}
